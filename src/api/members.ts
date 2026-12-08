import { apiClient } from './client';

export type WorkspaceRole = 'ADMIN' | 'EDITOR' | 'EXECUTOR' | 'OBSERVER';

export interface WorkspaceMember {
  userId: string;
  workspaceId: string;
  role: WorkspaceRole;
  user: {
    id: string;
    login: string;
    avatarUrl?: string;
  };
}

// Получить список участников пространства
export const getMembersRequest = async (workspaceId: string) => {
  const { data } = await apiClient.get<WorkspaceMember[]>(`/workspaces/${workspaceId}/members`);
  return data;
};

// Добавить участника (по userId)
export const addMemberRequest = async (
  workspaceId: string,
  payload: { userId: string; role: WorkspaceRole }
) => {
  const { data } = await apiClient.post<WorkspaceMember>(`/workspaces/${workspaceId}/members`, payload);
  return data;
};

// Удалить участника
export const removeMemberRequest = async (workspaceId: string, userId: string) => {
  await apiClient.delete(`/workspaces/${workspaceId}/members/${userId}`);
};

// Изменить роль участника
export const updateMemberRoleRequest = async (
  workspaceId: string,
  userId: string,
  role: WorkspaceRole
) => {
  const { data } = await apiClient.patch<WorkspaceMember>(
    `/workspaces/${workspaceId}/members/${userId}`,
    { role }
  );
  return data;
};