// API route constants
export const API_ROUTES = {
  AUTH: {
    GOOGLE:  '/auth/google',
    ME:      '/auth/me',
    LOGOUT:  '/auth/logout',
  },
  TASKS:         '/tasks',
  TASK:          (id) => `/tasks/${id}`,
  TASK_STATUS:   (id) => `/tasks/${id}/status`,
  TASK_REMINDERS:(id) => `/tasks/${id}/reminders`,
  CATEGORIES:    '/categories',
  CATEGORY:      (id) => `/categories/${id}`,
  REMINDERS:     '/reminders',
  REMINDER:      (id) => `/reminders/${id}`,
  DASHBOARD:     '/dashboard/stats',
  CALENDAR:      '/calendar/tasks',
  NOTIFICATIONS: {
    REGISTER: '/notifications/register-device',
    DEVICE:   (id) => `/notifications/devices/${id}`,
  },
  HEALTH: '/health',
};

export const DEFAULT_CATEGORIES = [
  { name: 'Personal', color: '#6750A4', icon: 'account'  },
  { name: 'College',  color: '#0288D1', icon: 'school'   },
  { name: 'Work',     color: '#F57C00', icon: 'briefcase'},
  { name: 'Health',   color: '#2E7D32', icon: 'heart'    },
  { name: 'Shopping', color: '#7D5260', icon: 'cart'     },
  { name: 'Other',    color: '#625B71', icon: 'dots-horizontal'},
];

export const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];
export const TASK_STATUSES = ['PENDING', 'COMPLETED'];

export const FILTERS = [
  { key: 'all',       label: 'All'       },
  { key: 'pending',   label: 'Pending'   },
  { key: 'completed', label: 'Completed' },
  { key: 'today',     label: 'Today'     },
  { key: 'upcoming',  label: 'Upcoming'  },
  { key: 'overdue',   label: 'Overdue'   },
];

export const SORT_OPTIONS = [
  { key: 'createdAt', label: 'Date Created' },
  { key: 'dueAt',     label: 'Due Date'     },
  { key: 'priority',  label: 'Priority'     },
  { key: 'title',     label: 'Alphabetical' },
];

export const THEME_OPTIONS = [
  { key: 'light',  label: 'Light'          },
  { key: 'dark',   label: 'Dark'           },
  { key: 'system', label: 'System Default' },
];
