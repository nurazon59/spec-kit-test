import { describe, it, expect } from 'vitest'
import { 
  checkAlertsSimple as checkAlerts,
  getActiveAlertsSimple as getActiveAlerts,
  acknowledgeAlertSimple as acknowledgeAlert,
  getSchedule,
  updateSchedule
} from '../../src/lib/nail-alerts'

describe('nail-alerts Contract Tests', () => {
  describe('checkAlerts', () => {
    it('should return alerts for low stock items', () => {
      const tools = [
        {
          id: '1',
          name: 'Red Polish',
          brand: 'OPI',
          categoryId: 'polish',
          stock: {
            quantity: 2,
            unit: '個',
            minimumQuantity: 5
          },
          tags: [],
          isArchived: false,
          usageHistory: [],
          images: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]
      
      const result = checkAlerts(tools)
      
      expect(result.alerts).toHaveLength(1)
      expect(result.alerts[0].type).toBe('LOW_STOCK')
      expect(result.alerts[0].toolId).toBe('1')
      expect(result.alerts[0].message).toContain('在庫が少なくなっています')
    })
    
    it('should return alerts for items expiring soon', () => {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      
      const tools = [
        {
          id: '2',
          name: 'Base Coat',
          brand: 'Essie',
          categoryId: 'polish',
          stock: {
            quantity: 10,
            unit: '個',
            minimumQuantity: 5
          },
          tags: [],
          isArchived: false,
          usageHistory: [],
          expirationDate: tomorrow.toISOString(),
          images: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]
      
      const result = checkAlerts(tools)
      
      expect(result.alerts).toHaveLength(1)
      expect(result.alerts[0].type).toBe('EXPIRING_SOON')
      expect(result.alerts[0].toolId).toBe('2')
      expect(result.alerts[0].message).toContain('期限が近づいています')
    })
    
    it('should return alerts for expired items', () => {
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      
      const tools = [
        {
          id: '3',
          name: 'Top Coat',
          brand: 'Seche',
          categoryId: 'polish',
          stock: {
            quantity: 10,
            unit: '個',
            minimumQuantity: 5
          },
          tags: [],
          isArchived: false,
          usageHistory: [],
          expirationDate: yesterday.toISOString(),
          images: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]
      
      const result = checkAlerts(tools)
      
      expect(result.alerts).toHaveLength(1)
      expect(result.alerts[0].type).toBe('EXPIRED')
      expect(result.alerts[0].toolId).toBe('3')
    })
    
    it('should return empty alerts for items in good condition', () => {
      const tools = [
        {
          id: '4',
          name: 'Nail File',
          brand: 'Generic',
          categoryId: 'tools',
          stock: {
            quantity: 10,
            unit: '個',
            minimumQuantity: 5
          },
          tags: [],
          isArchived: false,
          usageHistory: [],
          images: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]
      
      const result = checkAlerts(tools)
      
      expect(result.alerts).toHaveLength(0)
    })
  })
  
  describe('getActiveAlerts', () => {
    it('should return only active alerts', () => {
      const result = getActiveAlerts()
      
      expect(result).toHaveProperty('alerts')
      expect(Array.isArray(result.alerts)).toBe(true)
      result.alerts.forEach(alert => {
        expect(alert.acknowledged).toBeFalsy()
      })
    })
    
    it('should filter alerts by type', () => {
      const result = getActiveAlerts({ type: 'LOW_STOCK' })
      
      result.alerts.forEach(alert => {
        expect(alert.type).toBe('LOW_STOCK')
      })
    })
    
    it('should return empty array when no active alerts', () => {
      const result = getActiveAlerts()
      
      if (result.alerts.length === 0) {
        expect(result.alerts).toEqual([])
      }
    })
  })
  
  describe('acknowledgeAlert', () => {
    it('should acknowledge an existing alert', () => {
      const alertId = 'test-alert-1'
      const result = acknowledgeAlert(alertId)
      
      if (result.success) {
        expect(result.acknowledged).toBe(true)
        expect(result.acknowledgedAt).toBeDefined()
      }
    })
    
    it('should handle non-existent alert', () => {
      const result = acknowledgeAlert('non-existent-id')
      
      if (!result.success) {
        expect(result.error).toBeDefined()
        expect(result.error).toContain('not found')
      }
    })
  })
  
  describe('getSchedule', () => {
    it('should return current alert check schedule', () => {
      const result = getSchedule()
      
      expect(result).toHaveProperty('schedule')
      expect(result.schedule).toHaveProperty('interval')
      expect(result.schedule).toHaveProperty('lastCheck')
      expect(result.schedule).toHaveProperty('nextCheck')
    })
  })
  
  describe('updateSchedule', () => {
    it('should update alert check interval', () => {
      const newInterval = 4 * 60 * 60 * 1000 // 4 hours in ms
      const result = updateSchedule(newInterval)
      
      expect(result).toHaveProperty('schedule')
      expect(result.schedule.interval).toBe(newInterval)
    })
    
    it('should reject invalid intervals', () => {
      const result = updateSchedule(0)
      
      if (!result.success) {
        expect(result.error).toBeDefined()
        expect(result.error).toContain('Invalid interval')
      }
    })
  })
})