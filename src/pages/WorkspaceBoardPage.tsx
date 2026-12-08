import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, ArrowLeft, Loader2, GripVertical, Users } from 'lucide-react';
import { getTasksRequest, createTaskRequest, updateTaskRequest } from '../api/tasks';
import type { Task, TaskStatus } from '../api/tasks';
import WorkspaceMembersModal from '../components/WorkspaceMembersModal';
import { getMembersRequest } from '../api/members';
import type { WorkspaceMember } from '../api/members';
import { useAuthStore } from '../store/authStore';

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  useDroppable,
  pointerWithin,
  rectIntersection,
  getFirstCollision,
} from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent, DragOverEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const COLUMNS: { id: TaskStatus; title: string; color: string }[] = [
  { id: 'TODO', title: 'К выполнению', color: 'bg-amber-50 border-amber-200' },
  { id: 'IN_PROGRESS', title: 'В процессе', color: 'bg-blue-50 border-blue-200' },
  { id: 'DONE', title: 'Готово', color: 'bg-green-50 border-green-200' },
];

const PRIORITY_LABELS: Record<string, { label: string; color: string }> = {
  LOW: { label: 'Низкий', color: 'bg-gray-100 text-gray-600' },
  MEDIUM: { label: 'Средний', color: 'bg-yellow-100 text-yellow-700' },
  HIGH: { label: 'Высокий', color: 'bg-red-100 text-red-700' },
  CRITICAL: { label: 'Критический', color: 'bg-red-200 text-red-800' },
};

const PRIORITY_WEIGHT: Record<string, number> = {
  CRITICAL: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

const sortByPriority = (tasks: Task[]) => {
  return [...tasks].sort((a, b) => {
    const weightA = PRIORITY_WEIGHT[a.priority] || 0;
    const weightB = PRIORITY_WEIGHT[b.priority] || 0;
    return weightB - weightA;
  });
};

const customCollisionDetection = (args: any) => {
  const pointerIntersections = pointerWithin(args);
  const intersections = pointerIntersections.length > 0 ? pointerIntersections : rectIntersection(args);
  let overId = getFirstCollision(intersections, 'id');
  
  if (overId != null) {
    const isColumn = COLUMNS.some(c => c.id === overId);
    if (isColumn) {
      return [{ id: overId }];
    }
  }
  return intersections;
};

function SortableTaskCard({ task, workspaceId, canDrag }: { task: Task; workspaceId: string; canDrag: boolean }) {
  const navigate = useNavigate();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col gap-2 hover:shadow-md transition-shadow cursor-pointer"
      onClick={() => navigate(`/tasks/${task.id}`, { state: { task, workspaceId } })}
    >
      <div className="flex items-start justify-between">
        <span className="text-xs font-mono text-gray-400">{task.jiraCode}</span>
        <span className={`text-xs px-2 py-0.5 rounded-full ${PRIORITY_LABELS[task.priority]?.color}`}>
          {PRIORITY_LABELS[task.priority]?.label}
        </span>
      </div>
      <h3 className="font-semibold text-gray-800 text-sm">{task.title}</h3>
      {task.description && <p className="text-xs text-gray-400 line-clamp-2">{task.description}</p>}
      
      {canDrag && (
        <div 
          {...attributes} 
          {...listeners} 
          onClick={(e) => e.stopPropagation()}
          className="mt-2 pt-2 border-t border-gray-50 flex items-center justify-center text-gray-300 hover:text-primary cursor-grab active:cursor-grabbing"
        >
          <GripVertical size={16} />
        </div>
      )}
    </div>
  );
}

function Column({ col, tasks, children }: { col: typeof COLUMNS[0]; tasks: Task[]; children: React.ReactNode }) {
  const { setNodeRef } = useDroppable({ id: col.id });
  return (
    <div ref={setNodeRef} className={`rounded-2xl border-2 border-dashed p-4 min-h-[400px] ${col.color}`}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold text-gray-700">{col.title}</h2>
        <span className="text-xs bg-white px-2 py-0.5 rounded-full text-gray-500 font-mono">{tasks.length}</span>
      </div>
      {children}
    </div>
  );
}

export default function WorkspaceBoardPage() {
  const { id: workspaceId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const currentUser = useAuthStore((state) => state.user);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [isMembersModalOpen, setIsMembersModalOpen] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPriority, setNewPriority] = useState('MEDIUM');
  const [isCreating, setIsCreating] = useState(false);

  const myMembership = members.find((m) => m.user.id === currentUser?.id);
  const isObserver = myMembership?.role === 'OBSERVER';
  const canCreateTask = myMembership?.role === 'ADMIN' || myMembership?.role === 'EDITOR';

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  );

  useEffect(() => {
    if (workspaceId) {
      fetchTasks();
      getMembersRequest(workspaceId).then(setMembers).catch(console.error);
    }
  }, [workspaceId]);

  const fetchTasks = async () => {
    try {
      setIsLoading(true);
      const data = await getTasksRequest(workspaceId!);
      setTasks(sortByPriority(data));
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTask = async () => {
    if (!newTitle.trim() || !workspaceId) return;
    try {
      setIsCreating(true);
      await createTaskRequest(workspaceId, {
        title: newTitle,
        description: newDesc,
        status: 'TODO',
        priority: newPriority as any,
      });
      setIsModalOpen(false);
      setNewTitle('');
      setNewDesc('');
      fetchTasks();
    } catch (err) {
      alert('Ошибка при создании задачи');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    if (isObserver) return;
    const task = tasks.find(t => t.id === event.active.id);
    if (task) setActiveTask(task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    if (isObserver) return;
    const { active, over } = event;
    if (!over) return;
    const activeId = active.id;
    const overId = over.id;
    if (activeId === overId) return;

    const isActiveTask = tasks.some(t => t.id === activeId);
    if (!isActiveTask) return;

    setTasks((prev) => {
      const isOverColumn = COLUMNS.some(c => c.id === overId);
      if (isOverColumn) {
        const newStatus = overId as TaskStatus;
        return prev.map(t => t.id === activeId ? { ...t, status: newStatus } : t);
      }

      const overTask = prev.find(t => t.id === overId);
      if (overTask) {
        return prev.map(t => t.id === activeId ? { ...t, status: overTask.status } : t);
      }
      return prev;
    });
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    if (isObserver) return;
    const activeTaskObj = activeTask;
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const taskId = active.id as string;
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    if (activeTaskObj && activeTaskObj.status !== task.status) {
      try {
        await updateTaskRequest(taskId, { status: task.status });
      } catch (err) {
        alert('Не удалось сохранить статус');
        fetchTasks();
      }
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
    <div className="max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/workspaces')} className="p-2 hover:bg-gray-100 rounded-lg">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Доска задач</h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsMembersModalOpen(true)}
            className="bg-white border border-gray-200 text-gray-700 px-4 py-2.5 rounded-lg flex items-center gap-2 font-semibold hover:bg-gray-50"
          >
            <Users size={18} /> Участники
          </button>
          {canCreateTask && (
            <button onClick={() => setIsModalOpen(true)} className="bg-primary hover:bg-primary-hover text-white px-5 py-2.5 rounded-lg flex items-center gap-2 font-semibold">
              <Plus size={20} /> Создать задачу
            </button>
          )}
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={customCollisionDetection}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {COLUMNS.map(col => {
            const colTasks = sortByPriority(tasks.filter(t => t.status === col.id));
            return (
              <Column key={col.id} col={col} tasks={colTasks}>
                <SortableContext items={colTasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
                  <div className="space-y-3 min-h-[200px]">
                    {colTasks.map(task => (
                      <SortableTaskCard
                        key={task.id}
                        task={task}
                        workspaceId={workspaceId!}
                        canDrag={!isObserver}
                      />
                    ))}
                    {colTasks.length === 0 && (
                      <p className="text-sm text-gray-400 text-center py-8">Перетащите сюда задачу</p>
                    )}
                  </div>
                </SortableContext>
              </Column>
            );
          })}
        </div>

        <DragOverlay>
          {activeTask ? (
            <div className="bg-white p-4 rounded-xl shadow-xl border-2 border-primary w-72 rotate-2">
              <span className="text-xs font-mono text-gray-400">{activeTask.jiraCode}</span>
              <h3 className="font-semibold text-sm mt-1">{activeTask.title}</h3>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold mb-4">Создать задачу</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Название</label>
                <input type="text" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none" placeholder="Что нужно сделать?" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Описание</label>
                <textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none h-24 resize-none" placeholder="Детали..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Приоритет</label>
                <select value={newPriority} onChange={(e) => setNewPriority(e.target.value)} className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none bg-white">
                  <option value="LOW">Низкий</option>
                  <option value="MEDIUM">Средний</option>
                  <option value="HIGH">Высокий</option>
                  <option value="CRITICAL">Критический</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-gray-500">Отмена</button>
              <button onClick={handleCreateTask} disabled={isCreating || !newTitle.trim()} className="bg-primary text-white px-5 py-2.5 rounded-lg font-medium hover:bg-primary-hover disabled:opacity-50">
                {isCreating ? 'Создание...' : 'Создать'}
              </button>
            </div>
          </div>
        </div>
      )}

      {isMembersModalOpen && (
        <WorkspaceMembersModal
          workspaceId={workspaceId!}
          onClose={() => setIsMembersModalOpen(false)}
        />
      )}
    </div>
  );
}