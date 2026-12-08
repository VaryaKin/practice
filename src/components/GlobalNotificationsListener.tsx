import { useSSE } from '../hooks/useSSE';
import { useNotificationsStore } from '../store/notificationsStore';

export default function GlobalNotificationsListener() {
  const addNotification = useNotificationsStore((state) => state.addNotification);

  useSSE('/api/notifications/user', (data: any) => {
    if (!data?.event || !data?.payload) return;

    // Если в payload есть taskId, формируем ссылку
    const taskId = data.payload.taskId || data.payload.task?.id;
    const link = taskId ? `/tasks/${taskId}` : undefined;

    addNotification({
      id: `${Date.now()}-${Math.random()}`,
      event: data.event,
      message: data.payload.message || 'Новое событие',
      createdAt: new Date().toISOString(),
      isRead: false,
      isRead: data.event === 'LOGIN',
      link, // <-- Передаем ссылку
    });
  });

  return null;
}