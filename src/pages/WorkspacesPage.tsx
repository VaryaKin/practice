import { Plus, Folder, Users, Calendar, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getWorkspacesRequest, createWorkspaceRequest } from "../api/workspaces";
import type { Workspace } from "../api/workspaces";
import { generateWorkspaceCode } from '../utils/transliterate';
import { deleteWorkspaceRequest } from '../api/workspaces';
import { Trash2 } from 'lucide-react';

export default function WorkspacesPage() {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Состояния для формы создания
  const [newName, setNewName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  // Загружаем список при открытии страницы
  useEffect(() => {
    fetchWorkspaces();
  }, []);

  const fetchWorkspaces = async () => {
    try {
      setIsLoading(true);
      const data = await getWorkspacesRequest();
          const sorted = [...data].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
      setWorkspaces(sorted);
    } catch (err: any) {
      console.error('Ошибка загрузки пространств:', err);
      // Если бэкенд вернул 404, покажем это
      if (err.response?.status === 404) {
        setError('Эндпоинт для получения пространств не найден (проверьте Swagger)');
      } else {
        setError('Не удалось загрузить пространства. Возможно, вы не авторизованы.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteWorkspace = async (e: React.MouseEvent, wsId: string, wsName: string) => {
  e.stopPropagation(); // чтобы не открывалась доска
  if (!confirm(`Удалить пространство "${wsName}"? Все задачи и комментарии будут удалены.`)) return;
  
  try {
    await deleteWorkspaceRequest(wsId);
    setWorkspaces(workspaces.filter((w) => w.id !== wsId));
  } catch (err) {
    alert('Не удалось удалить пространство. Возможно, у вас нет прав (только ADMIN может удалять).');
  }
};

const handleCreate = async () => {
  if (!newName.trim()) return;
  try {
    setIsCreating(true);
    
    const generatedCode = generateWorkspaceCode(newName);

    await createWorkspaceRequest({ 
      name: newName, 
      code: generatedCode, 
      isPrivate: false
    });
    
    setIsModalOpen(false);
    setNewName('');
    fetchWorkspaces();
  } catch (err) {
    alert('Ошибка при создании пространства');
  } finally {
    setIsCreating(false);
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
    <div className="max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Мои пространства</h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-primary hover:bg-primary-hover text-white px-5 py-2.5 rounded-lg flex items-center gap-2 font-semibold transition-colors"
        >
          <Plus size={20} /> Создать пространство
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl">
          {error}
        </div>
      )}

      {workspaces.length === 0 && !error ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
          <Folder className="mx-auto text-gray-300 mb-4" size={48} />
          <p className="text-gray-500 text-lg">У вас пока нет пространств</p>
          <p className="text-gray-400 text-sm mt-2">Создайте первое пространство, чтобы начать работу</p>
        </div>
      ) : (
<div className="space-y-4">
  {workspaces.map((ws) => (
    <div
      key={ws.id}
      onClick={() => navigate(`/workspaces/${ws.id}`)}
      className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer flex items-start gap-4"
    >
      <div className="p-3 bg-primary-light rounded-lg">
        <Folder className="text-primary" size={24} />
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="text-lg font-bold text-gray-900">{ws.name}</h3>
          <span className="text-xs font-mono bg-gray-100 px-2 py-0.5 rounded text-gray-500">
            {ws.code}
          </span>
        </div>
        <div className="flex gap-4 text-xs text-gray-400">
          <span className="flex items-center gap-1">
            <Users size={14} /> {ws._count?.members || 0} участников
          </span>
          <span className="flex items-center gap-1">
            <Calendar size={14} /> Создано{' '}
            {new Date(ws.createdAt).toLocaleDateString('ru-RU')}
          </span>
        </div>
      </div>

      {/* Кнопка удаления */}
      <button
        onClick={(e) => handleDeleteWorkspace(e, ws.id, ws.name)}
        className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
        title="Удалить пространство"
      >
        <Trash2 size={18} />
      </button>
    </div>
  ))}
</div>
      )}

      {/* Модалка создания */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Создать Пространство</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Название</label>
                <input 
                  type="text" 
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Например, Web Development" 
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none" 
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-gray-500 font-medium hover:bg-gray-50 rounded-lg">Отмена</button>
              <button 
                onClick={handleCreate}
                disabled={isCreating || !newName.trim()}
                className="bg-primary text-white px-5 py-2.5 rounded-lg font-medium hover:bg-primary-hover disabled:opacity-50 flex items-center gap-2"
              >
                {isCreating ? <Loader2 className="animate-spin" size={18} /> : null}
                Создать
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}