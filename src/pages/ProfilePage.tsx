import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, LogOut, Trash2, Monitor, Smartphone, MapPin } from 'lucide-react';
import { getProfileRequest, getSessionsRequest, deleteSessionRequest, deleteAccountRequest } from '../api/profile';
import type { Session, UserProfile } from '../api/profile';
import { useAuthStore } from '../store/authStore';

export default function ProfilePage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const { user } = useAuthStore();

  useEffect(() => {
    fetchData();
  }, []);

const fetchData = async () => {
  try {
    setIsLoading(true);
    const [profileData, sessionsData] = await Promise.all([
      getProfileRequest().catch(() => null),
      getSessionsRequest().catch(() => []),
    ]);
    setProfile(profileData);

    // ГРУППИРОВКА СЕССИЙ: оставляем только уникальные по IP + устройству
    const uniqueSessions = sessionsData.reduce((acc: Session[], current) => {
      const existing = acc.find(s => s.ip === current.ip && s.device === current.device);
      if (!existing) {
        acc.push(current);
      }
      return acc;
    }, []);

    setSessions(uniqueSessions);
  } catch (err) {
    console.error(err);
  } finally {
    setIsLoading(false);
  }
};

  const handleDeleteSession = async (sessionId: string) => {
    if (!confirm('Завершить эту сессию? Устройство будет разлогинено.')) return;
    try {
      await deleteSessionRequest(sessionId);
      setSessions(sessions.filter(s => s.id !== sessionId));
    } catch (err) {
      alert('Не удалось завершить сессию');
    }
  };

  const handleDeleteAccount = async () => {
    if (!confirm('Вы уверены? Аккаунт будет удален навсегда, все данные и сессии будут уничтожены.')) return;
    try {
      setIsDeletingAccount(true);
      await deleteAccountRequest();
      alert('Аккаунт удален');
      navigate('/auth');
    } catch (err) {
      alert('Не удалось удалить аккаунт');
    } finally {
      setIsDeletingAccount(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-primary" size={40} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Профиль</h1>

      {/* Карточка пользователя */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary-light flex items-center justify-center text-primary text-2xl font-bold">
            {profile?.login?.slice(0, 2).toUpperCase() || 'U'}
          </div>
          <div>
<h2 className="text-xl font-bold text-gray-900">{user?.login || 'Пользователь'}</h2>
<p className="text-sm text-gray-500">ID: {user?.id || '—'}</p>
          </div>
        </div>
      </div>

      {/* Активные сессии */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
        <h2 className="text-lg font-bold text-gray-800 mb-4">Активные сессии</h2>
        <p className="text-sm text-gray-500 mb-4">Список устройств, с которых выполнен вход в ваш аккаунт</p>

        {sessions.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">Сессии не найдены</p>
        ) : (
          <div className="space-y-3">
            {sessions.map(session => (
              <div 
                key={session.id} 
                className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
              >
                <div className="flex items-center gap-3">
                  {session.device?.includes('Mobile') ? (
                    <Smartphone size={20} className="text-gray-400" />
                  ) : (
                    <Monitor size={20} className="text-gray-400" />
                  )}
                  <div>
                    <p className="font-medium text-gray-800 text-sm">{session.device || 'Устройство'}</p>
                    <p className="text-xs text-gray-400">
                      {session.ip} {session.city && `• ${session.city}`}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteSession(session.id)}
                  className="text-sm text-red-500 hover:text-red-700 font-medium px-3 py-1 rounded hover:bg-red-50"
                >
                  Завершить
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Опасная зона */}
      <div className="bg-white rounded-2xl shadow-sm border border-red-100 p-6">
        <h2 className="text-lg font-bold text-red-600 mb-4">Удаление аккаунта</h2>
        <p className="text-sm text-gray-500 mb-4">Удаление аккаунта приведет к уничтожению всех сессий, пространств и задач.</p>
        <button
          onClick={handleDeleteAccount}
          disabled={isDeletingAccount}
          className="bg-red-500 hover:bg-red-600 text-white px-5 py-2.5 rounded-lg font-medium disabled:opacity-50 flex items-center gap-2"
        >
          {isDeletingAccount ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
          Удалить аккаунт
        </button>
      </div>
    </div>
  );
}