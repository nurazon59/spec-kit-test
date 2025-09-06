import { StateCreator } from 'zustand';
import { StockAlert } from '../../types/models';
import { checkAlerts, getActiveAlerts, acknowledgeAlert } from '../../lib/nail-alerts';

export interface AlertSlice {
  alerts: StockAlert[];
  unreadCount: number;
  isCheckingAlerts: boolean;
  lastChecked: string | null;
  
  addAlert: (alert: StockAlert) => void;
  acknowledgeAlert: (id: string) => Promise<void>;
  clearAlerts: () => void;
  checkForAlerts: () => Promise<void>;
  loadActiveAlerts: () => Promise<void>;
  markAsRead: (id: string) => void;
}

export const createAlertSlice: StateCreator<
  AlertSlice,
  [],
  [],
  AlertSlice
> = (set, get) => ({
  alerts: [],
  unreadCount: 0,
  isCheckingAlerts: false,
  lastChecked: null,

  addAlert: (alert) => {
    set((state) => ({
      alerts: [...state.alerts, alert],
      unreadCount: state.unreadCount + 1,
    }));
  },

  acknowledgeAlert: async (id) => {
    try {
      await acknowledgeAlert(id);
      set((state) => ({
        alerts: state.alerts.map(a => 
          a.id === id 
            ? { ...a, acknowledged: true, acknowledgedAt: new Date().toISOString() }
            : a
        ),
        unreadCount: Math.max(0, state.unreadCount - 1),
      }));
    } catch (error) {
      console.error('アラートの確認に失敗しました:', error);
      throw error;
    }
  },

  clearAlerts: () => {
    set({
      alerts: [],
      unreadCount: 0,
    });
  },

  checkForAlerts: async () => {
    set({ isCheckingAlerts: true });
    try {
      const checkResults = await checkAlerts();
      const existingAlertIds = new Set(get().alerts.map(a => a.id));
      const newAlerts: StockAlert[] = [];
      
      for (const result of checkResults) {
        for (const alert of result.alerts) {
          if (!existingAlertIds.has(alert.id)) {
            newAlerts.push(alert);
          }
        }
      }
      
      set((state) => ({
        alerts: [...state.alerts, ...newAlerts],
        unreadCount: state.unreadCount + newAlerts.filter(a => !a.acknowledged).length,
        isCheckingAlerts: false,
        lastChecked: new Date().toISOString(),
      }));
    } catch (error) {
      console.error('アラートのチェックに失敗しました:', error);
      set({ isCheckingAlerts: false });
    }
  },

  loadActiveAlerts: async () => {
    set({ isCheckingAlerts: true });
    try {
      const activeAlerts = await getActiveAlerts();
      const unacknowledgedCount = activeAlerts.filter(a => !a.acknowledged).length;
      
      set({
        alerts: activeAlerts,
        unreadCount: unacknowledgedCount,
        isCheckingAlerts: false,
        lastChecked: new Date().toISOString(),
      });
    } catch (error) {
      console.error('アクティブアラートの読み込みに失敗しました:', error);
      set({ isCheckingAlerts: false });
    }
  },

  markAsRead: (id) => {
    set((state) => {
      const alert = state.alerts.find(a => a.id === id);
      if (alert && !alert.acknowledged) {
        return {
          unreadCount: Math.max(0, state.unreadCount - 1),
        };
      }
      return state;
    });
  },
});