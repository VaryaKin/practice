import { apiClient } from './client';

export interface UserShort {
  id: string;
  login: string;
  avatarUrl?: string;
}

// Поиск пользователей по логину
// В Swagger: GET /users (Получить список пользователей по логину)
// Параметр может называться ?login=... или ?search=...
export const searchUsersRequest = async (query: string) => {
  const { data } = await apiClient.get<UserShort[]>('/users', {
    params: { login: query }, // если не сработает — попробуем ?search=query
  });
  return data;
};

// Загрузить аватарку (PUT /users/me/avatar)
export const uploadAvatarRequest = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file); // поле может называться иначе, уточним при тесте
  const { data } = await apiClient.put('/users/me/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

// URL для отображения аватарки
// В ТЗ: http://IP/users/ID/avatar
export const getAvatarUrl = (userId: string) => {
  return `http://136.234.178.191/users/${userId}/avatar`;
};