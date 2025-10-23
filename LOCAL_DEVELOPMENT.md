# Local Development Setup Guide

This guide explains how to connect your Expo app to your local Payload CMS backend during development.

## Understanding the Problem

When you run Payload CMS on your computer at `http://localhost:3000`, different platforms need different configurations to access it:

- **Web Browser**: Can access `localhost` directly
- **iOS Simulator**: Can access `localhost` directly (it shares your Mac's network)
- **Android Emulator**: Cannot access `localhost` - needs special IP `10.0.2.2`
- **Physical Devices**: Cannot access `localhost` - need your computer's local network IP

## Solution: Platform-Specific Configuration

We'll use environment variables and your computer's local IP address to make this work across all platforms.

## Step 1: Find Your Computer's Local IP Address

### On macOS:
```bash
# Option 1: Using ifconfig
ifconfig | grep "inet " | grep -v 127.0.0.1

# Option 2: System Preferences
# Go to System Preferences → Network → Your active connection (Wi-Fi/Ethernet)
# Look for "IP Address"

# Option 3: Quick command
ipconfig getifaddr en0  # For Wi-Fi
# or
ipconfig getifaddr en1  # For Ethernet
```

### On Windows:
```bash
# Open Command Prompt and run:
ipconfig

# Look for "IPv4 Address" under your active network adapter
# Usually looks like: 192.168.1.xxx or 10.0.0.xxx
```

### On Linux:
```bash
# Option 1:
hostname -I

# Option 2:
ip addr show | grep "inet " | grep -v 127.0.0.1
```

Your local IP will look something like:
- `192.168.1.100`
- `10.0.0.50`
- `172.16.0.20`

## Step 2: Update Your .env File

Update the `.env` file in your Expo project:

```env
# Replace 192.168.1.100 with YOUR computer's local IP address
EXPO_PUBLIC_PAYLOAD_API_URL=http://192.168.1.100:3000/api
```

**Important Notes:**
- Use `http://` not `https://` for local development
- Include the port `:3000`
- Include `/api` at the end
- Do NOT use `localhost` if you want to test on physical devices or Android emulator

## Step 3: Configure Payload CMS CORS

Your Payload CMS backend needs to allow requests from your Expo app. Update your `src/payload.config.ts`:

```typescript
export default buildConfig({
  // ... other config
  cors: [
    'http://localhost:8081',           // Expo default dev server
    'http://localhost:19000',          // Expo web
    'http://localhost:19006',          // Expo web alternative
    'http://192.168.1.100:8081',       // Your local IP - Expo on device
    'http://192.168.1.100:19000',      // Your local IP - Expo web
    'exp://192.168.1.100:8081',        // Expo Go app protocol
  ],
  csrf: [
    'http://localhost:8081',
    'http://localhost:19000',
    'http://localhost:19006',
    'http://192.168.1.100:8081',
    'http://192.168.1.100:19000',
    'exp://192.168.1.100:8081',
  ],
  // ... rest of config
})
```

**Replace `192.168.1.100` with your actual local IP address!**

## Step 4: Start Both Servers

### Terminal 1 - Start Payload CMS Backend:
```bash
cd my-image-backend
npm run dev
```

The server should start on `http://localhost:3000`

### Terminal 2 - Start Expo:
```bash
cd your-expo-project
npm run dev
```

## Step 5: Testing on Different Platforms

### Web Browser
Press `w` in the Expo terminal to open in browser.
- Should work with both `localhost` and your local IP

### iOS Simulator (macOS only)
Press `i` in the Expo terminal.
- Works with `localhost`
- Also works with your local IP

### Android Emulator
Press `a` in the Expo terminal.
- **Does NOT work with `localhost`**
- Use your local IP address in `.env`
- Or use the special Android emulator IP: `10.0.2.2`

**For Android Emulator specifically:**
```env
EXPO_PUBLIC_PAYLOAD_API_URL=http://10.0.2.2:3000/api
```

### Physical Device (iOS or Android)

#### Method 1: Expo Go App (Recommended for Quick Testing)
1. Install Expo Go from App Store/Play Store
2. Make sure your phone is on the **same Wi-Fi network** as your computer
3. Scan the QR code shown in the terminal
4. The app will load and connect to your backend using your local IP

#### Method 2: Development Build
```bash
# Install EAS CLI if not already installed
npm install -g eas-cli

# Login to Expo
eas login

# Create a development build
eas build --profile development --platform ios
# or
eas build --profile development --platform android
```

## Platform-Specific IP Configuration

If you need different API URLs for different platforms, you can detect the platform in your code:

```typescript
// services/api.ts
import { Platform } from 'react-native';
import Constants from 'expo-constants';

const getApiUrl = () => {
  // Use environment variable if available
  const envUrl = Constants.expoConfig?.extra?.payloadApiUrl ||
                 process.env.EXPO_PUBLIC_PAYLOAD_API_URL;

  if (envUrl) {
    return envUrl;
  }

  // Fallback based on platform
  if (Platform.OS === 'android') {
    // Android emulator
    return 'http://10.0.2.2:3000/api';
  }

  if (Platform.OS === 'ios' || Platform.OS === 'web') {
    // iOS simulator and web can use localhost
    return 'http://localhost:3000/api';
  }

  // Default
  return 'http://localhost:3000/api';
};

const API_URL = getApiUrl();
```

## Troubleshooting

### Problem: "Network request failed" or "Connection refused"

**Solutions:**
1. Check that Payload CMS is running (`http://localhost:3000` should work in your browser)
2. Verify your local IP address hasn't changed (WiFi changes can cause this)
3. Ensure your phone/emulator is on the same network as your computer
4. Check firewall settings aren't blocking port 3000

### Problem: CORS errors

**Solutions:**
1. Make sure your IP is in the Payload config's `cors` array
2. Restart the Payload CMS server after changing CORS config
3. Check browser/app console for the exact origin being blocked
4. Add that origin to the CORS array

### Problem: "Cannot connect" on Android Emulator

**Solutions:**
1. Use `10.0.2.2` instead of `localhost` or your local IP
2. Or use your local IP address (more reliable)
3. Make sure the emulator is running and fully started

### Problem: "Cannot connect" on Physical Device

**Solutions:**
1. Verify device is on the same WiFi network
2. Check if your WiFi has "AP Isolation" enabled (common on public WiFi) - this prevents devices from communicating
3. Try using a personal hotspot from another phone
4. Some networks block device-to-device communication - try a different network

### Problem: Connection works but API calls fail with 401

**Solutions:**
1. Try logging in again - tokens might have expired
2. Clear app data and login fresh
3. Check that CORS is configured correctly
4. Verify the API URL ends with `/api`

### Problem: IP address keeps changing

**Solutions:**
1. Set a static IP on your computer (in network settings)
2. Or use a tool like `ngrok` to create a tunnel (see below)

## Alternative: Using ngrok for Testing

If you have issues with local IP or need to test from a different network:

```bash
# Install ngrok (https://ngrok.com)
# On macOS:
brew install ngrok

# Start ngrok tunnel
ngrok http 3000
```

This gives you a public URL like: `https://abc123.ngrok.io`

Update your `.env`:
```env
EXPO_PUBLIC_PAYLOAD_API_URL=https://abc123.ngrok.io/api
```

And update Payload CORS:
```typescript
cors: [
  'https://abc123.ngrok.io',
  // ... other origins
],
```

**Pros:**
- Works from any network
- Works like production HTTPS
- Easy to share with team

**Cons:**
- Free tier has limitations
- URL changes each time you restart ngrok (unless you have a paid plan)
- Slightly slower than local network

## Development Workflow Tips

### Quick Network Check
Before starting development, verify your setup:

```bash
# Check if Payload is running
curl http://localhost:3000/api/users

# Check if accessible via local IP
curl http://192.168.1.100:3000/api/users

# Should return a response (even if it's an auth error)
```

### Multiple Devices
If testing on multiple devices simultaneously:
- Use your local IP address in `.env`
- All devices must be on the same network
- Payload CORS must include your local IP

### Environment Variables for Different Scenarios

You can create multiple env files:

```bash
.env.local          # For localhost (web, iOS simulator)
.env.android        # For Android emulator
.env.device         # For physical devices
```

Then load the appropriate one based on your testing scenario.

## Next Steps

1. Find your local IP address
2. Update `.env` with your local IP
3. Update Payload CMS CORS config
4. Restart both servers
5. Test on your target platform

## Production Deployment

When deploying to production:
- Deploy Payload CMS to a hosting service (Vercel, Railway, etc.)
- Update `.env` with production URL
- Use HTTPS for production
- Update CORS to allow your production domain only

Example production `.env`:
```env
EXPO_PUBLIC_PAYLOAD_API_URL=https://your-backend.vercel.app/api
```
