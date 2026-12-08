export interface NotificationEvent {
  event: string;       // "LOGIN", "WORKSPACE_ADDED", "TASK_ASSIGNED", "COMMENT" и т.д.
  payload: {
    message: string;
    // Возможно, в будущем появятся другие поля, но пока видим только message
  };
}