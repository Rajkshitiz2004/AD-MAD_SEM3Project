# Testing Documentation

## Backend Automated Tests

### Run Tests

```bash
cd Backend && npm test
```

### Test Results (13/13 passing)

```
PASS tests/api.test.js
  ToDo Backend API Test Suite
    GET /api/v1/health
      ✓ should return health status
    Authentication Middleware
      ✓ should reject unauthenticated requests to protected endpoints
      ✓ should return user details with valid JWT
    Category APIs
      ✓ should create a new category
      ✓ should list categories for the authenticated user
    Task APIs
      ✓ should create a task with category, priority, and due date
      ✓ should retrieve task list with search & filter parameters
      ✓ should toggle task status to COMPLETED and record completedAt
      ✓ should prevent cross-user access to task details
    Dashboard APIs
      ✓ should accurately calculate total, completed, and percentages
    Reminder APIs
      ✓ should schedule a reminder for a task
    Delete operations & cascading
      ✓ should delete task successfully
      ✓ should delete category without throwing constraint errors

Tests: 13 passed, 13 total
```

### What Each Test Validates

| Test | Scenario |
|------|----------|
| Health | API server is reachable and returns `success: true` |
| Reject unauthenticated | 401 returned when no Bearer token is provided |
| Valid JWT accepted | Correct user data returned with valid token |
| Create category | 201, category created with correct name/color |
| List categories | Returns array for authenticated user only |
| Create task | 201 with HIGH priority, category FK, future dueAt |
| Search & filter | `search=Mobile&priority=HIGH` returns exactly 1 result |
| Toggle COMPLETED | `status=COMPLETED`, `completedAt` is non-null |
| Cross-user 403 | Other user's token cannot access task owned by test user |
| Dashboard stats | `total ≥ 1`, `completed ≥ 1`, `completionPercentage ≥ 0` |
| Create reminder | 201, `deliveryMethod=LOCAL`, future `scheduledAt` |
| Delete task | 200, task permanently removed |
| Delete category | 200, no FK constraint error (SetNull handles tasks) |

---

## Manual Android Testing Checklist

### Authentication
- [ ] App launches → Splash screen shows briefly with purple background
- [ ] Welcome / Login screen loads with app name, feature list, Google button
- [ ] Tapping **Continue with Google** opens the Google account picker
- [ ] After selecting account → navigated to Home Dashboard
- [ ] Kill and reopen app → user is still logged in (session persisted)
- [ ] Logout from Settings → returned to Login screen

### Task Management
- [ ] **Create Task:** tap FAB → fill title, priority HIGH, category, due date → task appears in list
- [ ] **Priority colour:** HIGH task shows red strip, MEDIUM orange, LOW green
- [ ] **Task Details:** tap task → all fields visible (title, description, priority, category, due date)
- [ ] **Edit Task:** tap Edit → modify title → saved and reflected immediately
- [ ] **Complete Task:** tap checkbox or Complete button → strikethrough + "Completed" chip appears
- [ ] **Reopen Task:** tap Reopen → status returns to Pending
- [ ] **Delete Task:** tap Delete → confirmation dialog → task removed
- [ ] **Search:** type part of task title in search bar → filtered results appear
- [ ] **Filter chips:** tap Today / Overdue / Upcoming → list updates accordingly

### Dashboard
- [ ] Stats cards show correct counts matching actual task data
- [ ] Progress bar moves when tasks are completed
- [ ] Category distribution section shows correct category names and task counts
- [ ] Pull-to-refresh updates all stats

### Calendar
- [ ] Tasks with due dates appear as dots on the correct dates
- [ ] Tapping a marked date shows the tasks for that day
- [ ] "Add task" link on Calendar pre-fills the due date in CreateTask
- [ ] Month navigation (arrows) loads the correct month's tasks

### Notifications (Requires Dev Build)
- [ ] On first launch after login → notification permission dialog appears
- [ ] On Task Details → tap **Add Reminder** → select a date/time 1 minute away
- [ ] Notification fires at the scheduled time with task title as the heading
- [ ] Tapping the notification opens the Task Details screen for that task
- [ ] Completing a task → its pending reminders are cancelled (do not fire)

### Themes
- [ ] Settings → switch to Dark → all screens update immediately with dark background
- [ ] Settings → switch to Light → reverts to light theme
- [ ] Settings → switch to System Default → follows device setting
- [ ] Kill and reopen app → selected theme is preserved

### Error / Edge Cases
- [ ] No network → error state shown with retry button
- [ ] Empty task list → empty state illustration shown (not a crash)
- [ ] Long task title (200+ chars) → truncated with ellipsis in list
- [ ] Past due date task → shows "Overdue" in red in task details

---

## Postman Testing

1. Import `postman/ToDo_API.postman_collection.json` into Postman
2. Set the `base_url` collection variable to `http://localhost:5000/api/v1`
3. Use `POST /auth/google` with a real `idToken` from a device sign-in to get `token`
4. Set the `token` variable and test all other endpoints

**Quick token generation for Postman testing (dev only):**

```bash
cd Backend
node -e "
const jwt = require('jsonwebtoken');
const config = require('./src/config/env');
const prisma = require('./src/config/prisma');
prisma.user.findFirst().then(u => {
  const t = jwt.sign({ userId: u.id }, config.jwtSecret, { expiresIn: '7d' });
  console.log(t);
  prisma.\$disconnect();
});
"
```

Paste the output as the `token` variable in Postman.
