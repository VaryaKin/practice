import { apiClient } from './client';

export interface LoginPayload {
  login: string;
  password: string;
}

export interface RegisterPayload {
  login: string;
  password: string;
}

export interface UserProfile {
  id: string;
  login: string;
  avatarUrl?: string;
  // Добавим остальные поля, когда увидим ответ от сервера
}

// Вход
export const loginRequest = async (payload: LoginPayload) => {
  // ВНИМАНИЕ: Если путь неверный, поменяйте '/auth/login' на нужный из Swagger
  const { data } = await apiClient.post<UserProfile>('/auth/login', payload);
  return data;
};

// Регистрация
export const registerRequest = async (payload: RegisterPayload) => {
  // ВНИМАНИЕ: Если путь неверный, поменяйте '/auth/register' на нужный из Swagger
  const { data } = await apiClient.post<UserProfile>('/auth/register', payload);
  return data;
};

// Проверка текущего пользователя (мы её пока закомментировали в App.tsx)
export const getMeRequest = async () => {
  const { data } = await apiClient.get<UserProfile>('/auth/me');
  return data;
};

// Выход
export const logoutRequest = async () => {
  await apiClient.post('/auth/logout');
};