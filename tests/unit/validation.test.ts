import { describe, it, expect } from 'vitest';
import {
  isValidUUID,
  isValidColorHex,
  isValidTimeFormat,
  isValidImageSize,
  isValidImageFormat,
  safeParseNailTool,
} from '../../src/utils/validation';

describe('Validation Utils', () => {
  describe('isValidUUID', () => {
    it('有効なUUIDを正しく検証する', () => {
      expect(isValidUUID('550e8400-e29b-41d4-a716-446655440000')).toBe(true);
      expect(isValidUUID('123e4567-e89b-12d3-a456-426614174000')).toBe(true);
    });

    it('無効なUUIDを拒否する', () => {
      expect(isValidUUID('invalid-uuid')).toBe(false);
      expect(isValidUUID('550e8400-e29b-41d4-a716')).toBe(false);
      expect(isValidUUID('')).toBe(false);
    });
  });

  describe('isValidColorHex', () => {
    it('有効な色コードを正しく検証する', () => {
      expect(isValidColorHex('#FF0000')).toBe(true);
      expect(isValidColorHex('#fff')).toBe(true);
      expect(isValidColorHex('#123456')).toBe(true);
      expect(isValidColorHex('#ABC')).toBe(true);
    });

    it('無効な色コードを拒否する', () => {
      expect(isValidColorHex('FF0000')).toBe(false);
      expect(isValidColorHex('#GGGGGG')).toBe(false);
      expect(isValidColorHex('#12345')).toBe(false);
      expect(isValidColorHex('')).toBe(false);
    });
  });

  describe('isValidTimeFormat', () => {
    it('有効な時刻形式を正しく検証する', () => {
      expect(isValidTimeFormat('09:00')).toBe(true);
      expect(isValidTimeFormat('23:59')).toBe(true);
      expect(isValidTimeFormat('00:00')).toBe(true);
      expect(isValidTimeFormat('12:30')).toBe(true);
    });

    it('無効な時刻形式を拒否する', () => {
      expect(isValidTimeFormat('24:00')).toBe(false);
      expect(isValidTimeFormat('12:60')).toBe(false);
      expect(isValidTimeFormat('9:00')).toBe(false);
      expect(isValidTimeFormat('12:5')).toBe(false);
      expect(isValidTimeFormat('')).toBe(false);
    });
  });

  describe('isValidImageSize', () => {
    it('有効な画像サイズを正しく検証する', () => {
      expect(isValidImageSize(1024 * 1024)).toBe(true); // 1MB
      expect(isValidImageSize(5 * 1024 * 1024)).toBe(true); // 5MB
      expect(isValidImageSize(10 * 1024 * 1024)).toBe(true); // 10MB
    });

    it('大きすぎるサイズを拒否する', () => {
      expect(isValidImageSize(11 * 1024 * 1024)).toBe(false); // 11MB
      expect(isValidImageSize(20 * 1024 * 1024)).toBe(false); // 20MB
    });
  });

  describe('isValidImageFormat', () => {
    it('有効な画像形式を正しく検証する', () => {
      expect(isValidImageFormat('image/jpeg')).toBe(true);
      expect(isValidImageFormat('image/jpg')).toBe(true);
      expect(isValidImageFormat('image/png')).toBe(true);
      expect(isValidImageFormat('image/webp')).toBe(true);
    });

    it('無効な画像形式を拒否する', () => {
      expect(isValidImageFormat('image/gif')).toBe(false);
      expect(isValidImageFormat('image/svg+xml')).toBe(false);
      expect(isValidImageFormat('text/plain')).toBe(false);
      expect(isValidImageFormat('')).toBe(false);
    });
  });

  describe('safeParseNailTool', () => {
    it('有効なNailToolデータをパースする', () => {
      const validData = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        name: 'テストポリッシュ',
        brand: 'テストブランド',
        categoryId: '550e8400-e29b-41d4-a716-446655440001',
        currentStock: 3,
        minimumStock: 1,
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z',
      };

      const result = safeParseNailTool(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.name).toBe('テストポリッシュ');
      }
    });

    it('無効なデータでエラーを返す', () => {
      const invalidData = {
        id: 'invalid-uuid',
        name: '',
        brand: '',
      };

      const result = safeParseNailTool(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errors).toBeDefined();
        expect(result.errors.length).toBeGreaterThan(0);
      }
    });

    it('必須フィールドが欠けている場合エラーを返す', () => {
      const incompleteData = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        name: 'テストポリッシュ',
      };

      const result = safeParseNailTool(incompleteData);
      expect(result.success).toBe(false);
    });
  });
});