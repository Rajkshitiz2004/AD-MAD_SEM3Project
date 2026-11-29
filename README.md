# ToDo — Full-Stack React Native Mobile Application

> **Third Semester B.Tech CSE (AI & ML) — Mobile Application Development Project**

A complete, production-quality task management Android application built with React Native + Expo on the frontend and Node.js + Express + PostgreSQL on the backend.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Features](#features)
4. [Prerequisites](#prerequisites)
5. [Installation and Setup](#installation-and-setup)
6. [Running the Project](#running-the-project)
7. [Google OAuth Configuration](#google-oauth-configuration)
8. [API Reference](#api-reference)
9. [Project Structure](#project-structure)
10. [Environment Variables](#environment-variables)
11. [Testing](#testing)
12. [Building the Android APK](#building-the-android-apk)
13. [Troubleshooting](#troubleshooting)

---

## Project Overview

**ToDo** allows users to:
- Sign in securely with their Google account
- Create, edit, and delete tasks with priorities (Low / Medium / High) and categories
- Set due dates and local/remote reminders with notifications
- View a live progress dashboard with completion statistics
- Browse tasks on an interactive monthly calendar
- Filter, sort, and search their entire task list
- Switch between Light, Dark, and System-Default themes

---

## Technology Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React Native · Expo SDK 58 · JavaScript · React Native Paper (MD3) · React Navigation v7 |
| **State Management** | Context API + React Hooks |
| **HTTP Client** | Axios + Expo SecureStore (JWT) |
| **Notifications** | expo-notifications · expo-server-sdk (remote push) |
| **Calendar** | react-native-calendars |
| **Backend** | Node.js · Express.js · JavaScript |
| **Database** | PostgreSQL 18 · Prisma ORM v6 |
| **Auth** | Google OAuth 2.0 / OIDC · JWT (jsonwebtoken) |
| **Validation** | Zod |
| **Testing** | Jest · Supertest |

---

## Features

- ✅ Google Sign-In (native Android, real `idToken` verification via `google-auth-library`)
- ✅ Persistent JWT sessions in `expo-secure-store`
- ✅ Full CRUD task management (title, description, priority, category, due date)
- ✅ Three priority levels with colour indicators (Low=Green, Medium=Orange, High=Red)
- ✅ User-defined categories with custom colours
- ✅ Due date overdue detection (dynamic, not stored)
- ✅ Search, filter (All / Pending / Completed / Today / Upcoming / Overdue) & sort
- ✅ Home dashboard with progress bars and category distribution
- ✅ Monthly calendar view with task markers
- ✅ Local scheduled notifications + remote push notification worker
- ✅ Material Design 3 Light / Dark / System themes
- ✅ 13 passing automated backend tests (Jest + Supertest)

---

## Prerequisites

| Tool | Required Version |
|------|-----------------|
| Node.js | v18+ (v22+ recommended) |
| npm | v9+ |
| PostgreSQL | v14+ |
| Expo CLI | `npx expo` (no global install needed) |
| EAS CLI | `npm i -g eas-cli` (for APK builds) |
| Android Studio | For emulator testing |
| Google Cloud Console account | For OAuth credentials |

---

## Installation and Setup

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd MobileApplication
```

### 2. Backend Setup

```bash
cd Backend
npm install
cp .env.example .env
# Edit .env — set DATABASE_URL, JWT_SECRET, GOOGLE_CLIENT_ID
npx prisma migrate dev --name init
npx prisma generate
node prisma/seed.js   # optional: seeds default categories for demo user
npm run dev           # starts on http://localhost:5000
```

### 3. Frontend Setup

```bash
cd Frontend
npm install --legacy-peer-deps
cp .env.example .env
# Edit .env — set EXPO_PUBLIC_API_BASE_URL and Google client IDs
npx expo start
```

---

## Running the Project

### Backend (Development)
```bash
cd Backend && npm run dev
```
Starts with `nodemon` on **port 5000**. The reminder worker polls every 60 seconds.

### Frontend (Development)
```bash
cd Frontend && npx expo start
```
Scan the QR code with **Expo Go** for a quick look, or build a **Development Build** for full native features (Google Sign-In, push notifications).

---

## Google OAuth Configuration

> **Google Sign-In requires a Development Build — it does not work with Expo Go.**

### Step 1: Google Cloud Console
1. Create a project at [console.cloud.google.com](https://console.cloud.google.com)
2. Enable the **Google+ API** (or People API)
3. Create **OAuth 2.0 Client IDs**:
   - **Web Application** → copy the Client ID into `Backend/.env` → `GOOGLE_CLIENT_ID` and `Frontend/.env` → `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`
   - **Android** → package name `com.todo.app`, SHA-1 from your debug keystore:
     ```bash
     keytool -keystore ~/.android/debug.keystore -list -v -storepass android
     ```
   - Copy Android Client ID into `Frontend/.env` → `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID`

### Step 2: Build the Dev Client
```bash
cd Frontend
npx eas build --profile development --platform android
```
Install the resulting `.apk` on your device or emulator.

---

## API Reference

Base URL: `http://localhost:5000/api/v1`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET`  | `/health` | — | Server health |
| `POST` | `/auth/google` | — | Exchange Google idToken for JWT |
| `GET`  | `/auth/me` | ✅ | Get current user |
| `POST` | `/auth/logout` | ✅ | Logout + deactivate tokens |
| `POST` | `/tasks` | ✅ | Create task |
| `GET`  | `/tasks` | ✅ | List tasks (filter, search, sort, paginate) |
| `GET`  | `/tasks/:id` | ✅ | Get task details |
| `PATCH` | `/tasks/:id` | ✅ | Update task |
| `DELETE` | `/tasks/:id` | ✅ | Delete task |
| `PATCH` | `/tasks/:id/status` | ✅ | Toggle PENDING/COMPLETED |
| `POST` | `/categories` | ✅ | Create category |
| `GET`  | `/categories` | ✅ | List user categories |
| `PATCH` | `/categories/:id` | ✅ | Update category |
| `DELETE` | `/categories/:id` | ✅ | Delete category |
| `GET`  | `/dashboard/stats` | ✅ | Dashboard statistics |
| `GET`  | `/calendar/tasks` | ✅ | Tasks in date range |
| `POST` | `/tasks/:id/reminders` | ✅ | Add reminder |
| `GET`  | `/tasks/:id/reminders` | ✅ | List reminders |
| `PATCH` | `/reminders/:id` | ✅ | Update reminder |
| `DELETE` | `/reminders/:id` | ✅ | Delete reminder |
| `POST` | `/notifications/register-device` | ✅ | Register push token |
| `DELETE` | `/notifications/devices/:id` | ✅ | Deactivate device |

See `postman/ToDo_API.postman_collection.json` for full examples.

---

## Project Structure

```
MobileApplication/
├── Frontend/
│   ├── src/
│   │   ├── components/     # TaskCard, Badges, StatsCards, StateViews
│   │   ├── screens/        # 11 screens across auth, tasks, calendar, settings
│   │   ├── navigation/     # AppNavigator (Stack + Bottom Tabs)
│   │   ├── context/        # AuthContext, ThemeContext, TaskContext
│   │   ├── hooks/          # useNotifications
│   │   ├── services/       # apiClient (Axios), authService, taskService, etc.
│   │   ├── theme/          # MD3 LightTheme / DarkTheme, COLORS
│   │   ├── constants/      # API_ROUTES, PRIORITIES, FILTERS, SORT_OPTIONS
│   │   └── utils/          # dateHelpers
│   ├── App.js
│   ├── app.json
│   └── eas.json
├── Backend/
│   ├── prisma/
│   │   ├── schema.prisma   # 5 models + 4 enums
│   │   ├── migrations/     # Auto-generated SQL
│   │   └── seed.js
│   ├── src/
│   │   ├── config/         # env.js, prisma.js, logger.js
│   │   ├── controllers/    # auth, task, category, dashboard, calendar, reminder, notification
│   │   ├── routes/         # 7 route modules under /api/v1
│   │   ├── middleware/     # auth.js, errorHandler.js, validate.js
│   │   ├── validators/     # schemas.js (Zod)
│   │   ├── workers/        # reminderWorker.js (60s polling)
│   │   ├── app.js
│   │   └── server.js
│   └── tests/
│       └── api.test.js     # 13 integration tests
├── docs/
├── postman/
├── .gitignore
└── README.md
```

---

## Environment Variables

### Backend `Backend/.env`

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default: 5000) |
| `NODE_ENV` | `development` or `production` |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Strong random secret for signing JWTs |
| `JWT_EXPIRES_IN` | Token lifetime (e.g. `7d`) |
| `GOOGLE_CLIENT_ID` | Web OAuth 2.0 Client ID from Google Cloud |
| `EXPO_ACCESS_TOKEN` | Expo account token for push notifications |
| `CORS_ORIGIN` | Allowed CORS origin (`*` in development) |

### Frontend `Frontend/.env`

| Variable | Description |
|----------|-------------|
| `EXPO_PUBLIC_API_BASE_URL` | Backend API base URL |
| `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID` | Android OAuth Client ID |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | Web OAuth Client ID |

> **Android Emulator:** Use `http://10.0.2.2:5000/api/v1` as the API URL — `10.0.2.2` maps to your host machine's `localhost`.
> **Physical Device:** Use your machine's local IP, e.g. `http://192.168.1.100:5000/api/v1`.

---

## Testing

### Backend (Automated)
```bash
cd Backend && npm test
```
- 13 tests cover: health, auth middleware, category CRUD, task CRUD, search/filter, status toggle, cross-user access prevention, dashboard accuracy, reminders, and cascade deletion.

### Manual Android Testing Checklist
1. Install dev build on emulator/device
2. Launch app → Splash screen → Login screen
3. Tap **Continue with Google** → complete OAuth flow
4. Home dashboard loads with correct stats
5. Create a task with priority HIGH, a category, and a due date
6. Verify task appears in All Tasks with correct priority colour
7. Tap task → Task Details screen shows all fields
8. Toggle complete → strikethrough + completedAt shown
9. Navigate to Calendar → task date highlighted
10. Navigate to Settings → switch Dark mode → all screens update
11. Add reminder → verify local notification fires at scheduled time
12. Delete task → confirm removed from list; navigating back works

---

## Building the Android APK

### Prerequisites
- EAS CLI: `npm install -g eas-cli`
- Expo account: `eas login`
- Configure `eas.json` (already included in `Frontend/eas.json`)

### Preview APK (Internal Distribution)
```bash
cd Frontend
eas build --profile preview --platform android
```
Download the `.apk` from the EAS dashboard and install directly.

### Development Build (for native features)
```bash
eas build --profile development --platform android
```

### Production AAB (for Play Store)
```bash
eas build --profile production --platform android
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `ECONNREFUSED` on device | Use `10.0.2.2:5000` for emulator, your machine's LAN IP for physical device |
| Google Sign-In fails | Must use a **Development Build**, not Expo Go. Verify SHA-1 fingerprint in Google Cloud Console |
| `P1010 database access denied` | Check `DATABASE_URL` username in `Backend/.env` matches your PostgreSQL user |
| Push notifications not received | Requires physical device + valid FCM credentials + `EXPO_ACCESS_TOKEN` set |
| `EBADENGINE` warnings | These are non-fatal npm engine range warnings — the packages work correctly on Node 25 |
