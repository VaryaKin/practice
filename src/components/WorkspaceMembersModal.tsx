import { useState, useEffect } from 'react';
import { X, UserPlus, Trash2, Search, Loader2 } from 'lucide-react';
import {
  getMembersRequest,
  addMemberRequest,
  removeMemberRequest,
  updateMemberRoleRequest,
} from '../api/members';
import type { WorkspaceMember, WorkspaceRole } from '../api/members';
import { searchUsersRequest, getAvatarUrl } from '../api/users';
import type { UserShort } from '../api/users';

interface Props {
  workspaceId: string;
  onClose: () => void;
}

export default function WorkspaceMembersModal({ workspaceId, onClose }: Props) {
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<UserShort[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [newRole, setNewRole] = useState<WorkspaceRole>('EXECUTOR');
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    fetchMembers();
  }, [workspaceId]);

  const fetchMembers = async () => {
    try {
      setIsLoading(true);
      const data = await getMembersRequest(workspaceId);
      setMembers(data);
    } catch (err) {
      console.error('Ошибка загрузки участников:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }
    try {
      setIsSearching(true);
      const data = await searchUsersRequest(query);
      const filtered = data.filter(
        (u) => !members.some((m) => m.user.id === u.id)
      );
      setSearchResults(filtered);
    } catch (err) {
      console.error('Ошибка поиска:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddMember = async (user: UserShort) => {
    try {
      setIsAdding(true);
      await addMemberRequest(workspaceId, { userId: user.id, role: newRole });
      setSearchQuery('');
      setSearchResults([]);
      fetchMembers();
    } catch (err) {
      alert('Не удалось добавить участника');
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    if (!confirm('Удалить участника из пространства?')) return;
    try {
      await removeMemberRequest(workspaceId, userId);
      setMembers(members.filter((m) => m.user.id !== userId));
    } catch (err) {
      alert('Не удалось удалить участника');
    }
  };

  const handleRoleChange = async (userId: string, role: WorkspaceRole) => {
    try {
      await updateMemberRoleRequest(workspaceId, userId, role);
      setMembers(members.map((m) => (m.user.id === userId ? { ...m, role } : m)));
    } catch (err) {
      alert('Не удалось изменить роль');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl">
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">Участники пространства</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
        </div>

        {/* Поиск и добавление */}
        <div className="p-6 border-b border-gray-100">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Добавить участника
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Введите логин..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none"
              />
              {isSearching && (
                <Loader2
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 animate-spin"
                  size={18}
                />
              )}
            </div>
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as WorkspaceRole)}
              className="px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white"
            >
              <option value="EDITOR">Редактор</option>
              <option value="EXECUTOR">Исполнитель</option>
              <option value="OBSERVER">Наблюдатель</option>
            </select>
          </div>

          {searchResults.length > 0 && (
            <div className="mt-3 space-y-2 max-h-40 overflow-y-auto">
              {searchResults.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center gap-2">
                    {/* Аватарка при поиске */}
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-primary-light flex items-center justify-center">
                      <img
                        src={getAvatarUrl(user.id)}
                        alt={user.login}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          const parent = e.currentTarget.parentElement;
                          if (parent) parent.innerHTML = `<span class="text-primary font-bold text-xs">${user.login.slice(0, 2).toUpperCase()}</span>`;
                        }}
                      />
                    </div>
                    <span className="text-sm font-medium">{user.login}</span>
                  </div>
                  <button
                    onClick={() => handleAddMember(user)}
                    disabled={isAdding}
                    className="text-primary hover:text-primary-hover text-sm font-medium flex items-center gap-1"
                  >
                    <UserPlus size={16} /> Добавить
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Список участников */}
        <div className="flex-1 overflow-y-auto p-6">
          <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">
            Команда ({members.length})
          </h3>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="animate-spin text-primary" size={32} />
            </div>
          ) : members.length === 0 ? (
            <p className="text-center text-gray-400 py-8">Участников пока нет</p>
          ) : (
            <div className="space-y-2">
              {members.map((member) => (
                <div
                  key={member.userId}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    {/* Аватарка в списке */}
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-primary-light flex items-center justify-center">
                      <img
                        src={getAvatarUrl(member.user.id)}
                        alt={member.user.login}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          const parent = e.currentTarget.parentElement;
                          if (parent) parent.innerHTML = `<span class="text-primary font-bold">${member.user.login.slice(0, 2).toUpperCase()}</span>`;
                        }}
                      />
                    </div>
                    <div>
                      <p className="font-medium text-gray-800 text-sm">
                        {member.user.login}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={member.role}
                      onChange={(e) =>
                        handleRoleChange(member.userId, e.target.value as WorkspaceRole)
                      }
                      className="text-sm px-2 py-1 border border-gray-200 rounded-lg focus:ring-1 focus:ring-primary outline-none bg-white"
                    >
                      <option value="ADMIN">Владелец</option>
                      <option value="EDITOR">Редактор</option>
                      <option value="EXECUTOR">Исполнитель</option>
                      <option value="OBSERVER">Наблюдатель</option>
                    </select>
                    <button
                      onClick={() => handleRemoveMember(member.userId)}
                      className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}