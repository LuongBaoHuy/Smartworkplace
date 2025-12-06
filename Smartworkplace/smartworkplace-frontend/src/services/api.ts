import axios from 'axios';
import { Task, SensorData, Alert, WorkspaceStats } from '@/types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Tasks API
export const taskApi = {
  getAll: () => api.get<Task[]>('/tasks'),
  getById: (id: string) => api.get<Task>(`/tasks/${id}`),
  create: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => 
    api.post<Task>('/tasks', task),
  update: (id: string, task: Partial<Task>) => 
    api.put<Task>(`/tasks/${id}`, task),
  delete: (id: string) => api.delete(`/tasks/${id}`),
};

// Sensor API
export const sensorApi = {
  getLatest: () => api.get<SensorData[]>('/sensors/latest'),
  getHistory: (sensorType: string, hours: number = 24) => 
    api.get<SensorData[]>(`/sensors/history/${sensorType}?hours=${hours}`),
};

// Alert API
export const alertApi = {
  getRecent: (limit: number = 10) => 
    api.get<Alert[]>(`/alerts/recent?limit=${limit}`),
  markAsRead: (id: string) => api.put(`/alerts/${id}/read`),
};

// Stats API
export const statsApi = {
  getWorkspaceStats: () => api.get<WorkspaceStats>('/stats/workspace'),
};

export default api;
