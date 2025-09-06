import * as storage from '../nail-storage';
import { 
  StockAlert,
  AlertType,
  NailTool
} from '../../types/models';

export interface AlertRule {
  id: string;
  name: string;
  type: AlertType;
  enabled: boolean;
  threshold?: number;
  daysBeforeExpiration?: number;
}

export interface AlertCheckResult {
  toolId: string;
  toolName: string;
  alerts: StockAlert[];
}

export interface SimpleAlertCheckResult {
  alerts: StockAlert[];
}

export interface AlertStatistics {
  total: number;
  byType: Record<AlertType, number>;
  bySeverity: Record<string, number>;
  unacknowledged: number;
  recent: number;
}

const DEFAULT_RULES: AlertRule[] = [
  {
    id: 'low-stock',
    name: '在庫不足アラート',
    type: AlertType.LOW_STOCK,
    enabled: true,
    threshold: 3
  },
  {
    id: 'expiring-soon',
    name: '期限間近アラート',
    type: AlertType.EXPIRING_SOON,
    enabled: true,
    daysBeforeExpiration: 7
  },
  {
    id: 'expired',
    name: '期限切れアラート',
    type: AlertType.EXPIRED,
    enabled: true
  }
];

// アラートルールのローカルストレージキー
const RULES_STORAGE_KEY = 'nail-alert-rules';

// ルール管理
export function getAlertRules(): AlertRule[] {
  const stored = localStorage.getItem(RULES_STORAGE_KEY);
  return stored ? JSON.parse(stored) : DEFAULT_RULES;
}

export function saveAlertRules(rules: AlertRule[]): void {
  localStorage.setItem(RULES_STORAGE_KEY, JSON.stringify(rules));
}

// 在庫不足チェック
function checkLowStock(tool: NailTool, rule: AlertRule): StockAlert | null {
  if (!rule.enabled) return null;
  
  if (tool.stock.quantity < tool.stock.minimumQuantity) {
    return {
      id: `alert-${tool.id}-${Date.now()}`,
      toolId: tool.id,
      type: AlertType.LOW_STOCK,
      message: `${tool.name}の在庫が不足しています（残り${tool.stock.quantity}${tool.stock.unit}）`,
      severity: 'warning' as const,
      createdAt: new Date().toISOString(),
      acknowledged: false
    };
  }
  
  return null;
}

function checkExpiringSoon(tool: NailTool, rule: AlertRule): StockAlert | null {
  if (!rule.enabled || !tool.expirationDate) return null;
  
  const daysBeforeExpiration = rule.daysBeforeExpiration || 7;
  const now = new Date();
  const warningDate = new Date();
  warningDate.setDate(warningDate.getDate() + daysBeforeExpiration);
  
  const expirationDate = new Date(tool.expirationDate);
  if (expirationDate <= warningDate && expirationDate > now) {
    const daysLeft = Math.ceil((expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return {
      id: `alert-${tool.id}-${Date.now()}`,
      toolId: tool.id,
      type: AlertType.EXPIRING_SOON,
      message: `${tool.name}が${daysLeft}日後に期限切れになります`,
      severity: 'warning' as const,
      createdAt: new Date().toISOString(),
      acknowledged: false
    };
  }
  
  return null;
}

function checkExpired(tool: NailTool, rule: AlertRule): StockAlert | null {
  if (!rule.enabled || !tool.expirationDate) return null;
  
  const now = new Date();
  
  const expirationDate = new Date(tool.expirationDate);
  if (expirationDate <= now) {
    return {
      id: `alert-${tool.id}-${Date.now()}`,
      toolId: tool.id,
      type: AlertType.EXPIRED,
      message: `${tool.name}が期限切れです`,
      severity: 'error' as const,
      createdAt: new Date().toISOString(),
      acknowledged: false
    };
  }
  
  return null;
}

export async function checkAlerts(toolId?: string): Promise<AlertCheckResult[]> {
  let tools: NailTool[] = [];
  if (toolId) {
    const result = await storage.getTool(toolId);
    if (result && result.tool) {
      tools = [result.tool];
    }
  } else {
    tools = await storage.listTools(false);
  }
    
  const results: AlertCheckResult[] = [];
  
  for (const tool of tools) {
    const alerts: StockAlert[] = [];
    const rules = getAlertRules();
    
    for (const rule of rules) {
      let alert: StockAlert | null = null;
      
      switch (rule.type) {
        case AlertType.LOW_STOCK:
          alert = checkLowStock(tool, rule);
          break;
        case AlertType.EXPIRING_SOON:
          alert = checkExpiringSoon(tool, rule);
          break;
        case AlertType.EXPIRED:
          alert = checkExpired(tool, rule);
          break;
      }
      
      if (alert) {
        alerts.push(alert);
      }
    }
    
    if (alerts.length > 0) {
      results.push({
        toolId: tool.id,
        toolName: tool.name,
        alerts
      });
    }
  }
  
  return results;
}

// アクティブなアラートを取得
export async function getActiveAlerts(type?: AlertType): Promise<StockAlert[]> {
  const data = await storage.getStorageData();
  return Object.values(data.alerts)
    .filter(alert => !type || alert.type === type)
    .filter(alert => !alert.acknowledged)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

// アラートを確認済みにする
export async function acknowledgeAlert(alertId: string): Promise<boolean> {
  const data = await storage.getStorageData();
  
  if (!data.alerts[alertId]) {
    return false;
  }
  
  data.alerts[alertId].acknowledgedAt = new Date().toISOString();
  data.alerts[alertId].acknowledged = true;
  await storage.importData(data);
  
  return true;
}

export async function snoozeAlert(alertId: string, hours = 24): Promise<boolean> {
  const data = await storage.getStorageData();
  
  if (!data.alerts[alertId]) {
    return false;
  }
  
  const snoozeUntil = new Date();
  snoozeUntil.setHours(snoozeUntil.getHours() + hours);
  
  data.alerts[alertId].acknowledgedAt = snoozeUntil.toISOString();
  data.alerts[alertId].acknowledged = true;
  await storage.importData(data);
  
  return true;
}

export async function triggerAlerts(): Promise<{ created: number; updated: number }> {
  const checkResults = await checkAlerts();
  const data = await storage.getStorageData();
  
  let created = 0;
  let updated = 0;
  
  for (const result of checkResults) {
    for (const alert of result.alerts) {
      const existingAlert = Object.values(data.alerts).find(
        a => a.toolId === alert.toolId && a.type === alert.type && !a.acknowledged
      );
      
      if (existingAlert) {
        existingAlert.createdAt = new Date().toISOString();
        existingAlert.message = alert.message;
        updated++;
      } else {
        data.alerts[alert.id] = alert;
        created++;
      }
    }
  }
  
  await storage.importData(data);
  
  return { created, updated };
}

// アラート統計
export async function getAlertStatistics(): Promise<AlertStatistics> {
  const alerts = await getActiveAlerts();
  const now = new Date();
  const recentThreshold = new Date(now.getTime() - 24 * 60 * 60 * 1000); // 24時間以内
  
  const stats: AlertStatistics = {
    total: alerts.length,
    byType: {
      [AlertType.LOW_STOCK]: 0,
      [AlertType.EXPIRING_SOON]: 0,
      [AlertType.EXPIRED]: 0
    },
    bySeverity: {
      info: 0,
      warning: 0,
      error: 0
    },
    unacknowledged: 0,
    recent: 0
  };
  
  for (const alert of alerts) {
    stats.byType[alert.type]++;
    stats.bySeverity[alert.severity]++;
    
    if (!alert.acknowledged) {
      stats.unacknowledged++;
    }
    
    if (new Date(alert.createdAt) >= recentThreshold) {
      stats.recent++;
    }
  }
  
  return stats;
}

// バッチアラート確認
export async function acknowledgeAlertsBatch(alertIds: string[]): Promise<number> {
  const data = await storage.getStorageData();
  let count = 0;
  
  for (const alertId of alertIds) {
    if (data.alerts[alertId]) {
      data.alerts[alertId].acknowledged = true;
      data.alerts[alertId].acknowledgedAt = new Date().toISOString();
      count++;
    }
  }
  
  if (count > 0) {
    await storage.importData(data);
  }
  
  return count;
}

// アラートのクリーンアップ
export async function cleanupOldAlerts(daysToKeep = 30): Promise<number> {
  const data = await storage.getStorageData();
  const now = new Date();
  const cutoffDate = new Date(now.getTime() - daysToKeep * 24 * 60 * 60 * 1000);
  
  let deleted = 0;
  
  for (const [alertId, alert] of Object.entries(data.alerts)) {
    if (alert.acknowledged && alert.acknowledgedAt) {
      const acknowledgedDate = new Date(alert.acknowledgedAt);
      if (acknowledgedDate < cutoffDate) {
        delete data.alerts[alertId];
        deleted++;
      }
    }
  }
  
  if (deleted > 0) {
    await storage.importData(data);
  }
  
  return deleted;
}

// スケジュール管理
export function getSchedule(): { enabled: boolean; interval: number; lastRun?: string } {
  const stored = localStorage.getItem('alert-schedule');
  return stored 
    ? JSON.parse(stored) 
    : { enabled: false, interval: 3600000 }; // デフォルト1時間
}

export function updateSchedule(interval: number): void {
  const schedule = {
    enabled: true,
    interval,
    lastRun: new Date().toISOString()
  };
  localStorage.setItem('alert-schedule', JSON.stringify(schedule));
}

// アクティブアラート取得（簡易版）
export function getActiveAlertsSimple(): SimpleAlertCheckResult {
  // 実装の簡略化のため、空配列を返す
  return { alerts: [] };
}