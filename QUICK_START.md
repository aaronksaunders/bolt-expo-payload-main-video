# Quick Start Guide

## 🚀 Getting Your App Connected to the Backend

### Step 1: Get Your Local IP Address
```bash
npm run local-ip
```

This will show you:
- Your computer's local IP address
- Exact configuration needed
- What to update in your files

### Step 2: Update Your .env File

Open `.env` and update the API URL:

```env
EXPO_PUBLIC_PAYLOAD_API_URL=http://YOUR_IP_HERE:3000/api
```

Example:
```env
EXPO_PUBLIC_PAYLOAD_API_URL=http://192.168.1.100:3000/api
```

### Step 3: Update Payload CMS CORS (Backend)

In your Payload CMS project, edit `src/payload.config.ts`:

```typescript
cors: [
  'http://localhost:8081',
  'http://localhost:19000',
  'http://localhost:19006',
  'http://YOUR_IP_HERE:8081',      // Add your IP
  'http://YOUR_IP_HERE:19000',     // Add your IP
  'exp://YOUR_IP_HERE:8081',       // Add your IP
],
csrf: [
  'http://localhost:8081',
  'http://localhost:19000',
  'http://localhost:19006',
  'http://YOUR_IP_HERE:8081',      // Add your IP
  'http://YOUR_IP_HERE:19000',     // Add your IP
  'exp://YOUR_IP_HERE:8081',       // Add your IP
],
```

### Step 4: Start Both Servers

**Terminal 1 - Backend (Payload CMS):**
```bash
cd my-image-backend
npm run dev
```

**Terminal 2 - Frontend (Expo App):**
```bash
cd your-expo-project
npm run dev
```

### Step 5: Test on Your Device

1. **Web**: Press `w` in the Expo terminal
2. **iOS Simulator**: Press `i` (macOS only)
3. **Android Emulator**: Press `a`
4. **Physical Device**: Scan the QR code with Expo Go app

## 📱 Platform-Specific Notes

### For Web & iOS Simulator
You can use `localhost`:
```env
EXPO_PUBLIC_PAYLOAD_API_URL=http://localhost:3000/api
```

### For Android Emulator
Use your local IP or the special Android IP:
```env
EXPO_PUBLIC_PAYLOAD_API_URL=http://192.168.1.100:3000/api
# OR
EXPO_PUBLIC_PAYLOAD_API_URL=http://10.0.2.2:3000/api
```

### For Physical Devices
- Must use your local IP
- Device must be on the **same WiFi network** as your computer
- Some public WiFi networks block device communication

## 🔧 Troubleshooting

### "Network request failed"
1. Check Payload is running: visit `http://localhost:3000` in browser
2. Verify your IP in `.env` matches what `npm run local-ip` shows
3. Ensure phone/emulator is on same WiFi network
4. Check firewall isn't blocking port 3000

### CORS Errors
1. Add your IP to Payload's CORS config
2. Restart Payload server after CORS changes
3. Check the error message for the blocked origin
4. Add that exact origin to CORS array

### Can't Connect on Physical Device
1. Verify same WiFi network
2. Check WiFi doesn't have "AP Isolation" enabled
3. Try a different WiFi network
4. Use a personal hotspot if needed

## 📚 Full Documentation

- **Local Development**: See `LOCAL_DEVELOPMENT.md` for detailed network setup
- **Payload CMS Setup**: See `PAYLOAD_CMS_SETUP.md` for complete backend guide
- **README**: See `README.md` for full project documentation

## 🎯 Common Commands

```bash
npm run dev          # Start Expo development server
npm run local-ip     # Get your local IP configuration
npm run build:web    # Build for web
npm run typecheck    # Check TypeScript
```

## ✅ Checklist

- [ ] Backend (Payload CMS) is running on port 3000
- [ ] Got my local IP using `npm run local-ip`
- [ ] Updated `.env` with my local IP
- [ ] Updated Payload CORS config with my local IP
- [ ] Restarted both servers
- [ ] Device/emulator is on same WiFi network
- [ ] Can access `http://localhost:3000` in browser
- [ ] Expo development server is running
- [ ] App loads and shows login screen

## 🎉 Success!

If you see the login screen, you're all set! Try:
1. Creating a new account (signup)
2. Logging in
3. Uploading an image
4. Viewing your gallery
5. Deleting an image

Need help? Check the troubleshooting sections in `LOCAL_DEVELOPMENT.md`
