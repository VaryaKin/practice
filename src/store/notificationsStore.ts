import { create } from 'zustand';

export interface DisplayNotification {
  id: string;
  event: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  link?: string;
}

interface NotificationsState {
  unreadCount: number;
  notifications: DisplayNotification[];
  addNotification: (notif: DisplayNotification) => void;
  markRead: (id: string) => void;
  clearAll: () => void;
}

const STORAGE_KEY = 'notifications_history';

const loadFromStorage = (): DisplayNotification[] => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
};

const countUnread = (notifications: DisplayNotification[]) =>
  notifications.filter((n) => !n.isRead).length;

export const useNotificationsStore = create<NotificationsState>((set) => ({
  notifications: loadFromStorage(),
  unreadCount: countUnread(loadFromStorage()),

  addNotification: (notif) =>
    set((state) => {
      const updated = [notif, ...state.notifications].slice(0, 50);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return { notifications: updated, unreadCount: countUnread(updated) };
    }),

  markRead: (id) =>
    set((state) => {
      const updated = state.notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return { notifications: updated, unreadCount: countUnread(updated) };
    }),

  clearAll: () => {
    localStorage.removeItem(STORAGE_KEY);
    set({ notifications: [], unreadCount: 0 });
  },
}));