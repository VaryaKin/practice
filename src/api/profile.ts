import { apiClient } from './client';

export interface Session {
  id: string;
  device: string;
  ip: string;
  city?: string;
  createdAt: string;
  isCurrent: boolean; // если бэкенд отдаёт, иначе определяем на фронте
}

export interface UserProfile {
  id: string;
  login: string;
  createdAt?: string;
  avatarUrl?: string;
}

// Получить профиль текущего пользователя
// (в Swagger может быть /users/me или /auth/profile — если 404, поменяем путь)
export const getProfileRequest = async () => {
  const { data } = await apiClient.get<UserProfile>('/users/me');
  return data;
};

// Получить активные сессии
export const getSessionsRequest = async () => {
  const { data } = await apiClient.get<Session[]>('/auth/sessions');
  return data;
};

// Завершить сессию по ID
export const deleteSessionRequest = async (sessionId: string) => {
  await apiClient.delete(`/auth/sessions/${sessionId}`);
};

// Удалить аккаунт (каскадно)
export const deleteAccountRequest = async () => {
  await apiClient.delete('/users/me');
};