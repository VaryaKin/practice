import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import AuthPage from './pages/AuthPage';
import MainLayout from './layouts/MainLayout';
import WorkspacesPage from './pages/WorkspacesPage';
import { useAuthStore } from './store/authStore';
import WorkspaceBoardPage from './pages/WorkspaceBoardPage';
import TaskDetailPage from './pages/TaskDetailPage';
import ProfilePage from './pages/ProfilePage';
import NotificationsPage from './pages/NotificationsPage';
import TasksPage from './pages/TasksPage';
import TeamPage from './pages/TeamPage';
import DashboardPage from './pages/DashboardPage';


function App() {
  const checkAuth = useAuthStore((state) => state.checkAuth);
  const isLoading = useAuthStore((state) => state.isLoading);

  // Проверяем сессию при загрузке приложения
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center text-xl">Загрузка...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/auth" replace />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route element={<MainLayout />}>
        <Route path="/tasks" element={<TasksPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/tasks/:taskId" element={<TaskDetailPage />} />
        <Route path="/team" element={<TeamPage />} />
        <Route path="/workspaces/:id" element={<WorkspaceBoardPage />} />
          <Route path="/workspaces" element={<WorkspacesPage />} />
          <Route path="/dashboard" element={<div className="p-10 text-2xl">Дашборд (в разработке)</div>} />
        </Route>

        <Route path="*" element={<div className="p-10 text-center text-xl">Страница в разработке...</div>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;