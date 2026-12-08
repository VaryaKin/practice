import axios from 'axios';

export const apiClient = axios.create({
  baseURL: '/api', 
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn('Сессия истекла или пользователь не авторизован');
    }
    // Для отладки: показываем точный путь, который не сработал
    if (error.response?.status === 404) {
      console.error(`❌ Путь не найден: ${error.config?.method?.toUpperCase()} ${error.config?.url}`);
      console.error('Проверьте Swagger: http://136.234.178.191/api/docs');
    }
    return Promise.reject(error);
  }
);