import { LayoutDashboard, CheckSquare, FolderKanban, Users, Bell, User } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useNotificationsStore } from '../store/notificationsStore';
import { useAuthStore } from '../store/authStore';
import { getAvatarUrl } from '../api/users';

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const unreadCount = useNotificationsStore((state) => state.unreadCount);
  const user = useAuthStore((state) => state.user); // <-- ДОБАВЛЕНО

  const menuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Доска', path: '/dashboard' },
    { id: 'tasks', icon: CheckSquare, label: 'Задачи', path: '/tasks' },
    { id: 'workspaces', icon: FolderKanban, label: 'Пространства', path: '/workspaces' },
    { id: 'team', icon: Users, label: 'Команда', path: '/team' },
    { id: 'notifications', icon: Bell, label: 'Уведомления', path: '/notifications' },
    { id: 'profile', icon: User, label: 'Профиль', path: '/profile' },
  ];

  return (
    <aside className="w-64 bg-sidebar text-white flex flex-col h-screen fixed left-0 top-0 z-20">
      <div className="p-6 text-center border-b border-white/10">
        <h2 className="text-xl font-bold tracking-wider">TASK TRACKER</h2>
      </div>

      <nav className="flex-1 py-6 space-y-2 px-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          const showBadge = item.id === 'notifications' && unreadCount > 0;

          return (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors relative ${
                isActive ? 'bg-white/20 font-semibold' : 'hover:bg-white/10 text-white/80'
              }`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
              {showBadge && (
                <span className="ml-auto bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full min-w-[20px] text-center">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 flex justify-center">
        <div className="w-10 h-10 rounded-full overflow-hidden bg-white/20 border-2 border-white/50 flex items-center justify-center">
          <img
            src={getAvatarUrl(user?.id || '')}
            alt={user?.login}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              const parent = e.currentTarget.parentElement;
              if (parent) parent.innerHTML = `<span class="text-white text-sm font-bold">${user?.login?.slice(0, 2).toUpperCase() || 'U'}</span>`;
            }}
          />
        </div>
      </div>
    </aside>
  );
}