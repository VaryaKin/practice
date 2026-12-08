import { apiClient } from './client';

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  jiraCode: string;
  assigneeId?: string;
  assignee?: {
    id: string;
    login: string;
    avatarUrl?: string;
  };
  createdAt: string;
}

export interface CreateTaskPayload {
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId?: string;
}

// Получить все задачи пространства
export const getTasksRequest = async (workspaceId: string) => {
  const { data } = await apiClient.get<Task[]>(`/workspaces/${workspaceId}/tasks`);
  return data;
};

// Создать задачу
export const createTaskRequest = async (workspaceId: string, payload: CreateTaskPayload) => {
  const { data } = await apiClient.post<Task>(`/workspaces/${workspaceId}/tasks`, payload);
  return data;
};

// Обновить задачу (например, статус при перетаскивании)
export const updateTaskRequest = async (taskId: string, payload: Partial<Task>) => {
  const { data } = await apiClient.patch<Task>(`/tasks/${taskId}`, payload);
  return data;
};

// Получить одну задачу по ID
export const getTaskByIdRequest = async (taskId: string) => {
  const { data } = await apiClient.get<Task>(`/tasks/${taskId}`);
  return data;
};

// Обновить задачу (полностью)
export const updateTaskFullRequest = async (taskId: string, payload: Partial<Task>) => {
  const { data } = await apiClient.patch<Task>(`/tasks/${taskId}`, payload);
  return data;
};

export const deleteTaskRequest = async (taskId: string) => {
  await apiClient.delete(`/tasks/${taskId}`);
};


export const assignTaskRequest = async (taskId: string, assigneeId: string | null) => {
  const { data } = await apiClient.patch<Task>(`/tasks/${taskId}`, { assigneeId });
  return data;
};