import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { createToolSlice, ToolSlice } from './slices/tool-slice';
import { createAlertSlice, AlertSlice } from './slices/alert-slice';
import { createSettingsSlice, SettingsSlice } from './slices/settings-slice';

export type NailStore = ToolSlice & AlertSlice & SettingsSlice;

export const useNailStore = create<NailStore>()(
  devtools(
    persist(
      (set, get) => ({
        ...createToolSlice(set, get),
        ...createAlertSlice(set, get),
        ...createSettingsSlice(set, get),
      }),
      {
        name: 'nail-store',
        partialize: (state) => ({
          tools: state.tools,
          settings: state.settings,
        }),
      }
    ),
    {
      name: 'nail-store',
    }
  )
);