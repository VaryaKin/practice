import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Loader2, Send, MessageSquare } from 'lucide-react';
import { updateTaskRequest, getTasksRequest } from '../api/tasks';
import type { Task, TaskStatus } from '../api/tasks';
import { getAvatarUrl } from '../api/users';
import { useSSE } from '../hooks/useSSE';
import { deleteTaskRequest } from '../api/tasks';
import { Trash2 } from 'lucide-react';
import {
  getCommentsTreeRequest,
  createCommentRequest,
  deleteCommentRequest,
  updateCommentRequest,
} from '../api/comments';
import type { Comment } from '../api/comments';
import { getMembersRequest } from '../api/members';
import type { WorkspaceMember } from '../api/members';
import { getWorkspacesRequest } from '../api/workspaces';
import { useAuthStore } from '../store/authStore';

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

const sortComments = (comments: Comment[]): Comment[] => {
  return [...comments]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map((c) => ({
      ...c,
      replies: c.replies ? sortComments(c.replies) : undefined,
    }));
};

const handleDeleteTask = async () => {
  if (!task) return;
  if (!confirm(`Удалить задачу "${task.title}"? Это действие необратимо.`)) return;

  try {
    await deleteTaskRequest(task.id);
    navigate(-1); // возвращаемся на доску
  } catch (err) {
    alert('Не удалось удалить задачу. Возможно, у вас нет прав.');
  }
};

function CommentNode({
  comment,
  onReply,
  onDelete,
  onEdit,
  currentUserId,
  canModerate,
}: {
  comment: Comment;
  onReply: (parentId: string, text: string) => Promise<void>;
  onDelete: (commentId: string) => Promise<void>;
  onEdit: (commentId: string, content: string) => Promise<void>;
  currentUserId: string | null;
  canModerate: boolean;
}) {
  const [isReplying, setIsReplying] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(comment.content);

  const isAuthor = comment.author?.id === currentUserId;
  const canDelete = isAuthor || canModerate;
  const canEdit = isAuthor;

  const handleSubmitReply = async () => {
    if (!replyText.trim()) return;
    await onReply(comment.id, replyText);
    setReplyText('');
    setIsReplying(false);
  };

  const handleSubmitEdit = async () => {
    if (!editText.trim()) return;
    await onEdit(comment.id, editText);
    setIsEditing(false);
  };

  const handleDelete = async () => {
    if (!confirm('Удалить комментарий? Вложенные ответы тоже удалятся.')) return;
    await onDelete(comment.id);
  };

  return (
    <div className="mt-4">
      <div className="flex gap-3">
        <div className="w-8 h-8 rounded-full overflow-hidden bg-primary-light flex items-center justify-center">
          <img
            src={getAvatarUrl(comment.author?.id || '')}
            alt={comment.author?.login}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              const fallback = e.currentTarget.parentElement;
              if (fallback) {
                fallback.innerHTML = `<span class="text-primary font-bold text-xs">${comment.author?.login?.slice(0, 2).toUpperCase() || 'U'}</span>`;
              }
            }}
          />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-gray-800">
              {comment.author?.login || 'Пользователь'}
            </span>
            <span className="text-xs text-gray-400">
              {new Date(comment.createdAt).toLocaleString('ru-RU')}
            </span>
          </div>

          {isEditing ? (
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="flex-1 text-sm p-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-primary outline-none"
                onKeyDown={(e) => e.key === 'Enter' && handleSubmitEdit()}
              />
              <button
                onClick={handleSubmitEdit}
                className="p-2 bg-primary text-white rounded-lg hover:bg-primary-hover"
              >
                <Send size={16} />
              </button>
              <button
                onClick={() => setIsEditing(false)}
                className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
              >
                ✕
              </button>
            </div>
          ) : (
            <p className="text-sm text-gray-700 mt-1">{comment.content}</p>
          )}

          <div className="flex gap-3 mt-1">
            <button
              onClick={() => setIsReplying(!isReplying)}
              className="text-xs text-primary hover:underline"
            >
              Ответить
            </button>
            {canEdit && !isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="text-xs text-gray-400 hover:text-gray-600"
              >
                Редактировать
              </button>
            )}
            {canDelete && (
              <button
                onClick={handleDelete}
                className="text-xs text-red-400 hover:text-red-600"
              >
                Удалить
              </button>
            )}
          </div>

          {isReplying && (
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Написать ответ..."
                className="flex-1 text-sm p-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-primary outline-none"
                onKeyDown={(e) => e.key === 'Enter' && handleSubmitReply()}
              />
              <button
                onClick={handleSubmitReply}
                className="p-2 bg-primary text-white rounded-lg hover:bg-primary-hover"
              >
                <Send size={16} />
              </button>
            </div>
          )}

          {comment.replies && comment.replies.length > 0 && (
            <div className="ml-4 pl-4 border-l-2 border-gray-100">
              {comment.replies.map((reply) => (
                <CommentNode
                  key={reply.id}
                  comment={reply}
                  onReply={onReply}
                  onDelete={onDelete}
                  onEdit={onEdit}
                  currentUserId={currentUserId}
                  canModerate={canModerate}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TaskDetailPage() {
  const { taskId } = useParams<{ taskId: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const taskFromState = location.state?.task as Task | undefined;
  const workspaceIdFromState = location.state?.workspaceId as string | undefined;

  const currentUser = useAuthStore((state) => state.user);

  const [task, setTask] = useState<Task | null>(taskFromState || null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    if (!taskId) return;

    const fetchData = async () => {
      try {
        let currentTask = taskFromState;
        let currentWorkspaceId = workspaceIdFromState;

        if (!currentTask) {
          const workspaces = await getWorkspacesRequest();
          for (const ws of workspaces) {
            const wsTasks = await getTasksRequest(ws.id);
            const found = wsTasks.find((t) => t.id === taskId);
            if (found) {
              currentTask = found;
              currentWorkspaceId = ws.id;
              setTask(found);
              break;
            }
          }
        }

        if (!currentTask) {
          alert('Задача не найдена.');
          navigate(-1);
          return;
        }

        const commentsData = await getCommentsTreeRequest(taskId).catch(() => []);
        setComments(sortComments(commentsData));

        if (currentWorkspaceId) {
          const membersData = await getMembersRequest(currentWorkspaceId).catch(() => []);
          setMembers(membersData);
        }
      } catch (err) {
        console.error('Ошибка загрузки данных:', err);
        alert('Ошибка загрузки задачи');
        navigate(-1);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [taskId, taskFromState, workspaceIdFromState, navigate]);

  useSSE(
    taskId ? `/api/notifications/task/${taskId}` : '',
    (data: any) => {
      console.log('SSE task event:', data);
      if (!data?.event) return;

      const event = data.event;

      if (event.includes('COMMENT')) {
        getCommentsTreeRequest(taskId!)
          .then((data) => setComments(sortComments(data)))
          .catch(console.error);
      }

      if (event.includes('TASK')) {
        if (data.payload?.task) {
          setTask(data.payload.task);
        }
      }
    },
    !!taskId
  );

  const myMembership = members.find((m) => m.user.id === currentUser?.id);
  const canModerate = myMembership?.role === 'ADMIN' || myMembership?.role === 'EDITOR';
  const isObserver = myMembership?.role === 'OBSERVER';
  const canEditTask = myMembership?.role === 'ADMIN' || myMembership?.role === 'EDITOR';

  const handleStatusChange = async (newStatus: TaskStatus) => {
    if (!task) return;
    try {
      await updateTaskRequest(task.id, { status: newStatus });
      setTask({ ...task, status: newStatus });
    } catch (err) {
      alert('Не удалось обновить статус');
    }
  };

  const handleAssigneeChange = async (assigneeId: string) => {
    if (!task) return;
    try {
      await updateTaskRequest(task.id, { assigneeId: assigneeId || null } as any);
      const newAssignee = members.find((m) => m.user.id === assigneeId)?.user;
      setTask({ ...task, assigneeId: assigneeId || undefined, assignee: newAssignee });
    } catch (err) {
      alert('Не удалось назначить исполнителя');
    }
  };

  const handleAddComment = async (parentId: string | null = null, text?: string) => {
    const commentText = text || newComment;
    if (!commentText.trim() || !taskId) return;

    try {
      setIsSending(true);
      await createCommentRequest(taskId, {
        content: commentText,
        ...(parentId ? { parentId } : {}),
      });
      setNewComment('');
      const commentsData = await getCommentsTreeRequest(taskId);
      setComments(sortComments(commentsData));
    } catch (err) {
      alert('Не удалось отправить комментарий');
    } finally {
      setIsSending(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await deleteCommentRequest(commentId);
      const updated = await getCommentsTreeRequest(taskId!);
      setComments(sortComments(updated));
    } catch (err) {
      alert('Не удалось удалить комментарий');
    }
  };

  const handleEditComment = async (commentId: string, content: string) => {
    try {
      await updateCommentRequest(commentId, content);
      const updated = await getCommentsTreeRequest(taskId!);
      setComments(sortComments(updated));
    } catch (err) {
      alert('Не удалось обновить комментарий');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-primary" size={40} />
      </div>
    );
  }

  if (!task) return null;

  return (
    <div className="max-w-5xl mx-auto">
<div className="flex items-center gap-3 mb-6">
  <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-lg">
    <ArrowLeft size={20} />
  </button>
  <span className="text-sm text-gray-400">{task.jiraCode}</span>
  <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_LABELS[task.status]?.color}`}>
    {STATUS_LABELS[task.status]?.label}
  </span>

  {/* Кнопка удаления — только для ADMIN/EDITOR */}
{canEditTask && (
  <button
    onClick={handleDeleteTask}
    className="ml-auto flex items-center gap-1.5 px-3 py-2 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-lg transition-colors text-sm font-medium"
    title="Удалить задачу"
  >
    <Trash2 size={16} />
    Удалить
  </button>
)}
</div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">{task.title}</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 pb-8 border-b border-gray-100">
          {/* Статус */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase mb-2">Статус</label>
            {!isObserver ? (
              <select
                value={task.status}
                onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
                className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white text-sm"
              >
                <option value="TODO">К выполнению</option>
                <option value="IN_PROGRESS">В процессе</option>
                <option value="DONE">Готово</option>
              </select>
            ) : (
              <div className={`inline-block px-3 py-2 rounded-lg text-sm font-medium ${STATUS_LABELS[task.status]?.color}`}>
                {STATUS_LABELS[task.status]?.label}
              </div>
            )}
          </div>

          {/* Приоритет */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase mb-2">Приоритет</label>
            <div className={`inline-block px-3 py-2 rounded-lg text-sm font-medium ${PRIORITY_LABELS[task.priority]?.color}`}>
              {PRIORITY_LABELS[task.priority]?.label}
            </div>
          </div>

          {/* Исполнитель */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase mb-2">Исполнитель</label>
            {canEditTask ? (
              <select
                value={task.assigneeId || ''}
                onChange={(e) => handleAssigneeChange(e.target.value)}
                className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white text-sm"
              >
                <option value="">Не назначен</option>
                {members.map((m) => (
                  <option key={m.user.id} value={m.user.id}>
                    {m.user.login}
                  </option>
                ))}
              </select>
            ) : (
              <p className="text-sm text-gray-600 py-2">
                {task.assignee?.login || 'Не назначен'}
              </p>
            )}
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-lg font-bold text-gray-800 mb-3">Описание</h2>
          <p className="text-gray-600 text-sm whitespace-pre-wrap">
            {task.description || 'Описание отсутствует'}
          </p>
        </div>

        <div className="border-t border-gray-100 pt-8">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <MessageSquare size={20} /> Обсуждение
            <span className="text-sm font-normal text-gray-400">({comments.length})</span>
          </h2>

          <div className="flex gap-2 mb-6">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Написать комментарий..."
              className="flex-1 p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm"
              onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
            />
            <button
              onClick={() => handleAddComment()}
              disabled={isSending || !newComment.trim()}
              className="px-5 py-3 bg-primary text-white rounded-xl hover:bg-primary-hover disabled:opacity-50 flex items-center gap-2"
            >
              {isSending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            </button>
          </div>

          {comments.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">Комментариев пока нет</p>
          ) : (
            <div className="space-y-2">
              {comments.map((comment) => (
                <CommentNode
                  key={comment.id}
                  comment={comment}
                  onReply={(parentId, text) => handleAddComment(parentId, text)}
                  onDelete={handleDeleteComment}
                  onEdit={handleEditComment}
                  currentUserId={currentUser?.id || null}
                  canModerate={canModerate}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}