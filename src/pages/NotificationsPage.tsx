import { useState, useEffect } from 'react';
import { Bell, Shield, Users, CheckSquare, MessageSquare, Check } from 'lucide-react';
import { parseLoginMessage } from '../utils/parseUserAgent';
import { useNotificationsStore } from '../store/notificationsStore';
import { useNavigate } from 'react-router-dom';

const EVENT_ICONS: Record<string, { icon: any; color: string }> = {
  LOGIN: { icon: Shield, color: 'bg-red-100 text-red-600' },
  WORKSPACE_ADDED: { icon: Users, color: 'bg-blue-100 text-blue-600' },
  TASK_ASSIGNED: { icon: CheckSquare, color: 'bg-amber-100 text-amber-600' },
  COMMENT: { icon: MessageSquare, color: 'bg-green-100 text-green-600' },
};

export default function NotificationsPage() {
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const navigate = useNavigate();

  const notifications = useNotificationsStore((state) => state.notifications);
  const unreadCount = useNotificationsStore((state) => state.unreadCount);
  const resetUnread = useNotificationsStore((state) => state.resetUnread);
  const markRead = useNotificationsStore((state) => state.markRead);
  const clearAll = useNotificationsStore((state) => state.clearAll);

  useEffect(() => {
    resetUnread();
  }, [resetUnread]);

  const filtered = filter === 'unread'
    ? notifications.filter(n => !n.isRead)
    : notifications;

  const handleClearAll = () => {
    if (!confirm('Очистить все уведомления?')) return;
    clearAll();
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <Bell size={28} /> Уведомления
          {unreadCount > 0 && (
            <span className="text-sm bg-primary text-white px-2 py-0.5 rounded-full">
              {unreadCount}
            </span>
          )}
        </h1>
        {notifications.length > 0 && (
          <button
            onClick={handleClearAll}
            className="text-sm text-gray-400 hover:text-red-500"
          >
            Очистить все
          </button>
        )}
      </div>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'all' ? 'bg-primary text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          Все ({notifications.length})
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'unread' ? 'bg-primary text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          Непрочитанные ({unreadCount})
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
          <Bell className="mx-auto text-gray-300 mb-4" size={48} />
          <p className="text-gray-500 text-lg">Уведомлений пока нет</p>
          <p className="text-gray-400 text-sm mt-2">
            Здесь будут появляться события в реальном времени
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(n => {
            const typeInfo = EVENT_ICONS[n.event] || EVENT_ICONS.COMMENT;
            const Icon = typeInfo.icon;

            let displayText = n.message;
            if (n.event === 'LOGIN') {
              const { device, location } = parseLoginMessage(n.message);
              displayText = `Вход в систему · ${device}${location ? ` · ${location}` : ''}`;
            }

            return (
              <div
                key={n.id}
                onClick={() => n.link && navigate(n.link)}
                className={`bg-white p-4 rounded-xl shadow-sm border transition-all flex items-start gap-4 ${
                  n.isRead ? 'border-gray-100 opacity-70' : 'border-primary/20'
                } ${n.link ? 'cursor-pointer hover:shadow-md' : ''}`}
              >
                <div className={`p-2 rounded-lg ${typeInfo.color}`}>
                  <Icon size={20} />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-gray-800">{displayText}</p>
                    <span className="text-xs text-gray-400 whitespace-nowrap">
                      {new Date(n.createdAt).toLocaleString('ru-RU', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  {!n.isRead && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation(); // Чтобы клик по кнопке не открывал задачу
                        markRead(n.id);
                      }}
                      className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1 mt-2"
                    >
                      <Check size={12} /> Пометить прочитанным
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}