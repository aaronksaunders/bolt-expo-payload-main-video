import { apiClient } from './api';
import { Image } from '../types/api';

export const imageService = {
  async uploadImage(uri: string, filename: string): Promise<Image> {
    const formData = new FormData();

    const file = {
      uri,
      type: 'image/jpeg',
      name: filename,
    } as any;

    formData.append('file', file);

    const response = await apiClient.post<{ doc: Image }>('/images', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data.doc;
  },

  async getImages(): Promise<Image[]> {
    const response = await apiClient.get<{ docs: Image[] }>('/images');
    return response.data.docs;
  },

  async deleteImage(imageId: string): Promise<void> {
    await apiClient.delete(`/images/${imageId}`);
  },

  getImageUrl(image: Image): string {
    const baseUrl = apiClient.defaults.baseURL?.replace('/api', '') || 'http://localhost:3000';
    return `${baseUrl}${image.url}`;
  },
};
