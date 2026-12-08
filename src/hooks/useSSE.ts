import { useEffect, useRef } from 'react';

export function useSSE(
  url: string,
  onMessage: (data: any) => void,
  enabled: boolean = true
) {
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (!enabled) return;

    // SSE с credentials (куки)
    // Важно: EventSource не поддерживает withCredentials в конструкторе напрямую,
    // но мы можем использовать прокси Vite, который уже настроен.
    const eventSource = new EventSource(url, { withCredentials: true });
    eventSourceRef.current = eventSource;

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        onMessage(data);
      } catch (err) {
        console.error('Ошибка парсинга SSE:', err);
      }
    };

    eventSource.onerror = (err) => {
      console.error('SSE ошибка:', err);
      // Можно добавить реконнект
    };

    return () => {
      eventSource.close();
    };
  }, [url, enabled]);

  return eventSourceRef;
}