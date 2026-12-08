// Простой парсер User-Agent (без внешних библиотек)
export function parseUserAgent(ua: string): string {
  if (!ua) return 'Неизвестное устройство';

  // Браузер
  let browser = 'Браузер';
  if (ua.includes('Edg/')) browser = 'Edge';
  else if (ua.includes('OPR/') || ua.includes('Opera')) browser = 'Opera';
  else if (ua.includes('Chrome/') && !ua.includes('Edg/')) browser = 'Chrome';
  else if (ua.includes('Firefox/')) browser = 'Firefox';
  else if (ua.includes('Safari/') && !ua.includes('Chrome/')) browser = 'Safari';

  // ОС
  let os = 'Устройство';
  if (ua.includes('Windows')) os = 'Windows';
  else if (ua.includes('Mac OS')) os = 'macOS';
  else if (ua.includes('Android')) os = 'Android';
  else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';
  else if (ua.includes('Linux')) os = 'Linux';

  return `${browser} на ${os}`;
}

// Извлекаем IP и локацию из текста сообщения (если они есть)
export function parseLoginMessage(message: string) {
  const ipMatch = message.match(/IP:\s*([^,]+)/);
  const locationMatch = message.match(/Локация:\s*([^,]+)/);
  const uaMatch = message.match(/Устройство:\s*([^,]+)/);

  const ip = ipMatch ? ipMatch[1].trim() : null;
  const location = locationMatch ? locationMatch[1].trim() : null;
  const userAgent = uaMatch ? uaMatch[1].trim() : '';

  return {
    device: parseUserAgent(userAgent),
    ip: ip ? ip.replace('::ffff:', '') : null,
    location,
  };
}