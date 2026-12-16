import { create } from 'zustand';

type ReminderState = {
  // sessionId -> notification id, so a second tap can cancel the right reminder
  reminders: Record<number, string>;
  addReminder: (sessionId: number, notificationId: string) => void;
  removeReminder: (sessionId: number) => void;
};

// Not persisted: the reminders are only a few seconds long.
export const useReminderStore = create<ReminderState>()((set) => ({
  reminders: {},
  addReminder: (sessionId, notificationId) =>
    set((state) => ({ reminders: { ...state.reminders, [sessionId]: notificationId } })),
  removeReminder: (sessionId) =>
    set((state) => {
      const next = { ...state.reminders };
      delete next[sessionId];
      return { reminders: next };
    }),
}));
