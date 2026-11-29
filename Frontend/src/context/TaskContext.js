import React, { createContext, useContext, useState, useCallback } from 'react';
import { taskService, categoryService } from '../services';

const TaskContext = createContext(null);

export function TaskProvider({ children }) {
  const [tasks,      setTasks]      = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState(null);

  const fetchTasks = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const res = await taskService.getTasks(params);
      setTasks(res.data.tasks);
      return res;
    } catch (e) {
      setError(e.message);
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await categoryService.getCategories();
      setCategories(res.data.categories);
      return res;
    } catch (e) {
      setError(e.message);
    }
  }, []);

  const createTask = useCallback(async (data) => {
    const res = await taskService.createTask(data);
    await fetchTasks();
    return res;
  }, [fetchTasks]);

  const updateTask = useCallback(async (id, data) => {
    const res = await taskService.updateTask(id, data);
    await fetchTasks();
    return res;
  }, [fetchTasks]);

  const deleteTask = useCallback(async (id) => {
    await taskService.deleteTask(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleStatus = useCallback(async (id, currentStatus) => {
    const newStatus = currentStatus === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    await taskService.updateStatus(id, newStatus);
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, status: newStatus, completedAt: newStatus === 'COMPLETED' ? new Date().toISOString() : null } : t
      )
    );
  }, []);

  return (
    <TaskContext.Provider value={{
      tasks, categories, loading, error,
      fetchTasks, fetchCategories,
      createTask, updateTask, deleteTask, toggleStatus,
      setCategories,
    }}>
      {children}
    </TaskContext.Provider>
  );
}

export const useTask = () => {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTask must be used within TaskProvider');
  return ctx;
};
