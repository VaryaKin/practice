import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckSquare, Loader2, Search } from 'lucide-react';
import { getWorkspacesRequest } from '../api/workspaces';
import { getTasksRequest } from '../api/tasks';
import type { Task } from '../api/tasks';

const PRIORITY_LABELS: Record<string, { label: string; color: string }> = {
  LOW: { label: 'Низкий', color: 'bg-gray-100 text-gray-600' },
  MEDIUM: { label: 'Средний', color: 'bg-yellow-100 text-yellow-700' },
  HIGH: { label: 'Высокий', color: 'bg-red-100 text-red-700' },
  CRITICAL: { label: 'Критический', color: 'bg-red-200 text-red-800' },
};

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  TODO: { label: 'К выполнению', color: 'bg-amber-100 text-amber-700' },
  IN_PROGRESS: { label: 'В процессе', color: 'bg-blue-100 text-blue-700' },
  DONE: { label: 'Готово', color: 'bg-green-100 text-green-700' },
};

export default function TasksPage() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterPriority, setFilterPriority] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchAllTasks = async () => {
      try {
        setIsLoading(true);
        const workspaces = await getWorkspacesRequest();
        const allTasks: Task[] = [];
        for (const ws of workspaces) {
          const wsTasks = await getTasksRequest(ws.id);
          allTasks.push(...wsTasks);
        }
        setTasks(allTasks);
      } catch (err) {
        console.error('Ошибка загрузки задач:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAllTasks();
  }, []);

  const filtered = tasks.filter(t => {
    if (filterStatus !== 'ALL' && t.status !== filterStatus) return false;
    if (filterPriority !== 'ALL' && t.priority !== filterPriority) return false;
    if (searchQuery && !t.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-primary" size={40} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <CheckSquare size={28} className="text-primary" />
        <h1 className="text-3xl font-bold text-gray-900">Все задачи</h1>
        <span className="text-sm bg-gray-100 text-gray-600 px-3 py-1 rounded-full">
          {tasks.length}
        </span>
      </div>

      {/* Фильтры */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Поиск по названию..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2.5 border border-gray-200 rounded-lg bg-white text-sm focus:ring-2 focus:ring-primary outline-none"
        >
          <option value="ALL">Все статусы</option>
          <option value="TODO">К выполнению</option>
          <option value="IN_PROGRESS">В процессе</option>
          <option value="DONE">Готово</option>
        </select>
        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
          className="px-3 py-2.5 border border-gray-200 rounded-lg bg-white text-sm focus:ring-2 focus:ring-primary outline-none"
        >
          <option value="ALL">Все приоритеты</option>
          <option value="LOW">Низкий</option>
          <option value="MEDIUM">Средний</option>
          <option value="HIGH">Высокий</option>
          <option value="CRITICAL">Критический</option>
        </select>
      </div>

      {/* Таблица */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
          <CheckSquare className="mx-auto text-gray-300 mb-4" size={48} />
          <p className="text-gray-500 text-lg">Задач не найдено</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-4 py-3 font-semibold text-gray-500">Название</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-500">Статус</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-500">Приоритет</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-500">Исполнитель</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(task => (
                <tr
                  key={task.id}
                  onClick={() => navigate(`/tasks/${task.id}`)}
                  className="border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3 font-medium text-gray-800">{task.title}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_LABELS[task.status]?.color}`}>
                      {STATUS_LABELS[task.status]?.label}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${PRIORITY_LABELS[task.priority]?.color}`}>
                      {PRIORITY_LABELS[task.priority]?.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {task.assignee?.login || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}