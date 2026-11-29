import apiClient from './apiClient';
import { API_ROUTES } from '../constants';

export const taskService = {
  async createTask(data)   { return (await apiClient.post(API_ROUTES.TASKS, data)).data; },
  async getTasks(params)   { return (await apiClient.get(API_ROUTES.TASKS, { params })).data; },
  async getTask(id)        { return (await apiClient.get(API_ROUTES.TASK(id))).data; },
  async updateTask(id, data) { return (await apiClient.patch(API_ROUTES.TASK(id), data)).data; },
  async deleteTask(id)     { return (await apiClient.delete(API_ROUTES.TASK(id))).data; },
  async updateStatus(id, status) {
    return (await apiClient.patch(API_ROUTES.TASK_STATUS(id), { status })).data;
  },
};

export const categoryService = {
  async createCategory(data) { return (await apiClient.post(API_ROUTES.CATEGORIES, data)).data; },
  async getCategories()      { return (await apiClient.get(API_ROUTES.CATEGORIES)).data; },
  async updateCategory(id, data) { return (await apiClient.patch(API_ROUTES.CATEGORY(id), data)).data; },
  async deleteCategory(id)   { return (await apiClient.delete(API_ROUTES.CATEGORY(id))).data; },
};

export const dashboardService = {
  async getStats() { return (await apiClient.get(API_ROUTES.DASHBOARD)).data; },
};

export const calendarService = {
  async getCalendarTasks(from, to) {
    return (await apiClient.get(API_ROUTES.CALENDAR, { params: { from, to } })).data;
  },
};

export const reminderService = {
  async createReminder(taskId, data) {
    return (await apiClient.post(API_ROUTES.TASK_REMINDERS(taskId), data)).data;
  },
  async getReminders(taskId) {
    return (await apiClient.get(API_ROUTES.TASK_REMINDERS(taskId))).data;
  },
  async updateReminder(id, data) {
    return (await apiClient.patch(API_ROUTES.REMINDER(id), data)).data;
  },
  async deleteReminder(id) {
    return (await apiClient.delete(API_ROUTES.REMINDER(id))).data;
  },
};

export const notificationService = {
  async registerDevice(expoPushToken) {
    return (await apiClient.post(API_ROUTES.NOTIFICATIONS.REGISTER, { expoPushToken })).data;
  },
  async removeDevice(id) {
    return (await apiClient.delete(API_ROUTES.NOTIFICATIONS.DEVICE(id))).data;
  },
};
