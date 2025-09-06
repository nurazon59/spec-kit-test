import React from 'react';
import { useNailStore } from '@/stores/nail-store';
import { StockAlert } from '@/types/models';

export function AlertNotification() {
  const alerts = useNailStore((state) => state.alerts);
  const acknowledgeAlert = useNailStore((state) => state.acknowledgeAlert);
  const [visibleAlerts, setVisibleAlerts] = React.useState<StockAlert[]>([]);

  React.useEffect(() => {
    const unacknowledged = alerts.filter(a => !a.acknowledged);
    setVisibleAlerts(unacknowledged.slice(0, 3));
  }, [alerts]);

  const handleDismiss = async (alertId: string) => {
    await acknowledgeAlert(alertId);
    setVisibleAlerts(prev => prev.filter(a => a.id !== alertId));
  };

  if (visibleAlerts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-sm">
      {visibleAlerts.map(alert => (
        <div
          key={alert.id}
          className={`p-4 rounded-lg shadow-lg flex items-start gap-3 ${
            alert.type === 'EXPIRED' 
              ? 'bg-red-50 border border-red-200'
              : alert.type === 'EXPIRING_SOON'
              ? 'bg-yellow-50 border border-yellow-200'
              : 'bg-orange-50 border border-orange-200'
          }`}
        >
          <div className="flex-shrink-0">
            {alert.type === 'EXPIRED' ? (
              <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            )}
          </div>

          <div className="flex-1">
            <p className={`text-sm font-medium ${
              alert.type === 'EXPIRED' 
                ? 'text-red-800'
                : alert.type === 'EXPIRING_SOON'
                ? 'text-yellow-800'
                : 'text-orange-800'
            }`}>
              {alert.message}
            </p>
            <p className="mt-1 text-xs text-gray-500">
              {new Date(alert.createdAt).toLocaleDateString()}
            </p>
          </div>

          <button
            onClick={() => handleDismiss(alert.id)}
            className="flex-shrink-0 ml-2"
          >
            <svg className="w-4 h-4 text-gray-400 hover:text-gray-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}