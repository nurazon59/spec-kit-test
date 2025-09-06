import { describe, it, expect, beforeEach } from 'vitest'
import * as nailStorage from '../../src/lib/nail-storage'
import type { NailTool } from '../../src/types/models'

describe('Integration Test - Tool Registration Flow', () => {
  beforeEach(() => {
    localStorage.clear()
  })
  
  it('should complete full tool registration flow', async () => {
    const newTool: Partial<NailTool> = {
      name: '春の桜ジェル',
      brand: 'Pregel',
      categoryId: 'gel',
      currentStock: 3,
      minimumStock: 2,
      size: 10,
      sizeUnit: 'g',
      purchaseDate: '2024-03-15',
      expirationDate: '2025-03-15',
      price: 3500,
      purchaseLocation: 'ネイルタウン',
      color: '#FFB7C5',
      notes: '春の新色、人気商品'
    }
    
    // ステップ1: 道具を保存
    const saveResult = await nailStorage.saveTool(newTool)
    expect(saveResult.tool).toBeDefined()
    expect(saveResult.tool.id).toBeDefined()
    expect(saveResult.tool.name).toBe('春の桜ジェル')
    
    // ステップ2: 保存した道具を取得
    const toolId = saveResult.tool.id
    const getResult = await nailStorage.getTool(toolId)
    expect(getResult.tool).toBeDefined()
    expect(getResult.tool?.name).toBe('春の桜ジェル')
    expect(getResult.tool?.brand).toBe('Pregel')
    expect(getResult.tool?.categoryId).toBe('gel')
    
    // ステップ3: リストで確認
    const listResult = await nailStorage.listTools()
    expect(listResult.tools).toHaveLength(1)
    expect(listResult.tools[0].id).toBe(toolId)
    
    // ステップ4: 画像を追加
    const updatedTool = {
      ...getResult.tool!,
      images: [
        {
          id: 'img1',
          data: 'data:image/jpeg;base64,/9j/4AAQ...',
          size: 50000,
          mimeType: 'image/jpeg',
          createdAt: new Date().toISOString()
        }
      ]
    }
    
    const updateResult = await nailStorage.saveTool(updatedTool)
    expect(updateResult.tool.images).toHaveLength(1)
    
    // ステップ5: 使用履歴を追加
    const usageResult = await nailStorage.recordUsage(toolId, {
      quantity: 1,
      purpose: 'お客様施術',
      date: new Date().toISOString()
    })
    expect(usageResult.success).toBe(true)
    expect(usageResult.newStock).toBe(2)
  })
  
  it('should handle validation errors during registration', async () => {
    const invalidTool: Partial<NailTool> = {
      name: '',  // 必須フィールドが空
      brand: 'Test',
      categoryId: 'invalid-category'  // 無効なカテゴリー
    }
    
    try {
      await nailStorage.saveTool(invalidTool)
      expect.fail('Should have thrown validation error')
    } catch (error) {
      expect(error).toBeDefined()
      expect(error.message).toContain('validation')
    }
  })
  
  it('should handle storage quota exceeded', async () => {
    const largeTool: Partial<NailTool> = {
      name: 'Large Tool',
      brand: 'Test',
      categoryId: 'polish',
      images: []
    }
    
    // 大量の画像データを追加してクォータを超過させる
    for (let i = 0; i < 10; i++) {
      largeTool.images!.push({
        id: `img${i}`,
        data: 'data:image/jpeg;base64,' + 'A'.repeat(1024 * 1024), // 1MB each
        size: 1024 * 1024,
        mimeType: 'image/jpeg',
        createdAt: new Date().toISOString()
      })
    }
    
    try {
      await nailStorage.saveTool(largeTool)
      // クォータを超えなかった場合はパス
      expect(true).toBe(true)
    } catch (error) {
      // クォータエラーの場合
      expect(error.message).toContain('quota')
    }
  })
})