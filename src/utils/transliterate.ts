export function generateWorkspaceCode(name: string): string {
  // Таблица транслитерации (русские -> латинские)
  const map: Record<string, string> = {
    'А': 'A', 'Б': 'B', 'В': 'V', 'Г': 'G', 'Д': 'D', 'Е': 'E', 'Ё': 'E',
    'Ж': 'ZH', 'З': 'Z', 'И': 'I', 'Й': 'Y', 'К': 'K', 'Л': 'L', 'М': 'M',
    'Н': 'N', 'О': 'O', 'П': 'P', 'Р': 'R', 'С': 'S', 'Т': 'T', 'У': 'U',
    'Ф': 'F', 'Х': 'KH', 'Ц': 'TS', 'Ч': 'CH', 'Ш': 'SH', 'Щ': 'SHCH',
    'Ъ': '', 'Ы': 'Y', 'Ь': '', 'Э': 'E', 'Ю': 'YU', 'Я': 'YA'
  };

  // Переводим в верхний регистр и транслитерируем
  const transliterated = name
    .toUpperCase()
    .split('')
    .map(char => map[char] || char) // Если символ не русский, оставляем как есть
    .join('');

  // Оставляем только латинские буквы и цифры
  const latinOnly = transliterated.replace(/[^A-Z0-9]/g, '');

  // Берём первые 3 символа
  const code = latinOnly.slice(0, 3);

  // Если код пустой (например, название из одних символов), используем WRK
  return code || 'WRK';
}