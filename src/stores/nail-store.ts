import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { NailTool, StockAlert, UserSettings, ViewType, SortField, SortOrder } from '../types/models';
import * as storage from '../lib/nail-storage';
import * as alerts from '../lib/nail-alerts';
import { searchTools as searchToolsLib, filterByCategory, filterByColor } from '../lib/nail-search';

interface NailStore {
  // Tools
  tools: NailTool[];
  selectedTool: NailTool | null;
  filters: {
    searchText: string;
    categories: string[];
    brands: string[];
    colors: string[];
    tags: string[];
    includeArchived: boolean;
  };
  isLoading: boolean;
  error: string | null;
  
  // Alerts
  alerts: StockAlert[];
  unreadCount: number;
  isCheckingAlerts: boolean;
  lastChecked: string | null;
  
  // Settings
  settings: UserSettings;
  
  // Tool Actions
  addTool: (tool: Omit<NailTool, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateTool: (id: string, updates: Partial<NailTool>) => Promise<void>;
  deleteTool: (id: string) => Promise<void>;
  searchTools: (query?: string) => Promise<void>;
  filterByCategory: (categoryIds: string[]) => Promise<void>;
  filterByColor: (colors: string[]) => Promise<void>;
  selectTool: (tool: NailTool | null) => void;
  setFilters: (filters: Partial<NailStore['filters']>) => void;
  loadTools: () => Promise<void>;
  recordUsage: (toolId: string, quantity: number, purpose?: string) => Promise<void>;
  
  // Alert Actions
  addAlert: (alert: StockAlert) => void;
  acknowledgeAlert: (id: string) => Promise<void>;
  clearAlerts: () => void;
  checkForAlerts: () => Promise<void>;
  loadActiveAlerts: () => Promise<void>;
  markAsRead: (id: string) => void;
  
  // Settings Actions
  updateSettings: (updates: Partial<UserSettings>) => void;
  resetSettings: () => void;
  updateAlertSettings: (updates: Partial<UserSettings['alertSettings']>) => void;
  updateDisplaySettings: (updates: Partial<UserSettings['displaySettings']>) => void;
}

const defaultSettings: UserSettings = {
  viewType: ViewType.GRID,
  sortField: SortField.NAME,
  sortOrder: SortOrder.ASC,
  alertSettings: {
    lowStockThreshold: 3,
    expirationWarningDays: 7,
    enableNotifications: true,
    notificationTime: '09:00',
  },
  displaySettings: {
    showArchived: false,
    itemsPerPage: 20,
    defaultCategory: null,
  },
};

export const useNailStore = create<NailStore>()(
  devtools(
    (set, get) => ({
      // Initial state
      tools: [],
      selectedTool: null,
      filters: {
        searchText: '',
        categories: [],
        brands: [],
        colors: [],
        tags: [],
        includeArchived: false,
      },
      isLoading: false,
      error: null,
      alerts: [],
      unreadCount: 0,
      isCheckingAlerts: false,
      lastChecked: null,
      settings: defaultSettings,
      
      // Tool Actions
      addTool: async (toolData) => {
        set({ isLoading: true, error: null });
        try {
          const now = new Date().toISOString();
          const newTool: NailTool = {
            ...toolData,
            id: crypto.randomUUID(),
            createdAt: now,
            updatedAt: now,
          } as NailTool;
          
          await storage.saveTool(newTool);
          set((state) => ({
            tools: [...state.tools, newTool],
            isLoading: false,
          }));
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : '道具の追加に失敗しました',
            isLoading: false,
          });
        }
      },
      
      updateTool: async (id, updates) => {
        set({ isLoading: true, error: null });
        try {
          const tool = get().tools.find(t => t.id === id);
          if (!tool) throw new Error('道具が見つかりません');
          
          const updatedTool = {
            ...tool,
            ...updates,
            updatedAt: new Date().toISOString(),
          };
          
          await storage.saveTool(updatedTool);
          set((state) => ({
            tools: state.tools.map(t => t.id === id ? updatedTool : t),
            selectedTool: state.selectedTool?.id === id ? updatedTool : state.selectedTool,
            isLoading: false,
          }));
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : '道具の更新に失敗しました',
            isLoading: false,
          });
        }
      },
      
      deleteTool: async (id) => {
        set({ isLoading: true, error: null });
        try {
          await storage.deleteTool(id);
          set((state) => ({
            tools: state.tools.filter(t => t.id !== id),
            selectedTool: state.selectedTool?.id === id ? null : state.selectedTool,
            isLoading: false,
          }));
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : '道具の削除に失敗しました',
            isLoading: false,
          });
        }
      },
      
      searchTools: async (query) => {
        set({ isLoading: true, error: null });
        try {
          const { searchText, ...filterProps } = get().filters;
          const results = await searchToolsLib({
            query: query || searchText,
            filters: filterProps,
          });
          set({
            tools: results.items,
            isLoading: false,
          });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : '検索に失敗しました',
            isLoading: false,
          });
        }
      },
      
      filterByCategory: async (categoryIds) => {
        set({ isLoading: true, error: null });
        try {
          const results = await filterByCategory(categoryIds);
          set({
            tools: results.items,
            filters: { ...get().filters, categories: categoryIds },
            isLoading: false,
          });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'カテゴリーフィルターに失敗しました',
            isLoading: false,
          });
        }
      },
      
      filterByColor: async (colors) => {
        set({ isLoading: true, error: null });
        try {
          const results = await filterByColor(colors);
          set({
            tools: results.items,
            filters: { ...get().filters, colors },
            isLoading: false,
          });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : '色フィルターに失敗しました',
            isLoading: false,
          });
        }
      },
      
      selectTool: (tool) => {
        set({ selectedTool: tool });
      },
      
      setFilters: (filters) => {
        set((state) => ({
          filters: { ...state.filters, ...filters },
        }));
      },
      
      loadTools: async () => {
        set({ isLoading: true, error: null });
        try {
          const tools = await storage.listTools();
          set({
            tools,
            isLoading: false,
          });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : '道具の読み込みに失敗しました',
            isLoading: false,
          });
        }
      },
      
      recordUsage: async (toolId, quantity, purpose) => {
        try {
          const tool = get().tools.find(t => t.id === toolId);
          if (!tool) throw new Error('道具が見つかりません');
          
          const usage = {
            id: crypto.randomUUID(),
            date: new Date().toISOString(),
            quantity,
            purpose,
          };
          
          const updatedTool = {
            ...tool,
            usageHistory: [...tool.usageHistory, usage],
            stock: {
              ...tool.stock,
              quantity: Math.max(0, tool.stock.quantity - quantity),
            },
          };
          
          await storage.saveTool(updatedTool);
          set((state) => ({
            tools: state.tools.map(t => t.id === toolId ? updatedTool : t),
            selectedTool: state.selectedTool?.id === toolId ? updatedTool : state.selectedTool,
          }));
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : '使用記録に失敗しました',
          });
        }
      },
      
      // Alert Actions
      addAlert: (alert) => {
        set((state) => ({
          alerts: [...state.alerts, alert],
          unreadCount: state.unreadCount + 1,
        }));
      },
      
      acknowledgeAlert: async (id) => {
        try {
          await alerts.acknowledgeAlert(id);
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
          const checkResults = await alerts.checkAlerts();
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
          const activeAlerts = await alerts.getActiveAlerts();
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
          if (!alert || alert.acknowledged) return state;
          
          return {
            alerts: state.alerts.map(a => 
              a.id === id ? { ...a, acknowledged: true } : a
            ),
            unreadCount: Math.max(0, state.unreadCount - 1),
          };
        });
      },
      
      // Settings Actions
      updateSettings: (updates) => {
        set((state) => ({
          settings: {
            ...state.settings,
            ...updates,
          },
        }));
      },
      
      resetSettings: () => {
        set({ settings: defaultSettings });
      },
      
      updateAlertSettings: (updates) => {
        set((state) => ({
          settings: {
            ...state.settings,
            alertSettings: {
              ...state.settings.alertSettings,
              ...updates,
            },
          },
        }));
      },
      
      updateDisplaySettings: (updates) => {
        set((state) => ({
          settings: {
            ...state.settings,
            displaySettings: {
              ...state.settings.displaySettings,
              ...updates,
            },
          },
        }));
      },
    }),
    {
      name: 'nail-store',
    }
  )
);