import React from 'react';
import { useNailStore } from '@/stores/nail-store';
import { getRelativeTime } from '@/utils/date-formatter';

export function AlertList() {
  const { alerts, acknowledgeAlert, clearAlerts } = useNailStore();
  const [filter, setFilter] = React.useState<'all' | 'active' | 'acknowledged'>('active');

  const filteredAlerts = React.useMemo(() => {
    switch (filter) {
      case 'active':
        return alerts.filter(a => !a.acknowledged);
      case 'acknowledged':
        return alerts.filter(a => a.acknowledged);
      default:
        return alerts;
    }
  }, [alerts, filter]);

  const handleAcknowledge = async (alertId: string) => {
    await acknowledgeAlert(alertId);
  };

  const handleSnooze = (alertId: string) => {
    // スヌーズ機能は後で実装
    console.log('Snooze alert:', alertId);
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'EXPIRED':
        return '🚨';
      case 'EXPIRING_SOON':
        return '⚠️';
      case 'LOW_STOCK':
        return '📦';
      default:
        return '📢';
    }
  };

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'EXPIRED':
        return 'text-red-600 bg-red-50';
      case 'EXPIRING_SOON':
        return 'text-yellow-600 bg-yellow-50';
      case 'LOW_STOCK':
        return 'text-orange-600 bg-orange-50';
      default:
        return 'text-blue-600 bg-blue-50';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">アラート</h2>
          {alerts.length > 0 && (
            <button
              onClick={clearAlerts}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              すべてクリア
            </button>
          )}
        </div>

        <div className="mt-3 flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1 text-sm rounded-full ${
              filter === 'all' 
                ? 'bg-pink-100 text-pink-700' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            すべて ({alerts.length})
          </button>
          <button
            onClick={() => setFilter('active')}
            className={`px-3 py-1 text-sm rounded-full ${
              filter === 'active' 
                ? 'bg-pink-100 text-pink-700' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            未確認 ({alerts.filter(a => !a.acknowledged).length})
          </button>
          <button
            onClick={() => setFilter('acknowledged')}
            className={`px-3 py-1 text-sm rounded-full ${
              filter === 'acknowledged' 
                ? 'bg-pink-100 text-pink-700' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            確認済み ({alerts.filter(a => a.acknowledged).length})
          </button>
        </div>
      </div>

      <div className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
        {filteredAlerts.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <p>アラートはありません</p>
          </div>
        ) : (
          filteredAlerts.map(alert => (
            <div key={alert.id} className="p-4 hover:bg-gray-50">
              <div className="flex items-start gap-3">
                <span className={`text-2xl p-2 rounded-lg ${getAlertColor(alert.type)}`}>
                  {getAlertIcon(alert.type)}
                </span>
                
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">
                    {alert.message}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {getRelativeTime(alert.createdAt)}
                  </p>
                </div>

                {!alert.acknowledged && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAcknowledge(alert.id)}
                      className="text-xs text-pink-600 hover:text-pink-800"
                    >
                      確認
                    </button>
                    <button
                      onClick={() => handleSnooze(alert.id)}
                      className="text-xs text-gray-600 hover:text-gray-800"
                    >
                      後で
                    </button>
                  </div>
                )}
                
                {alert.acknowledged && (
                  <span className="text-xs text-gray-400">
                    確認済み
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}