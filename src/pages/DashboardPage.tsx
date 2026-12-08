import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Loader2, CheckCircle2, Clock, ListTodo } from 'lucide-react';
import { getWorkspacesRequest } from '../api/workspaces';
import { getTasksRequest } from '../api/tasks';
import type { Task } from '../api/tasks';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTasks = async () => {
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
        console.error('Ошибка загрузки:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTasks();
  }, []);

  const stats = {
    todo: tasks.filter(t => t.status === 'TODO').length,
    inProgress: tasks.filter(t => t.status === 'IN_PROGRESS').length,
    done: tasks.filter(t => t.status === 'DONE').length,
    critical: tasks.filter(t => t.priority === 'CRITICAL').length,
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-primary" size={40} />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <LayoutDashboard size={28} className="text-primary" />
        <h1 className="text-3xl font-bold text-gray-900">Дашборд</h1>
      </div>

      {/* Статистика */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 text-amber-500 mb-2">
            <ListTodo size={20} />
            <span className="text-sm font-medium text-gray-500">К выполнению</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.todo}</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 text-blue-500 mb-2">
            <Clock size={20} />
            <span className="text-sm font-medium text-gray-500">В процессе</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.inProgress}</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 text-green-500 mb-2">
            <CheckCircle2 size={20} />
            <span className="text-sm font-medium text-gray-500">Готово</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.done}</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 text-red-500 mb-2">
            <span className="text-sm font-medium text-gray-500">Критических</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.critical}</p>
        </div>
      </div>

      {/* Список последних задач */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-gray-800">Последние задачи</h2>
          <button
            onClick={() => navigate('/tasks')}
            className="text-sm text-primary hover:underline"
          >
            Все задачи →
          </button>
        </div>
        {tasks.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">Задач пока нет</p>
        ) : (
          <div className="space-y-2">
            {tasks.slice(0, 5).map(task => (
              <div
                key={task.id}
                onClick={() => navigate(`/tasks/${task.id}`)}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-gray-400">{task.jiraCode}</span>
                  <span className="text-sm font-medium text-gray-800">{task.title}</span>
                </div>
                <span className="text-xs text-gray-400">{task.assignee?.login || 'Не назначен'}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}