import { ToolSlice } from './slices/tool-slice';
import { AlertSlice } from './slices/alert-slice';
import { SettingsSlice } from './slices/settings-slice';

export type NailStore = ToolSlice & AlertSlice & SettingsSlice;