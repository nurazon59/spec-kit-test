import React from 'react';
import { useNailStore } from '@/stores/nail-store';
import { ViewType, SortField, SortOrder } from '@/types/models';

export function SettingsPanel() {
  const { settings, updateSettings, updateAlertSettings, updateDisplaySettings, resetSettings } = useNailStore();

  const handleAlertSettingChange = (key: string, value: string | number | boolean) => {
    updateAlertSettings({ [key]: value });
  };

  const handleDisplaySettingChange = (key: string, value: string | number | boolean | null) => {
    updateDisplaySettings({ [key]: value });
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">設定</h2>

        {/* 表示設定 */}
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">表示設定</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  表示形式
                </label>
                <select
                  value={settings.viewType}
                  onChange={(e) => updateSettings({ viewType: e.target.value as ViewType })}
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-pink-500 focus:ring-pink-500"
                >
                  <option value={ViewType.GRID}>グリッド表示</option>
                  <option value={ViewType.LIST}>リスト表示</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  並び順
                </label>
                <select
                  value={settings.sortField}
                  onChange={(e) => updateSettings({ sortField: e.target.value as SortField })}
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-pink-500 focus:ring-pink-500"
                >
                  <option value={SortField.NAME}>名前</option>
                  <option value={SortField.BRAND}>ブランド</option>
                  <option value={SortField.CATEGORY}>カテゴリー</option>
                  <option value={SortField.UPDATED}>更新日</option>
                  <option value={SortField.EXPIRATION}>有効期限</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  並び方向
                </label>
                <select
                  value={settings.sortOrder}
                  onChange={(e) => updateSettings({ sortOrder: e.target.value as SortOrder })}
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-pink-500 focus:ring-pink-500"
                >
                  <option value={SortOrder.ASC}>昇順</option>
                  <option value={SortOrder.DESC}>降順</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  1ページあたりの表示件数
                </label>
                <input
                  type="number"
                  min="10"
                  max="100"
                  value={settings.displaySettings.itemsPerPage}
                  onChange={(e) => handleDisplaySettingChange('itemsPerPage', Number(e.target.value))}
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-pink-500 focus:ring-pink-500"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={settings.displaySettings.showArchived}
                  onChange={(e) => handleDisplaySettingChange('showArchived', e.target.checked)}
                  className="rounded border-gray-300 text-pink-600 focus:ring-pink-500"
                />
                <span className="text-sm text-gray-700">アーカイブ済みアイテムを表示</span>
              </label>
            </div>
          </div>

          {/* アラート設定 */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">アラート設定</h3>
            
            <div className="space-y-4">
              <div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={settings.alertSettings.enableNotifications}
                    onChange={(e) => handleAlertSettingChange('enableNotifications', e.target.checked)}
                    className="rounded border-gray-300 text-pink-600 focus:ring-pink-500"
                  />
                  <span className="text-sm text-gray-700">通知を有効にする</span>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    在庫アラートのしきい値
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      max="10"
                      value={settings.alertSettings.lowStockThreshold}
                      onChange={(e) => handleAlertSettingChange('lowStockThreshold', Number(e.target.value))}
                      className="w-24 rounded-md border-gray-300 shadow-sm focus:border-pink-500 focus:ring-pink-500"
                    />
                    <span className="text-sm text-gray-500">個以下で警告</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    有効期限アラート
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="1"
                      max="30"
                      value={settings.alertSettings.expirationWarningDays}
                      onChange={(e) => handleAlertSettingChange('expirationWarningDays', Number(e.target.value))}
                      className="w-24 rounded-md border-gray-300 shadow-sm focus:border-pink-500 focus:ring-pink-500"
                    />
                    <span className="text-sm text-gray-500">日前に警告</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    通知時刻
                  </label>
                  <input
                    type="time"
                    value={settings.alertSettings.notificationTime}
                    onChange={(e) => handleAlertSettingChange('notificationTime', e.target.value)}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-pink-500 focus:ring-pink-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-200 flex justify-end gap-4">
          <button
            onClick={resetSettings}
            className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            初期設定に戻す
          </button>
          <button
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-pink-600 hover:bg-pink-700"
          >
            保存
          </button>
        </div>
      </div>
    </div>
  );
}