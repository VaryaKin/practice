import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Trash2, Monitor, Smartphone } from 'lucide-react';
import { getSessionsRequest, deleteSessionRequest, deleteAccountRequest } from '../api/profile';
import type { Session } from '../api/profile';
import { uploadAvatarRequest, getAvatarUrl } from '../api/users';
import { useAuthStore } from '../store/authStore';

export default function ProfilePage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatarError, setAvatarError] = useState(false);
  const [avatarVersion, setAvatarVersion] = useState(Date.now());

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const sessionsData = await getSessionsRequest().catch(() => []);

        const uniqueSessions = sessionsData.reduce((acc: Session[], current) => {
          const existing = acc.find(
            (s) => s.ip === current.ip && s.userAgent === current.userAgent
          );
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
    fetchData();
  }, []);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await uploadAvatarRequest(file);
      setAvatarError(false);
      setAvatarVersion(Date.now());
    } catch (err) {
      alert('Не удалось загрузить аватарку');
    }
  };

  const handleDeleteSession = async (sessionId: string) => {
    if (!confirm('Завершить эту сессию? Устройство будет разлогинено.')) return;
    try {
      await deleteSessionRequest(sessionId);
      setSessions(sessions.filter((s) => s.id !== sessionId));
    } catch (err) {
      alert('Не удалось завершить сессию');
    }
  };

  const handleDeleteAccount = async () => {
    if (!confirm('Вы уверены? Аккаунт будет удален навсегда, все данные и сессии будут уничтожены.')) return;
    try {
      setIsDeletingAccount(true);
      await deleteAccountRequest();
      await logout();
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

      {/* Карточка пользователя с кликабельной аватаркой */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
        <div className="flex items-center gap-4">
          <div
            className="relative w-20 h-20 rounded-full overflow-hidden bg-primary-light flex items-center justify-center cursor-pointer group"
            onClick={() => fileInputRef.current?.click()}
            title="Изменить аватар"
          >
            {!avatarError ? (
              <img
                src={`${getAvatarUrl(user?.id || '')}?v=${avatarVersion}`}
                alt="Avatar"
                className="w-full h-full object-cover"
                onError={() => setAvatarError(true)}
              />
            ) : (
              <span className="text-primary text-2xl font-bold">
                {user?.login?.slice(0, 2).toUpperCase() || 'U'}
              </span>
            )}

            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <span className="text-white text-xs font-medium">Изменить</span>
            </div>
          </div>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleAvatarUpload}
            accept="image/png,image/jpeg"
            className="hidden"
          />

          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-900">{user?.login || 'Пользователь'}</h2>
            <p className="text-sm text-gray-500">ID: {user?.id || '—'}</p>
            {avatarError && (
              <p
                className="text-xs text-primary mt-1 cursor-pointer hover:underline"
                onClick={() => fileInputRef.current?.click()}
              >
                Нажмите на аватар, чтобы загрузить
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Активные сессии */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
        <h2 className="text-lg font-bold text-gray-800 mb-4">Активные сессии</h2>
        <p className="text-sm text-gray-500 mb-4">
          Список устройств, с которых выполнен вход в ваш аккаунт
        </p>

        {sessions.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">Сессии не найдены</p>
        ) : (
          <div className="space-y-3">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
              >
                <div className="flex items-center gap-3">
                  {session.userAgent?.includes('Mobile') ? (
                    <Smartphone size={20} className="text-gray-400" />
                  ) : (
                    <Monitor size={20} className="text-gray-400" />
                  )}
                  <div>
                    <p className="font-medium text-gray-800 text-sm">
                      {session.userAgent?.includes('Windows')
                        ? 'Windows'
                        : session.userAgent?.includes('Mac')
                        ? 'macOS'
                        : session.userAgent?.includes('Android')
                        ? 'Android'
                        : session.userAgent?.includes('iPhone')
                        ? 'iOS'
                        : 'Устройство'}
                    </p>
                    <p className="text-xs text-gray-400">
                      {session.ip?.replace('::ffff:', '')}{' '}
                      {session.location && `• ${session.location}`}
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

      {/* Удаление аккаунта */}
      <div className="bg-white rounded-2xl shadow-sm border border-red-100 p-6">
        <h2 className="text-lg font-bold text-red-600 mb-4">Удаление аккаунта</h2>
        <p className="text-sm text-gray-500 mb-4">
          Удаление аккаунта приведет к уничтожению всех сессий, пространств и задач.
        </p>
        <button
          onClick={handleDeleteAccount}
          disabled={isDeletingAccount}
          className="bg-red-500 hover:bg-red-600 text-white px-5 py-2.5 rounded-lg font-medium disabled:opacity-50 flex items-center gap-2"
        >
          {isDeletingAccount ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Trash2 size={18} />
          )}
          Удалить аккаунт
        </button>
      </div>
    </div>
  );
}