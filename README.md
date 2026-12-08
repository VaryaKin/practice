# Task Tracker Frontend

Клиентская часть системы управления задачами, разработанная в рамках учебной практики.

## Стек

- React 18
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Zustand
- Axios (withCredentials: true)
- @dnd-kit (drag-and-drop)
- Server-Sent Events (SSE)

## Запуск

npm install
npm run dev

Приложение доступно по адресу http://localhost:5173.

## Функционал

- Авторизация на основе HttpOnly Cookies (JWT)
- Управление пространствами (публичные и приватные, уникальные коды)
- Ролевая модель (ADMIN, EDITOR, EXECUTOR, OBSERVER)
- Канбан-доска с drag-and-drop и сортировкой по приоритету
- Задачи с Jira-нумерацией (WEB-1, WEB-2)
- Древовидные комментарии с модерацией
- Назначение исполнителя на задачу
- Профиль пользователя (активные сессии, удаление аккаунта)
- Realtime-уведомления через SSE

## Бэкенд

API доступен по адресу: http://136.234.178.191/api/docs