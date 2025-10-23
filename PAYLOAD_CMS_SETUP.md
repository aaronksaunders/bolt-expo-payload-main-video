# Payload CMS v3 Configuration Guide

This guide will walk you through setting up Payload CMS v3 as the backend for your React Native Expo app. **Important:** Payload v3 is built on Next.js and runs as a Next.js application. The setup includes database configuration, JWT authentication with token refresh, file uploads, and user-specific image management.

## Prerequisites

- Node.js 18+ installed
- npm, yarn, or pnpm package manager
- Basic understanding of Next.js and REST APIs

## Understanding Payload CMS v3

**Critical Information:**
- Payload v3 is **Next.js-native** - it's not a standalone Express server
- It runs as a Next.js application using the App Router
- The admin panel and API are integrated into your Next.js app
- You can use SQLite, PostgreSQL, or MongoDB as the database

## Step 1: Create Payload CMS v3 Project

Create a new Payload CMS v3 project using the official CLI:

```bash
npx create-payload-app@latest my-image-backend
```

When prompted, select the following options:
- **Template**: Choose "blank" template (for a minimal setup)
- **Database**: Select your preferred database:
  - **SQLite** (recommended for prototypes)
  - PostgreSQL
  - MongoDB
- **Project name**: my-image-backend (or your preferred name)

The CLI will create a Next.js project with Payload CMS v3 integrated.

Navigate to the project directory:

```bash
cd my-image-backend
```

## Step 2: Project Structure

Payload v3 creates a Next.js project with this structure:

```
my-image-backend/
├── src/
│   ├── app/                    # Next.js App Router
│   │   └── (payload)/         # Payload admin and API routes
│   ├── collections/           # Payload collections (you'll create these)
│   └── payload.config.ts      # Payload configuration
├── public/                    # Static files
├── .env                       # Environment variables
├── next.config.mjs           # Next.js configuration
├── package.json
└── tsconfig.json
```

## Step 3: Configure Environment Variables

Your `.env` file will be created by the CLI. Update it with the following:

```env
# Database (SQLite example)
DATABASE_URI=file:./payload.db

# For PostgreSQL, use:
# DATABASE_URI=postgresql://user:password@localhost:5432/mydatabase

# Payload Secret (used for encrypting data)
PAYLOAD_SECRET=your-super-secret-key-change-this-in-production

# Next.js URL
NEXT_PUBLIC_SERVER_URL=http://localhost:3000

# Optional: Disable Next.js telemetry
NEXT_TELEMETRY_DISABLED=1
```

**Security Notes:**
- Replace `your-super-secret-key-change-this-in-production` with a strong random string (minimum 32 characters)
- Never commit secrets to version control
- Use different secrets for development and production

## Step 4: Configure Payload

Open or create `src/payload.config.ts`:

```typescript
import { buildConfig } from 'payload'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
// For PostgreSQL: import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: 'users',
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [
    // Collections will be added in the next steps
  ],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: sqliteAdapter({
    client: {
      url: process.env.DATABASE_URI || 'file:./payload.db',
    },
  }),
  // For PostgreSQL:
  // db: postgresAdapter({
  //   pool: {
  //     connectionString: process.env.DATABASE_URI,
  //   },
  // }),
  sharp,
  cors: [
    'http://localhost:8081',    // Expo default
    'http://localhost:19000',   // Expo web
    'http://localhost:19006',   // Expo alternative
  ],
  csrf: [
    'http://localhost:8081',
    'http://localhost:19000',
    'http://localhost:19006',
  ],
})
```

## Step 5: Create Users Collection

Create a file `src/collections/Users.ts`:

```typescript
import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: {
    useAsTitle: 'email',
  },
  access: {
    // Allow public user registration (create)
    create: () => true,
    // Users can read their own data
    read: ({ req: { user } }) => {
      if (!user) return false
      return {
        id: {
          equals: user.id,
        },
      }
    },
    // Users can update their own data
    update: ({ req: { user } }) => {
      if (!user) return false
      return {
        id: {
          equals: user.id,
        },
      }
    },
    // Users can delete their own account
    delete: ({ req: { user } }) => {
      if (!user) return false
      return {
        id: {
          equals: user.id,
        },
      }
    },
  },
  fields: [
    {
      name: 'email',
      type: 'email',
      required: true,
      unique: true,
    },
  ],
}
```

**Important Notes:**

In Payload v3, setting `auth: true` enables:
- JWT authentication
- Login/logout endpoints
- Password hashing
- Token refresh functionality (built-in)

**Critical: Access Control for User Registration**

The `access` configuration is **required** to allow public user registration:
- `create: () => true` - Allows anyone to create a new user account (public registration)
- `read`, `update`, `delete` - Users can only access their own data

Without `create: () => true`, the POST `/api/users` endpoint will return 403 Forbidden, preventing user registration from your mobile app

## Step 6: Create Images Collection

Create a file `src/collections/Images.ts`:

```typescript
import type { CollectionConfig } from 'payload'
import path from 'path'

export const Images: CollectionConfig = {
  slug: 'images',
  upload: {
    staticDir: path.resolve(process.cwd(), 'public/uploads'),
    mimeTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    imageSizes: [
      {
        name: 'thumbnail',
        width: 300,
        height: 300,
        position: 'center',
      },
      {
        name: 'card',
        width: 800,
        height: 600,
        position: 'center',
      },
    ],
    adminThumbnail: 'thumbnail',
  },
  access: {
    read: ({ req: { user } }) => {
      // Only allow users to read their own images
      if (!user) return false
      return {
        owner: {
          equals: user.id,
        },
      }
    },
    create: ({ req: { user } }) => {
      // Only authenticated users can upload
      return !!user
    },
    update: ({ req: { user } }) => {
      // Users can only update their own images
      if (!user) return false
      return {
        owner: {
          equals: user.id,
        },
      }
    },
    delete: ({ req: { user } }) => {
      // Users can only delete their own images
      if (!user) return false
      return {
        owner: {
          equals: user.id,
        },
      }
    },
  },
  fields: [
    {
      name: 'owner',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      hasMany: false,
      admin: {
        readOnly: true,
        position: 'sidebar',
      },
    },
    {
      name: 'alt',
      type: 'text',
      required: false,
    },
  ],
  hooks: {
    beforeChange: [
      ({ req, data }) => {
        // Automatically set the owner to the current user
        if (req.user) {
          data.owner = req.user.id
        }
        return data
      },
    ],
  },
}
```

## Step 7: Update Payload Config with Collections

Update `src/payload.config.ts` to import and use your collections:

```typescript
import { buildConfig } from 'payload'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Images } from './collections/Images'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: 'users',
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Users, Images],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: sqliteAdapter({
    client: {
      url: process.env.DATABASE_URI || 'file:./payload.db',
    },
  }),
  sharp,
  cors: [
    'http://localhost:8081',
    'http://localhost:19000',
    'http://localhost:19006',
  ],
  csrf: [
    'http://localhost:8081',
    'http://localhost:19000',
    'http://localhost:19006',
  ],
})
```

## Step 8: Create Uploads Directory

Create the directory where uploaded images will be stored:

```bash
mkdir -p public/uploads
```

In Payload v3, files uploaded via the admin panel or API are stored in the `public` directory and automatically served by Next.js.

## Step 9: Update .gitignore

Add the following to `.gitignore`:

```
# Payload
public/uploads/
payload.db
payload.db-shm
payload.db-wal

# Environment
.env.local
.env

# Next.js
.next/
```

## Step 10: Run the Development Server

Start the Next.js development server with Payload:

```bash
npm run dev
```

The server will start on `http://localhost:3000`

**Available URLs:**
- Admin Panel: `http://localhost:3000/admin`
- REST API: `http://localhost:3000/api`

## Step 11: Create Your First User

Visit `http://localhost:3000/admin` and create your first admin user through the web interface.

## API Endpoints Reference

Payload v3 automatically generates REST API endpoints for your collections:

### Base URL
```
http://localhost:3000/api
```

### Authentication Endpoints

**Sign Up (Create User)**
```http
POST /api/users
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "User created successfully.",
  "doc": {
    "id": "user-id",
    "email": "user@example.com",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "exp": 1234567890
}
```

**Login**
```http
POST /api/users/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Auth Passed",
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "exp": 1234567890
}
```

**Refresh Token (Built-in)**
```http
POST /api/users/refresh-token
Content-Type: application/json
Authorization: Bearer your-current-token
```

**Response:**
```json
{
  "message": "Token refresh successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "exp": 1234567890,
  "user": {
    "id": "user-id",
    "email": "user@example.com"
  }
}
```

**Get Current User**
```http
GET /api/users/me
Authorization: Bearer your-access-token
```

**Logout**
```http
POST /api/users/logout
Authorization: Bearer your-access-token
```

### Images Endpoints

**Upload Image**
```http
POST /api/images
Authorization: Bearer your-access-token
Content-Type: multipart/form-data

file: [binary image data]
```

**Response:**
```json
{
  "message": "Image created successfully.",
  "doc": {
    "id": "image-id",
    "filename": "image.jpg",
    "mimeType": "image/jpeg",
    "filesize": 123456,
    "width": 1920,
    "height": 1080,
    "sizes": {
      "thumbnail": {
        "width": 300,
        "height": 300,
        "mimeType": "image/jpeg",
        "filesize": 12345,
        "filename": "image-300x300.jpg",
        "url": "/uploads/image-300x300.jpg"
      },
      "card": {
        "width": 800,
        "height": 600,
        "mimeType": "image/jpeg",
        "filesize": 45678,
        "filename": "image-800x600.jpg",
        "url": "/uploads/image-800x600.jpg"
      }
    },
    "url": "/uploads/image.jpg",
    "owner": "user-id",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Get User's Images**
```http
GET /api/images
Authorization: Bearer your-access-token
```

**Response:**
```json
{
  "docs": [
    {
      "id": "image-id",
      "filename": "image.jpg",
      "mimeType": "image/jpeg",
      "filesize": 123456,
      "width": 1920,
      "height": 1080,
      "url": "/uploads/image.jpg",
      "owner": "user-id",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "totalDocs": 1,
  "limit": 10,
  "totalPages": 1,
  "page": 1,
  "pagingCounter": 1,
  "hasPrevPage": false,
  "hasNextPage": false,
  "prevPage": null,
  "nextPage": null
}
```

**Get Single Image**
```http
GET /api/images/{image-id}
Authorization: Bearer your-access-token
```

**Delete Image**
```http
DELETE /api/images/{image-id}
Authorization: Bearer your-access-token
```

**Response:**
```json
{
  "id": "image-id",
  "message": "Image deleted successfully."
}
```

## Important Notes for React Native Integration

### 1. Authorization Header Format

Payload v3 supports multiple JWT authentication methods. For REST API calls from your React Native app, use:

```
Authorization: Bearer your-access-token
```

or

```
Authorization: JWT your-access-token
```

Both formats are supported by default in v3.28.0+.

### 2. Image URLs

When you upload an image, the `url` field in the response is relative (e.g., `/uploads/image.jpg`). To display images in your React Native app:

```typescript
const fullImageUrl = `${PAYLOAD_BASE_URL}${image.url}`
// Example: http://localhost:3000/uploads/image.jpg
```

### 3. CORS Configuration

The CORS settings in the Payload config allow your React Native app to make requests from the specified origins. For production, update these to match your deployed app's domain.

### 4. Token Refresh

Payload v3 has built-in token refresh functionality. The `/api/users/refresh-token` endpoint is automatically available when you enable authentication on a collection.

**Token Expiration:**
- Access tokens expire based on your configuration (default: 7 days)
- You can customize this in the Users collection config:

```typescript
export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    tokenExpiration: 3600, // 1 hour in seconds
  },
  // ... rest of config
}
```

## Access Control Rules

The Images collection has strict access control implemented:

1. **Read Access**: Users can only view images where `owner` equals their user ID
2. **Create Access**: Only authenticated users can upload images
3. **Update Access**: Users can only update images they own
4. **Delete Access**: Users can only delete images they own

The `owner` field is automatically populated via the `beforeChange` hook.

## Security Best Practices

1. **Strong Secrets**: Use a cryptographically secure random string for `PAYLOAD_SECRET` (minimum 32 characters)
2. **HTTPS in Production**: Always use HTTPS in production environments
3. **CORS Configuration**: Restrict CORS to only your app's domains in production
4. **Token Expiration**: Set appropriate token expiration times based on your security requirements
5. **Rate Limiting**: Consider adding rate limiting middleware for authentication endpoints
6. **File Upload Limits**: Configure appropriate file size and type restrictions
7. **Database Backups**: Regularly backup your database in production

## Testing the API

### Using curl

**Create User:**
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

**Upload Image:**
```bash
curl -X POST http://localhost:3000/api/images \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -F "file=@/path/to/image.jpg"
```

### Using Postman or Thunder Client

1. Import the endpoints
2. Set the base URL to `http://localhost:3000/api`
3. For authenticated requests, add the Authorization header with your token

## Troubleshooting

### CORS Errors
- Ensure your React Native app's origin is in the `cors` array
- Check that the Payload server is running
- Verify the API URL in your mobile app's `.env` file

### 401 Unauthorized
- Verify the JWT token is valid and not expired
- Check that the Authorization header is properly formatted
- Ensure the user exists in the database

### Upload Errors
- Verify the `public/uploads` directory exists and is writable
- Check file size limits
- Ensure MIME type is allowed

### Database Connection Issues
- For SQLite: Check that the database file path is correct
- For PostgreSQL: Verify connection string and database exists
- Check database permissions

### Next.js Build Errors
- Clear the `.next` cache: `rm -rf .next`
- Reinstall dependencies: `rm -rf node_modules && npm install`
- Check for TypeScript errors: `npm run build`

## Production Deployment

### Recommended Platforms
- **Vercel**: One-click deployment with zero configuration
- **Cloudflare Pages**: Serverless deployment
- **Self-hosted**: Any Node.js hosting platform

### Production Checklist
1. Use PostgreSQL or MongoDB instead of SQLite
2. Set strong, unique `PAYLOAD_SECRET`
3. Configure proper CORS for your production domain
4. Enable HTTPS
5. Set up proper environment variables
6. Configure cloud storage (AWS S3, Cloudflare R2) for uploads
7. Set up database backups
8. Add monitoring and error tracking
9. Implement rate limiting
10. Review and test all access control rules

### Environment Variables for Production
```env
DATABASE_URI=postgresql://user:password@host:5432/database
PAYLOAD_SECRET=your-production-secret-min-32-chars
NEXT_PUBLIC_SERVER_URL=https://your-domain.com
```

## Differences from Payload v2

If you're familiar with Payload v2, here are key differences in v3:

1. **Next.js Integration**: v3 runs on Next.js, not standalone Express
2. **App Router**: Uses Next.js App Router architecture
3. **Automatic API Routes**: API endpoints are automatically created by Next.js
4. **Built-in Token Refresh**: Token refresh is now built-in with `auth: true`
5. **Simplified Configuration**: Less boilerplate, more convention over configuration
6. **Better TypeScript Support**: Improved type generation and inference
7. **Performance**: Faster cold starts and better caching

## Next Steps

1. Start the development server: `npm run dev`
2. Access the admin panel: `http://localhost:3000/admin`
3. Create your first admin user
4. Test the API endpoints with curl or Postman
5. Update your React Native app's `.env` file with the correct API URL
6. Test authentication flow from your mobile app
7. Test image upload, gallery, and deletion

## Additional Resources

- [Payload CMS Documentation](https://payloadcms.com/docs)
- [Payload v3 GitHub Repository](https://github.com/payloadcms/payload)
- [Next.js Documentation](https://nextjs.org/docs)
- [Payload Discord Community](https://discord.com/invite/payload)

## Support

If you encounter issues:
1. Check the [Payload Documentation](https://payloadcms.com/docs)
2. Search [GitHub Issues](https://github.com/payloadcms/payload/issues)
3. Ask in the [Payload Discord](https://discord.com/invite/payload)
4. Review the [Migration Guide](https://payloadcms.com/docs/beta) for v2 to v3 changes
