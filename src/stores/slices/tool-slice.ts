import { StateCreator } from 'zustand';
import { NailTool } from '../../types/models';
import { searchTools, filterByCategory, filterByColor } from '../../lib/nail-search';
import { saveTool, listTools, deleteTool } from '../../lib/nail-storage';

export interface ToolSlice {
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
  
  addTool: (tool: Omit<NailTool, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateTool: (id: string, updates: Partial<NailTool>) => Promise<void>;
  deleteTool: (id: string) => Promise<void>;
  searchTools: (query: string) => Promise<void>;
  filterByCategory: (categoryIds: string[]) => Promise<void>;
  filterByColor: (colors: string[]) => Promise<void>;
  selectTool: (tool: NailTool | null) => void;
  setFilters: (filters: Partial<ToolSlice['filters']>) => void;
  loadTools: () => Promise<void>;
  recordUsage: (toolId: string, quantity: number, purpose?: string) => Promise<void>;
}

export const createToolSlice: StateCreator<
  ToolSlice,
  [],
  [],
  ToolSlice
> = (set, get) => ({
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

  addTool: async (toolData) => {
    set({ isLoading: true, error: null });
    try {
      const now = new Date().toISOString();
      const newTool: NailTool = {
        ...toolData,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      };
      
      await saveTool(newTool);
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
      const existingTool = get().tools.find(t => t.id === id);
      if (!existingTool) {
        throw new Error('道具が見つかりません');
      }

      const updatedTool: NailTool = {
        ...existingTool,
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      await saveTool(updatedTool);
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
      await deleteTool(id);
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
      const results = await searchTools({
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
        error: error instanceof Error ? error.message : 'フィルタリングに失敗しました',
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
        error: error instanceof Error ? error.message : 'フィルタリングに失敗しました',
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
      const result = await listTools();
      set({
        tools: result,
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
    set({ isLoading: true, error: null });
    try {
      const tool = get().tools.find(t => t.id === toolId);
      if (!tool) {
        throw new Error('道具が見つかりません');
      }

      const usageEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        quantity,
        purpose,
      };

      const updatedTool: NailTool = {
        ...tool,
        stock: {
          ...tool.stock,
          quantity: tool.stock.quantity - quantity,
          lastUsed: new Date().toISOString(),
        },
        usageHistory: [...(tool.usageHistory || []), usageEntry],
        updatedAt: new Date().toISOString(),
      };

      await saveTool(updatedTool);
      set((state) => ({
        tools: state.tools.map(t => t.id === toolId ? updatedTool : t),
        selectedTool: state.selectedTool?.id === toolId ? updatedTool : state.selectedTool,
        isLoading: false,
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : '使用記録の保存に失敗しました',
        isLoading: false,
      });
    }
  },
});