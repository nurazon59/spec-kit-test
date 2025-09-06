import { StateCreator } from 'zustand';
import { UserSettings, ViewType, SortField, SortOrder } from '../../types/models';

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

export interface SettingsSlice {
  settings: UserSettings;
  updateSettings: (updates: Partial<UserSettings>) => void;
  resetSettings: () => void;
  updateAlertSettings: (updates: Partial<UserSettings['alertSettings']>) => void;
  updateDisplaySettings: (updates: Partial<UserSettings['displaySettings']>) => void;
}

export const createSettingsSlice: StateCreator<
  SettingsSlice,
  [],
  [],
  SettingsSlice
> = (set) => ({
  settings: defaultSettings,

  updateSettings: (updates) => {
    set((state) => ({
      settings: {
        ...state.settings,
        ...updates,
      },
    }));
  },

  resetSettings: () => {
    set({
      settings: defaultSettings,
    });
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
});