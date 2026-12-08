import { apiClient } from './client';

export interface Workspace {
  id: string;
  name: string;
  description?: string;
  code: string;
  isPrivate: boolean;
  createdAt: string;
  _count?: {
    tasks: number;
    members: number;
  };
}

// Получить список моих пространств
export const getWorkspacesRequest = async () => {
  const { data } = await apiClient.get<Workspace[]>('/workspaces');
  return data;
};

// Создать новое пространство
export const createWorkspaceRequest = async (payload: { name: string; code: string; isPrivate: boolean }) => {
  const { data } = await apiClient.post<Workspace>('/workspaces', payload);
  return data;
};

export const deleteWorkspaceRequest = async (workspaceId: string) => {
  await apiClient.delete(`/workspaces/${workspaceId}`);
};