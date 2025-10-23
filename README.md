# React Native Expo Image Gallery App

A full-featured mobile application built with React Native Expo that allows users to sign up, log in, upload images, view their gallery, and delete images. The app uses Payload CMS v3 as the backend with SQLite database and local file storage.

## Features

- User authentication (sign up, login, logout)
- JWT token-based authentication with automatic token refresh
- Image upload from camera or gallery
- User-specific image gallery
- Image deletion with confirmation
- Protected routes (authentication required)
- Responsive design for mobile and web

## Tech Stack

### Frontend
- React Native
- Expo SDK 54
- Expo Router (file-based routing)
- TypeScript
- Axios (HTTP client)
- Expo Secure Store (token storage)
- Expo Image Picker
- Lucide React Native (icons)

### Backend
- Payload CMS v3 (Next.js-based)
- SQLite database
- Local file storage
- JWT authentication

## Project Structure

```
project/
├── app/                          # Expo Router app directory
│   ├── (auth)/                   # Authentication routes
│   │   ├── login.tsx            # Login screen
│   │   ├── signup.tsx           # Signup screen
│   │   └── _layout.tsx          # Auth layout
│   ├── (tabs)/                   # Main app routes (tab navigation)
│   │   ├── index.tsx            # Gallery screen
│   │   ├── upload.tsx           # Upload screen
│   │   ├── profile.tsx          # Profile screen
│   │   └── _layout.tsx          # Tabs layout
│   └── _layout.tsx               # Root layout with auth logic
├── contexts/
│   └── AuthContext.tsx           # Authentication context and state
├── services/
│   ├── api.ts                    # API client with token refresh
│   ├── authService.ts            # Authentication API calls
│   ├── imageService.ts           # Image API calls
│   └── tokenStorage.ts           # Secure token storage
├── types/
│   └── api.ts                    # TypeScript type definitions
├── scripts/
│   └── get-local-ip.js           # Helper to find local IP
├── .env                          # Environment variables
├── LOCAL_DEVELOPMENT.md          # Local network setup guide
├── PAYLOAD_CMS_SETUP.md          # Payload CMS configuration guide
└── package.json
```

## Prerequisites

- Node.js 18 or higher
- npm or yarn
- Expo CLI (automatically installed)
- A separate Payload CMS v3 backend (see setup guide)

## Getting Started

**🚀 First time? See [QUICK_START.md](QUICK_START.md) for a step-by-step guide!**

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables for Local Development

**Important:** `localhost` only works in web browsers and iOS simulators. For physical devices and Android emulators, you need your computer's local IP address.

#### Quick Setup - Find Your Local IP:
```bash
npm run local-ip
```

This will display your local IP address and instructions.

#### Update `.env` file:
```env
# For web and iOS simulator (localhost works):
EXPO_PUBLIC_PAYLOAD_API_URL=http://localhost:3000/api

# For physical devices and Android emulator (use your local IP):
EXPO_PUBLIC_PAYLOAD_API_URL=http://192.168.1.100:3000/api
```

**Replace `192.168.1.100` with YOUR actual local IP address!**

**For detailed network configuration instructions, see `LOCAL_DEVELOPMENT.md`**

### 3. Set Up Payload CMS Backend

Follow the comprehensive setup guide in `PAYLOAD_CMS_SETUP.md` to:
- Create a new Payload CMS v3 project
- Configure SQLite database
- Set up Users and Images collections
- Configure JWT authentication and token refresh
- Enable local file storage
- Start the backend server

### 4. Start the Expo Development Server

```bash
npm run dev
```

This will start the Expo development server. You can then:
- Press `w` to open in web browser
- Scan QR code with Expo Go app (iOS/Android)
- Press `i` for iOS simulator (macOS only)
- Press `a` for Android emulator

## Features Overview

### Authentication

#### Sign Up
- Users can create an account with email and password
- Password validation (minimum 6 characters)
- Email format validation
- Automatic login after successful registration

#### Login
- Users log in with email and password
- JWT token and refresh token stored securely
- Error handling for invalid credentials

#### Token Refresh
- Access tokens expire after 15 minutes
- Refresh tokens expire after 7 days
- Automatic token refresh on API 401 responses
- Transparent to the user (no re-login required)

#### Logout
- Clears tokens from secure storage
- Redirects to login screen

### Image Management

#### Upload
- Select images from device gallery
- Take photos with camera (mobile only)
- Image preview before upload
- Upload progress indication
- Automatic navigation to gallery after upload

#### Gallery
- Grid layout displaying user's images
- Pull-to-refresh functionality
- Empty state when no images exist
- Loading states during fetch
- Error handling with retry option

#### Delete
- Confirmation dialog before deletion
- Immediate UI update on successful deletion
- Error handling

### Security

#### User Isolation
- Each user can only see their own images
- Backend enforces strict access control rules
- Owner field automatically set on upload
- API validates ownership for all operations

#### Token Security
- Access tokens stored in Expo Secure Store (encrypted on device)
- Tokens sent via Authorization header
- Automatic refresh before expiration
- Logout clears all tokens

## API Integration

The app communicates with Payload CMS v3 via REST API:

### Authentication Endpoints

```
POST /api/users                    # Sign up
POST /api/users/login              # Login
POST /api/users/refresh-token      # Refresh access token
GET  /api/users/me                 # Get current user
```

### Image Endpoints

```
POST   /api/images                 # Upload image
GET    /api/images                 # Get user's images
DELETE /api/images/{id}            # Delete image
```

## Platform Support

### Web
- Fully functional on web browsers
- Image upload from file picker
- Responsive design
- Token storage uses localStorage

### iOS
- Native performance
- Camera access
- Photo gallery access
- Secure token storage (iOS Keychain)

### Android
- Native performance
- Camera access
- Photo gallery access
- Secure token storage (Android Keystore)

## Building for Production

### Web

```bash
npm run build:web
```

The built files will be in the `dist` directory.

### iOS

1. Install EAS CLI:
```bash
npm install -g eas-cli
```

2. Build for iOS:
```bash
eas build --platform ios
```

### Android

```bash
eas build --platform android
```

## Development Tips

### Debugging

- Use React Native Debugger for better debugging experience
- Check console logs for API errors
- Use network inspection to view API requests/responses

### API Testing

- Ensure Payload CMS backend is running before starting the app
- Test backend endpoints with Postman or curl first
- Check CORS configuration if encountering network errors

### Token Refresh

- Monitor network tab to see token refresh in action
- Access tokens expire after 15 minutes for testing
- Failed refresh redirects to login screen

## Troubleshooting

### CORS Errors

If you see CORS errors:
1. Ensure Payload CMS backend is running
2. Verify CORS configuration in `payload.config.ts` includes your app's origin
3. Check that the API URL in `.env` is correct

### 401 Unauthorized

If you get 401 errors:
1. Check that you're logged in
2. Verify tokens are being stored correctly
3. Check token refresh logic is working
4. Clear app data and log in again

### Image Upload Failures

If image uploads fail:
1. Check file size is within limits (5MB default)
2. Verify uploads directory exists in backend
3. Check backend logs for errors
4. Ensure proper permissions on device (camera/gallery)

### Build Errors

If builds fail:
1. Clear cache: `npx expo start -c`
2. Delete node_modules and reinstall: `rm -rf node_modules && npm install`
3. Check for TypeScript errors: `npm run typecheck`

## Environment Variables

The app uses the following environment variables:

```env
EXPO_PUBLIC_PAYLOAD_API_URL    # Payload CMS API base URL
```

All environment variables prefixed with `EXPO_PUBLIC_` are accessible in the app.

## Scripts

```bash
npm run dev          # Start development server
npm run build:web    # Build for web
npm run lint         # Run ESLint
npm run typecheck    # Run TypeScript type checking
```

## Learn More

- [Expo Documentation](https://docs.expo.dev/)
- [Expo Router Documentation](https://docs.expo.dev/router/introduction/)
- [Payload CMS Documentation](https://payloadcms.com/docs)
- [React Native Documentation](https://reactnative.dev/)

## License

This project is open source and available under the MIT License.
