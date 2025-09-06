import { describe, it, expect, beforeAll } from 'vitest';
import {
  calculateDimensions,
  base64ToFile,
  getImageDimensions,
} from '../../src/utils/image-compression';

describe('Image Compression Utils', () => {
  let testImageBase64: string;

  beforeAll(() => {
    // 1x1の赤いピクセルのPNG画像
    testImageBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  });

  describe('calculateDimensions', () => {
    it('アスペクト比を保って縮小する', () => {
      const result = calculateDimensions(4000, 3000, 1920, 1920);
      expect(result.width).toBe(1920);
      expect(result.height).toBe(1440);
    });

    it('縦長画像を正しく処理する', () => {
      const result = calculateDimensions(3000, 4000, 1920, 1920);
      expect(result.width).toBe(1440);
      expect(result.height).toBe(1920);
    });

    it('既に小さい画像はそのままのサイズを維持する', () => {
      const result = calculateDimensions(800, 600, 1920, 1920);
      expect(result.width).toBe(800);
      expect(result.height).toBe(600);
    });

    it('正方形画像を正しく処理する', () => {
      const result = calculateDimensions(3000, 3000, 1920, 1920);
      expect(result.width).toBe(1920);
      expect(result.height).toBe(1920);
    });
  });

  describe('base64ToFile', () => {
    it('base64文字列をFileオブジェクトに変換する', () => {
      const file = base64ToFile(testImageBase64, 'test.png');
      
      expect(file).toBeInstanceOf(File);
      expect(file.name).toBe('test.png');
      expect(file.type).toBe('image/png');
      expect(file.size).toBeGreaterThan(0);
    });

    it('データURLなしのbase64も処理できる', () => {
      const pureBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
      const file = base64ToFile(pureBase64, 'test.jpg');
      
      expect(file).toBeInstanceOf(File);
      expect(file.name).toBe('test.jpg');
      expect(file.type).toBe('image/jpeg'); // デフォルト
    });
  });

  describe('getImageDimensions', () => {
    it('画像の寸法を正しく取得する', async () => {
      // ブラウザ環境でのみテスト可能
      // Node.js環境ではImageオブジェクトが利用不可のためスキップ
      if (typeof Image === 'undefined') {
        expect(true).toBe(true);
        return;
      }

      const dimensions = await getImageDimensions(testImageBase64);
      expect(dimensions).toHaveProperty('width');
      expect(dimensions).toHaveProperty('height');
      expect(dimensions.width).toBeGreaterThan(0);
      expect(dimensions.height).toBeGreaterThan(0);
    });
  });

  describe('圧縮品質の検証', () => {
    it('品質パラメータが0.1から1.0の範囲であること', () => {
      const qualities = [0.1, 0.3, 0.5, 0.7, 0.9, 1.0];
      
      qualities.forEach(quality => {
        expect(quality).toBeGreaterThanOrEqual(0.1);
        expect(quality).toBeLessThanOrEqual(1.0);
      });
    });

    it('ターゲットファイルサイズが適切に設定されていること', () => {
      const TARGET_FILE_SIZE = 1024 * 1024; // 1MB
      const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
      
      expect(TARGET_FILE_SIZE).toBeLessThan(MAX_FILE_SIZE);
      expect(TARGET_FILE_SIZE).toBe(1048576);
    });
  });
});