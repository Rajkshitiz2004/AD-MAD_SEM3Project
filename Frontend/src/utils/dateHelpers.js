import { format, formatDistanceToNow, isToday, isTomorrow, isPast, parseISO } from 'date-fns';

export function formatDate(dateStr) {
  if (!dateStr) return null;
  const date = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr;
  if (isToday(date))    return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  return format(date, 'MMM d, yyyy');
}

export function formatDateTime(dateStr) {
  if (!dateStr) return null;
  const date = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr;
  return format(date, 'MMM d, yyyy • h:mm a');
}

export function formatTime(dateStr) {
  if (!dateStr) return null;
  const date = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr;
  return format(date, 'h:mm a');
}

export function timeFromNow(dateStr) {
  if (!dateStr) return null;
  const date = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr;
  return formatDistanceToNow(date, { addSuffix: true });
}

export function isOverdue(task) {
  if (!task.dueAt || task.status === 'COMPLETED') return false;
  const due = typeof task.dueAt === 'string' ? parseISO(task.dueAt) : task.dueAt;
  return isPast(due) && !isToday(due);
}

export function getDueDateLabel(task) {
  if (!task.dueAt) return null;
  if (task.status === 'COMPLETED') return null;
  if (isOverdue(task)) return 'Overdue';
  return formatDate(task.dueAt);
}

export function getStartOfMonth(date = new Date()) {
  const d = new Date(date);
  d.setDate(1); d.setHours(0, 0, 0, 0);
  return d;
}

export function getEndOfMonth(date = new Date()) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + 1, 0);
  d.setHours(23, 59, 59, 999);
  return d;
}
