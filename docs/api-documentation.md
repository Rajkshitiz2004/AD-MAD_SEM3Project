# API Documentation

## Base URL

```
http://localhost:5000/api/v1
```

## Authentication

All endpoints except `/health` and `POST /auth/google` require a valid JWT in the `Authorization` header:

```
Authorization: Bearer <jwt_token>
```

## Standard Response Format

```json
{
  "success": true,
  "message": "Human-readable status message",
  "data": { ... },
  "pagination": {
    "total": 42, "page": 1, "limit": 20, "totalPages": 3
  }
}
```

Error responses:

```json
{
  "success": false,
  "message": "Detailed error description"
}
```

---

## Endpoints

### System

#### `GET /health`
Returns server health and timestamp.

**Response 200:**
```json
{ "success": true, "message": "ToDo API is healthy", "timestamp": "2026-11-30T..." }
```

---

### Authentication

#### `POST /auth/google`

Exchange a Google OIDC `idToken` for an application JWT.

**Body:**
```json
{ "idToken": "<Google idToken from device sign-in>" }
```

**Response 200:**
```json
{
  "success": true,
  "message": "Authentication successful",
  "data": {
    "token": "<JWT>",
    "user": {
      "id": "uuid", "googleId": "...", "name": "Student Name",
      "email": "student@gmail.com", "profilePicture": "https://..."
    }
  }
}
```

#### `GET /auth/me` 🔒
Returns the authenticated user's profile.

#### `POST /auth/logout` 🔒
Deactivates all device tokens. Client should also delete the stored JWT.

---

### Tasks

#### `POST /tasks` 🔒

**Body:**
```json
{
  "title":       "Required - max 255 chars",
  "description": "Optional",
  "categoryId":  "Optional - UUID of a user's category",
  "priority":    "LOW | MEDIUM | HIGH  (default: MEDIUM)",
  "dueAt":       "Optional - ISO 8601 datetime in UTC"
}
```

#### `GET /tasks` 🔒

**Query Parameters:**

| Param | Values | Description |
|-------|--------|-------------|
| `filter` | `all` `pending` `completed` `today` `upcoming` `overdue` | Quick filter preset |
| `status` | `PENDING` `COMPLETED` | Exact status filter |
| `priority` | `LOW` `MEDIUM` `HIGH` | Filter by priority |
| `categoryId` | UUID or `none` | Filter by category |
| `search` | string | Full-text search in title + description |
| `sortBy` | `createdAt` `dueAt` `priority` `title` | Sort field |
| `sortOrder` | `asc` `desc` | Sort direction |
| `page` | integer | Page number (default: 1) |
| `limit` | integer ≤ 100 | Items per page (default: 50) |

#### `PATCH /tasks/:id/status` 🔒

**Body:**
```json
{ "status": "COMPLETED" }
```

Automatically sets `completedAt` on completion and cancels pending reminders.

---

### Dashboard

#### `GET /dashboard/stats` 🔒

**Response:**
```json
{
  "data": {
    "stats": {
      "total": 12, "completed": 8, "pending": 4,
      "overdue": 1, "dueToday": 2, "upcoming": 3,
      "completionPercentage": 67
    },
    "categoryDistribution": [
      { "id": "uuid", "name": "College", "color": "#0288D1", "count": 5 }
    ]
  }
}
```

---

### Calendar

#### `GET /calendar/tasks?from=ISO&to=ISO` 🔒

Returns tasks with `dueAt` in the specified UTC range, plus a `grouped` object keyed by `YYYY-MM-DD` for calendar dot markers.

---

### Reminders

#### `POST /tasks/:id/reminders` 🔒

**Body:**
```json
{
  "scheduledAt":    "2026-12-15T09:00:00.000Z",
  "deliveryMethod": "LOCAL | REMOTE"
}
```

`scheduledAt` must be in the future.

After creating a `LOCAL` reminder, the mobile client calls `scheduleLocalNotification()` and stores the returned `localNotificationId` back via `PATCH /reminders/:id`.

---

## HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK |
| 201 | Created |
| 400 | Validation error |
| 401 | Missing or invalid JWT |
| 403 | Authenticated but not the owner of this resource |
| 404 | Resource not found |
| 429 | Rate limit exceeded (auth endpoints: 20 req / 15 min) |
| 500 | Unexpected server error |
