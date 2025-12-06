// This file exports TypeScript interfaces and types used across the application for type safety.

export interface User {
    id: string;
    name: string;
    email: string;
    role: string;
}

export interface AuthResponse {
    token: string;
    user: User;
}

export interface ApiResponse<T> {
    data: T;
    message: string;
    success: boolean;
}

export interface DashboardData {
    totalUsers: number;
    activeUsers: number;
    revenue: number;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'pending' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SensorData {
  id: string;
  sensorType: 'light' | 'sound' | 'presence';
  value: number;
  unit: string;
  timestamp: string;
  roomId: string;
}

export interface Alert {
  id: string;
  type: 'warning' | 'danger' | 'info';
  message: string;
  sensorType: string;
  value: number;
  threshold: number;
  timestamp: string;
}

export interface WorkspaceStats {
  totalTasks: number;
  completedTasks: number;
  avgLightLevel: number;
  avgSoundLevel: number;
  presenceDetected: boolean;
}