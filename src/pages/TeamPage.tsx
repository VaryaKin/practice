import { useState, useEffect } from 'react';
import { Users, Loader2, Search } from 'lucide-react';
import { getWorkspacesRequest } from '../api/workspaces';
import { getMembersRequest } from '../api/members';
import { searchUsersRequest } from '../api/users';
import type { Workspace } from '../api/workspaces';
import type { WorkspaceMember, WorkspaceRole } from '../api/members';
import type { UserShort } from '../api/users';

interface UserWithRoles {
  user: UserShort;
  memberships: {
    workspace: Workspace;
    role: WorkspaceRole;
  }[];
}

export default function TeamPage() {
  const [users, setUsers] = useState<UserWithRoles[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchAllUsers = async () => {
      try {
        setIsLoading(true);
        // Загружаем все пространства
        const workspaces = await getWorkspacesRequest();
        
        // Собираем всех участников по всем пространствам
        const usersMap = new Map<string, UserWithRoles>();
        
        for (const ws of workspaces) {
          const members = await getMembersRequest(ws.id);
          for (const m of members) {
            if (!usersMap.has(m.user.id)) {
              usersMap.set(m.user.id, {
                user: m.user,
                memberships: [],
              });
            }
            usersMap.get(m.user.id)!.memberships.push({
              workspace: ws,
              role: m.role,
            });
          }
        }
        
        setUsers(Array.from(usersMap.values()));
      } catch (err) {
        console.error('Ошибка загрузки:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAllUsers();
  }, []);

  const filtered = users.filter(u =>
    u.user.login.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-primary" size={40} />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <Users size={28} className="text-primary" />
        <h1 className="text-3xl font-bold text-gray-900">Команда</h1>
        <span className="text-sm bg-gray-100 text-gray-600 px-3 py-1 rounded-full">
          {users.length}
        </span>
      </div>

      <p className="text-gray-500 mb-6">
        Все пользователи системы и их роли в пространствах.
      </p>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Поиск по логину..."
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
          <Users className="mx-auto text-gray-300 mb-4" size={48} />
          <p className="text-gray-500 text-lg">Пользователи не найдены</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(u => (
            <div key={u.user.id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-primary-light flex items-center justify-center text-primary font-bold">
                  {u.user.login.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-gray-800">{u.user.login}</p>
                  <p className="text-xs text-gray-400">{u.user.id.slice(0, 8)}...</p>
                </div>
              </div>
              
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-400 uppercase">Роли в пространствах</p>
                {u.memberships.length === 0 ? (
                  <p className="text-sm text-gray-400">Не состоит ни в одном пространстве</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {u.memberships.map(m => (
                      <div key={m.workspace.id} className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg text-sm">
                        <span className="text-gray-600">{m.workspace.name}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          m.role === 'ADMIN' ? 'bg-primary/10 text-primary' :
                          m.role === 'EDITOR' ? 'bg-blue-100 text-blue-700' :
                          m.role === 'EXECUTOR' ? 'bg-amber-100 text-amber-700' :
                          'bg-gray-200 text-gray-600'
                        }`}>
                          {m.role}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}