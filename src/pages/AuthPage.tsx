import { useState } from 'react';
import { User, Lock, Eye, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { loginRequest, registerRequest } from '../api/auth';
// Если картинки нет, этот импорт вызовет ошибку. Если её нет - закомментируйте строку ниже.
import lighthouseBg from '../assets/lighthouse.jpg'; 

export default function AuthPage() {
  const navigate = useNavigate();
  const setUser = useAuthStore((state) => state.setUser);

  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isLogin && password !== confirmPassword) {
      setError('Пароли не совпадают!');
      return;
    }

    setIsLoading(true);

    try {
      if (isLogin) {
        const user = await loginRequest({ login, password });
        setUser(user);
        navigate('/workspaces');
      } else {
        await registerRequest({ login, password });
        alert('Регистрация успешна! Теперь войдите.');
        setIsLogin(true);
        setPassword('');
        setConfirmPassword('');
      }
    } catch (err: any) {
      console.error(err);
      const msg = err.response?.data?.message || err.message || 'Произошла ошибка';
      setError(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // ГЛАВНЫЙ КОНТЕЙНЕР (на весь экран)
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden">
      
      {/* ФОН: Картинка + Градиент для затемнения */}
      <div className="absolute inset-0 z-0">
        {/* Если картинка не загрузится, будет использован этот фиолетовый градиент */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#4C1D95] via-[#7C3AED] to-[#A78BFA]" />
        
        <img 
          src={lighthouseBg} 
          alt="Lighthouse" 
          className="w-full h-full object-cover object-center"
          onError={(e) => { e.currentTarget.style.display = 'none'; }}
        />
        {/* Легкое затемнение поверх картинки для читаемости текста */}
        <div className="absolute inset-0 bg-black/20" />
      </div>

      {/* ЛОГОТИП И ТЕКСТ (Слева вверху) */}
      <div className="absolute top-12 left-12 z-10 hidden lg:block">
        <h1 className="text-7xl font-extrabold text-white tracking-wider drop-shadow-2xl mb-4 font-sans uppercase">
          TASK<br />TRACKER
        </h1>
        <p className="text-white text-lg font-medium tracking-widest drop-shadow-md">
          система для командной<br/>работы над задачами
        </p>
      </div>

      {/* КАРТОЧКА ВХОДА (Справа) */}
      <div className="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-2xl p-10 mx-4 md:mr-20 lg:mr-32 md:ml-auto">
        <h2 className="text-3xl font-bold text-gray-900 mb-8">
          {isLogin ? 'Вход в аккаунт' : 'Регистрация'}
        </h2>

        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Логин */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Логин</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all bg-gray-50"
                placeholder="Логин"
                required
              />
            </div>
          </div>

          {/* Пароль */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Пароль</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full pl-10 pr-10 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all bg-gray-50"
                placeholder="Пароль"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Повтор пароля (для регистрации) */}
          {!isLogin && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Повторите пароль</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="block w-full pl-10 pr-10 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all bg-gray-50"
                  placeholder="Повторите пароль"
                  required
                />
              </div>
            </div>
          )}

          {/* Кнопка Войти */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary hover:bg-primary-hover text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-primary/30 disabled:opacity-50 mt-2"
          >
            {isLoading ? 'Загрузка...' : (isLogin ? 'Войти' : 'Зарегистрироваться')}
          </button>
        </form>

        {/* Разделитель и кнопка переключения (как на макете) */}
        {isLogin && (
          <div className="mt-6">
            <div className="relative flex items-center justify-center mb-6">
              <div className="absolute inset-x-0 h-px bg-gray-200"></div>
              <span className="relative px-4 bg-white text-sm text-gray-400">или</span>
            </div>
            <button
              onClick={() => {
                setIsLogin(false);
                setError(null);
                setLogin('');
                setPassword('');
                setConfirmPassword('');
              }}
              className="w-full bg-white border-2 border-gray-200 hover:border-primary text-gray-700 font-semibold py-3 rounded-xl transition-all"
            >
              Зарегистрироваться
            </button>
          </div>
        )}

        {/* Ссылка "Уже есть аккаунт?" для режима регистрации */}
        {!isLogin && (
          <div className="mt-6 text-center text-sm text-gray-500">
            Уже есть аккаунт?{' '}
            <button
              onClick={() => {
                setIsLogin(true);
                setError(null);
                setLogin('');
                setPassword('');
                setConfirmPassword('');
              }}
              className="font-bold text-primary hover:text-primary-hover"
            >
              Войти
            </button>
          </div>
        )}
      </div>
    </div>
  );
}