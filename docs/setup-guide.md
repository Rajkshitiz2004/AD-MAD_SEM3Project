# Setup Guide

## Prerequisites

Install these before anything else:

| Tool | macOS (Homebrew) | Notes |
|------|-----------------|-------|
| Node.js ≥ 18 | `brew install node` | v22+ ideal |
| PostgreSQL ≥ 14 | `brew install postgresql@18` | Start: `brew services start postgresql@18` |
| Git | `brew install git` | |
| EAS CLI | `npm i -g eas-cli` | Only needed for APK builds |

---

## 1. PostgreSQL Setup

```bash
# Create database
createdb todo_db

# Verify connection (replace 'youruser' with your macOS username)
psql -U youruser -d todo_db -c "\conninfo"
```

---

## 2. Backend Setup

```bash
cd Backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
```

Edit `Backend/.env`:

```env
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://youruser@localhost:5432/todo_db?schema=public"
JWT_SECRET="use-a-long-random-string-here"
JWT_EXPIRES_IN=7d
GOOGLE_CLIENT_ID="your-web-client-id.apps.googleusercontent.com"
EXPO_ACCESS_TOKEN=""
CORS_ORIGIN="*"
```

```bash
# Run database migration
npx prisma migrate dev --name init

# Generate Prisma Client
npx prisma generate

# Optional: Seed default categories
node prisma/seed.js

# Start development server
npm run dev
```

Verify: `curl http://localhost:5000/api/v1/health`

---

## 3. Frontend Setup

```bash
cd Frontend

# Install dependencies (--legacy-peer-deps needed for React 19 compatibility)
npm install --legacy-peer-deps

# Configure environment
cp .env.example .env
```

Edit `Frontend/.env`:

```env
# Android Emulator → use 10.0.2.2 (maps to host localhost)
EXPO_PUBLIC_API_BASE_URL=http://10.0.2.2:5000/api/v1

# Physical device → use your computer's local IP
# EXPO_PUBLIC_API_BASE_URL=http://192.168.x.x:5000/api/v1

EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=your-android-client-id.apps.googleusercontent.com
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your-web-client-id.apps.googleusercontent.com
```

---

## 4. Google OAuth Setup

### Google Cloud Console
1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project → name it "ToDo App"
3. APIs & Services → OAuth consent screen → External → fill required fields
4. APIs & Services → Credentials → Create Credential → OAuth 2.0 Client ID

### Client ID Types Needed

**Web Application:**
- Used by backend to verify `idToken` signature
- Copy to `Backend/.env` as `GOOGLE_CLIENT_ID`
- Copy to `Frontend/.env` as `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`

**Android:**
- Package name: `com.todo.app`
- SHA-1 fingerprint from debug keystore:
  ```bash
  keytool -keystore ~/.android/debug.keystore \
          -list -v \
          -storepass android
  ```
- Copy to `Frontend/.env` as `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID`

> ⚠️ Google Sign-In does **not** work in Expo Go. You must build a Development Build.

---

## 5. Expo Development Build

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure your project (first time only)
cd Frontend
eas build:configure

# Build Android development client
eas build --profile development --platform android
```

After the build completes, download and install the `.apk` on your emulator or physical device, then start the Metro bundler:

```bash
npx expo start --dev-client
```

---

## 6. Firebase / FCM (Optional — Remote Push Notifications)

> Required only for `REMOTE` delivery method reminders.

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Add your Android app with package `com.todo.app`
3. Download `google-services.json` → place in `Frontend/android/app/` (after a build)
4. In EAS: `eas credentials` → upload the FCM v1 service account key
5. Set `EXPO_ACCESS_TOKEN` in `Backend/.env` to your Expo account token

For the college project submission, **local notifications** (no FCM required) are sufficient.
