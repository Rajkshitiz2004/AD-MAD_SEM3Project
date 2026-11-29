# Database Design

## Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                           users                                     │
│─────────────────────────────────────────────────────────────────────│
│ id             UUID  PK  default uuid()                             │
│ googleId       TEXT  UNIQUE  NOT NULL                               │
│ name           TEXT  NOT NULL                                       │
│ email          TEXT  UNIQUE  NOT NULL                               │
│ profilePicture TEXT  NULLABLE                                       │
│ createdAt      TIMESTAMPTZ  default now()                           │
│ updatedAt      TIMESTAMPTZ  auto-update                             │
└──────────────────────────┬──────────────────────────────────────────┘
                           │  1
              ┌────────────┼───────────────┐
              │            │               │
              │ N          │ N             │ N
┌─────────────▼──────┐  ┌──▼────────────┐  ┌──▼─────────────────┐
│    categories       │  │    tasks      │  │   device_tokens    │
│─────────────────────│  │───────────────│  │────────────────────│
│ id        UUID  PK  │  │ id    UUID PK │  │ id    UUID  PK     │
│ userId    UUID  FK→users  │ userId UUID FK→users  │ userId UUID FK→users │
│ name      TEXT  UQ pair  │ categoryId UUID FK→cat NULLABLE │ expoPushToken TEXT UNIQUE │
│ color     TEXT  default  │ title  TEXT           │ isActive  BOOL default true │
│ icon      TEXT  NULLABLE │ description NULLABLE  │ createdAt TIMESTAMPTZ      │
│ createdAt TIMESTAMPTZ    │ priority ENUM         │ updatedAt TIMESTAMPTZ      │
│ updatedAt TIMESTAMPTZ    │ status   ENUM         └────────────────────────────┘
└─────────────────────┘  │ dueAt      TIMESTAMPTZ NULLABLE │
       │                  │ completedAt TIMESTAMPTZ NULLABLE│
       │ 1                │ createdAt  TIMESTAMPTZ          │
       └──────────────────│ updatedAt  TIMESTAMPTZ          │
              SetNull      └───────────────┬────────────────┘
              on delete                    │ 1
                                           │ N
                               ┌───────────▼──────────────────┐
                               │          reminders           │
                               │──────────────────────────────│
                               │ id              UUID  PK      │
                               │ taskId          UUID  FK→task │
                               │ scheduledAt     TIMESTAMPTZ   │
                               │ status          ENUM          │
                               │ deliveryMethod  ENUM          │
                               │ localNotificationId TEXT NULL │
                               │ sentAt          TIMESTAMPTZ NULL │
                               │ createdAt       TIMESTAMPTZ   │
                               │ updatedAt       TIMESTAMPTZ   │
                               └──────────────────────────────┘
```

## Enums

```prisma
enum TaskPriority  { LOW  MEDIUM  HIGH }
enum TaskStatus    { PENDING  COMPLETED }
enum ReminderStatus { PENDING  SENT  CANCELLED  FAILED }
enum DeliveryMethod { LOCAL  REMOTE }
```

## Indexes

| Table | Index | Purpose |
|-------|-------|---------|
| `tasks` | `(userId, status)` | Filter tasks by user + status |
| `tasks` | `(userId, dueAt)` | Today/upcoming/overdue filters |
| `tasks` | `(userId, categoryId)` | Category grouping |
| `reminders` | `(status, scheduledAt)` | Reminder worker polling |
| `reminders` | `(taskId)` | Join from task |
| `device_tokens` | `(userId)` | Push notification lookups |

## Cascade Behaviour

| Action | Behaviour |
|--------|-----------|
| Delete **User** | Cascades → deletes all tasks, categories, device tokens, reminders |
| Delete **Category** | Sets `task.categoryId = NULL` (SetNull) — tasks survive uncategorized |
| Delete **Task** | Cascades → deletes all reminders for that task |
| Complete **Task** | Sets `completedAt`, updates pending reminders to `CANCELLED` |

## Design Decisions

- **Overdue is computed dynamically** (`status = PENDING AND dueAt < NOW()`) — never stored to avoid stale data.
- **UUIDs** used for all primary keys for security (no sequential enumeration).
- **`localNotificationId`** stored in `reminders` so the mobile client can cancel device-scheduled notifications when tasks are edited or deleted.
- **Reminder delivery is idempotent** — the worker sets `status = SENT` inside a single update before sending, preventing duplicates even if the worker restarts.
