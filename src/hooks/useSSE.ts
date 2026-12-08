import { useEffect, useRef, useEffectEvent } from 'react';

export function useSSE(
  url: string,
  onMessage: (data: any) => void,
  enabled: boolean = true
) {
  const eventSourceRef = useRef<EventSource | null>(null);
  const onMessageEvent = useEffectEvent((data: any) => {
    onMessage(data);
  });

  useEffect(() => {
    if (!enabled) return;

    const eventSource = new EventSource(url, { withCredentials: true });
    eventSourceRef.current = eventSource;

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        onMessageEvent(data);
      } catch (err) {
        console.error('Ошибка парсинга SSE:', err);
      }
    };

    eventSource.onerror = (err) => {
      console.error('SSE ошибка:', err);
    };

    return () => {
      eventSource.close();
    };
  }, [url, enabled]);

  return eventSourceRef;
}