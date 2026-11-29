# System Architecture

## High-Level Overview

```
┌──────────────────────────────────────────────────────────────┐
│              Android Device / Emulator                        │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐  │
│  │   React Native + Expo (JavaScript)                     │  │
│  │                                                        │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌───────┐  │  │
│  │  │  Auth    │  │  Tasks   │  │ Calendar │  │Settings│  │  │
│  │  │  Stack   │  │  Stack   │  │  Tab     │  │  Tab   │  │  │
│  │  └────┬─────┘  └────┬─────┘  └────┬─────┘  └───┬───┘  │  │
│  │       └─────────────┴─────────────┴─────────────┘      │  │
│  │                                                        │  │
│  │  ┌──────────────────────────────────────────────────┐  │  │
│  │  │ Context API: AuthContext, ThemeContext, TaskCtx   │  │  │
│  │  └──────────────────────────────────────────────────┘  │  │
│  │                                                        │  │
│  │  ┌──────────────────────────────────────────────────┐  │  │
│  │  │ Axios API Client (Bearer JWT, interceptors)       │  │  │
│  │  └──────────────────────────────────────────────────┘  │  │
│  └───────────────────────┬────────────────────────────────┘  │
│                          │ HTTPS REST (JSON)                  │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ expo-notifications → Local Scheduled Notifications    │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────────────────┬───────────────────────────────────┘
                           │
                    ┌──────▼───────┐
                    │  Express.js  │
                    │  REST API    │
                    │  Port 5000   │
                    └──────┬───────┘
                           │
          ┌────────────────┼──────────────────┐
          │                │                  │
   ┌──────▼──────┐  ┌──────▼──────┐  ┌───────▼──────┐
   │  Prisma ORM │  │  JWT Auth   │  │  Reminder    │
   │  (Postgres) │  │  Middleware │  │  Worker      │
   └──────┬──────┘  └─────────────┘  │  (60s poll)  │
          │                          └──────┬───────┘
   ┌──────▼──────┐                          │
   │ PostgreSQL  │              ┌───────────▼────────┐
   │  Database   │              │ Expo Push Service  │
   │  (todo_db)  │              │ (FCM via expo-sdk) │
   └─────────────┘              └────────────────────┘
```

## Component Responsibilities

| Component | Responsibility |
|-----------|---------------|
| **React Navigation** | Stack + Bottom Tab navigation, screen lifecycle |
| **AuthContext** | Google Sign-In, JWT lifecycle, persistent session via SecureStore |
| **ThemeContext** | MD3 Light/Dark/System theme selection, AsyncStorage persistence |
| **TaskContext** | Shared task and category state, mutating actions, loading/error |
| **Axios apiClient** | Centralised HTTP, auto-attach Bearer token, 401 session expiry |
| **Express Routes** | URL routing: /auth, /tasks, /categories, /dashboard, /calendar, /reminders, /notifications |
| **Controllers** | Thin request/response handlers — delegate to Prisma |
| **Middleware** | JWT auth, Zod validation, rate limiting, Helmet, CORS, error handler |
| **Prisma ORM** | Database access, type-safe queries, transactions, migrations |
| **Reminder Worker** | Node.js setInterval — polls DB every 60s, sends remote pushes via expo-server-sdk |
| **PostgreSQL** | Source of truth; all user data, tasks, categories, reminders, device tokens |

## Authentication Flow

```
Device                 Backend              Google
  │                      │                    │
  ├─ GoogleSignin.signIn()                     │
  │◄────────────── idToken ────────────────────┤
  │                      │                    │
  ├── POST /auth/google ─►│                    │
  │     { idToken }       ├─ verifyIdToken() ─►│
  │                      │◄─── payload ───────┤
  │                      │   (googleId, email,│
  │                      │    name, picture)  │
  │                      │                    │
  │                      ├── UPSERT user ─────►│ (Prisma)
  │                      ├── jwt.sign(userId)  │
  │◄─ { token, user } ───┤                    │
  │                      │                    │
  ├─ SecureStore.set(token)                    │
  │                      │                    │
  ├─ All subsequent requests: Authorization: Bearer <token>
```
