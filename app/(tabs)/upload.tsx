import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image as RNImage,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { imageService } from '../../services/imageService';
import { Upload, Camera, Image as ImageIcon } from 'lucide-react-native';

export default function UploadScreen() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const router = useRouter();

  const requestPermissions = async () => {
    if (Platform.OS !== 'web') {
      const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
      const mediaLibraryPermission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (cameraPermission.status !== 'granted' || mediaLibraryPermission.status !== 'granted') {
        Alert.alert('Permission Required', 'Please grant camera and media library permissions to upload images.');
        return false;
      }
    }
    return true;
  };

  const pickImageFromGallery = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: 'images',
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  const handleUpload = async () => {
    if (!selectedImage) {
      Alert.alert('No Image Selected', 'Please select an image to upload');
      return;
    }

    setIsUploading(true);

    try {
      const filename = `image_${Date.now()}.jpg`;
      await imageService.uploadImage(selectedImage, filename);

      Alert.alert('Success', 'Image uploaded successfully', [
        {
          text: 'OK',
          onPress: () => {
            setSelectedImage(null);
            router.push('/(tabs)');
          },
        },
      ]);
    } catch (err: any) {
      Alert.alert('Upload Failed', err.response?.data?.message || 'Failed to upload image. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Upload Image</Text>
      </View>

      <View style={styles.content}>
        {selectedImage ? (
          <View style={styles.previewContainer}>
            <RNImage source={{ uri: selectedImage }} style={styles.preview} resizeMode="contain" />
            <TouchableOpacity
              style={styles.changeButton}
              onPress={() => setSelectedImage(null)}
              disabled={isUploading}
            >
              <Text style={styles.changeButtonText}>Change Image</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.selectContainer}>
            <ImageIcon size={64} color="#CCCCCC" />
            <Text style={styles.selectText}>Select an image to upload</Text>

            <View style={styles.buttonContainer}>
              <TouchableOpacity style={styles.selectButton} onPress={pickImageFromGallery}>
                <Upload size={24} color="#007AFF" />
                <Text style={styles.selectButtonText}>Choose from Gallery</Text>
              </TouchableOpacity>

              {Platform.OS !== 'web' && (
                <TouchableOpacity style={styles.selectButton} onPress={takePhoto}>
                  <Camera size={24} color="#007AFF" />
                  <Text style={styles.selectButtonText}>Take Photo</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        {selectedImage && (
          <TouchableOpacity
            style={[styles.uploadButton, isUploading && styles.uploadButtonDisabled]}
            onPress={handleUpload}
            disabled={isUploading}
          >
            {isUploading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Upload size={20} color="#FFFFFF" />
                <Text style={styles.uploadButtonText}>Upload Image</Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000000',
  },
  content: {
    flex: 1,
    padding: 24,
  },
  selectContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectText: {
    fontSize: 18,
    color: '#666666',
    marginTop: 16,
    marginBottom: 32,
  },
  buttonContainer: {
    width: '100%',
    gap: 16,
  },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#007AFF',
    gap: 12,
  },
  selectButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  previewContainer: {
    flex: 1,
  },
  preview: {
    width: '100%',
    height: 400,
    borderRadius: 12,
    backgroundColor: '#E0E0E0',
  },
  changeButton: {
    marginTop: 16,
    padding: 12,
    alignItems: 'center',
  },
  changeButtonText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  uploadButton: {
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    gap: 8,
  },
  uploadButtonDisabled: {
    opacity: 0.6,
  },
  uploadButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
