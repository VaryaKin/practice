import { apiClient } from './client';

export interface Comment {
  id: string;
  content: string;
  taskId: string;
  authorId: string;
  author: {
    id: string;
    login: string;
  };
  parentId?: string | null;
  createdAt: string;
  replies?: Comment[];
}

// Получить комментарии деревом
export const getCommentsTreeRequest = async (taskId: string) => {
  const { data } = await apiClient.get<Comment[]>(`/tasks/${taskId}/comments/tree`);
  return data;
};

// Получить комментарии плоским списком
export const getCommentsFlatRequest = async (taskId: string) => {
  const { data } = await apiClient.get<Comment[]>(`/tasks/${taskId}/comments/flat`);
  return data;
};

// Создать комментарий
export const createCommentRequest = async (
  taskId: string,
  payload: { content: string; parentId?: string }
) => {
  const { data } = await apiClient.post<Comment>(`/tasks/${taskId}/comments`, payload);
  return data;
};

// Удалить комментарий
export const deleteCommentRequest = async (commentId: string) => {
  await apiClient.delete(`/comments/${commentId}`);
};

// Редактировать комментарий
export const updateCommentRequest = async (commentId: string, content: string) => {
  const { data } = await apiClient.patch<Comment>(`/comments/${commentId}`, { content });
  return data;
};

