/**
 * バリデーションヘルパー
 * Zodスキーマと共通バリデーション関数
 */

import { z } from 'zod';
import { NailTool, Category, StockAlert, AlertType, UserSettings, ViewType, SortField, SortOrder } from '../types/models';

// 基本的なバリデーションルール
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const COLOR_HEX_REGEX = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

// カテゴリスキーマ
export const CategorySchema = z.object({
  id: z.string().regex(UUID_REGEX, 'Invalid UUID format'),
  name: z.string().min(1, '名前は必須です').max(50, '名前は50文字以内で入力してください'),
  icon: z.string().optional(),
  color: z.string().regex(COLOR_HEX_REGEX, '無効な色コードです').optional(),
  sortOrder: z.number().int().default(0),
  createdAt: z.string().datetime(),
});

// 画像スキーマ
export const ToolImageSchema = z.object({
  id: z.string().regex(UUID_REGEX),
  url: z.string().url('有効なURLを入力してください').or(z.string().startsWith('data:image/')),
  thumbnail: z.string().url('有効なURLを入力してください').or(z.string().startsWith('data:image/')).optional(),
  createdAt: z.string().datetime(),
});

// 在庫スキーマ
export const StockInfoSchema = z.object({
  quantity: z.number().int().min(0, '数量は0以上である必要があります'),
  unit: z.string().default('個'),
  minimumQuantity: z.number().int().min(0).default(1),
  lastUsed: z.string().datetime().optional(),
});

// 使用履歴スキーマ
export const UsageHistorySchema = z.object({
  id: z.string().regex(UUID_REGEX),
  date: z.string().datetime(),
  quantity: z.number().int().min(1, '使用量は1以上である必要があります'),
  purpose: z.string().optional(),
});

// ネイル道具スキーマ
export const NailToolSchema = z.object({
  id: z.string().regex(UUID_REGEX),
  name: z.string().min(1, '名前は必須です').max(100, '名前は100文字以内で入力してください'),
  brand: z.string().min(1, 'ブランド名は必須です').max(50, 'ブランド名は50文字以内で入力してください'),
  categoryId: z.string().regex(UUID_REGEX),
  description: z.string().max(500, '説明は500文字以内で入力してください').optional(),
  color: z.string().optional(),
  colorCode: z.string().regex(COLOR_HEX_REGEX).optional(),
  purchaseDate: z.string().datetime().optional(),
  expirationDate: z.string().datetime().optional(),
  stock: StockInfoSchema,
  images: z.array(ToolImageSchema).max(5, '画像は最大5枚までです').default([]),
  tags: z.array(z.string()).default([]),
  isArchived: z.boolean().default(false),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  usageHistory: z.array(UsageHistorySchema).default([]),
});

// アラートスキーマ
export const StockAlertSchema = z.object({
  id: z.string().regex(UUID_REGEX),
  toolId: z.string().regex(UUID_REGEX),
  type: z.nativeEnum(AlertType),
  message: z.string().min(1),
  severity: z.enum(['info', 'warning', 'error']),
  createdAt: z.string().datetime(),
  acknowledged: z.boolean().default(false),
  acknowledgedAt: z.string().datetime().optional(),
});

// ユーザー設定スキーマ
export const UserSettingsSchema = z.object({
  viewType: z.nativeEnum(ViewType),
  sortField: z.nativeEnum(SortField),
  sortOrder: z.nativeEnum(SortOrder),
  alertSettings: z.object({
    lowStockThreshold: z.number().int().min(0).default(3),
    expirationWarningDays: z.number().int().min(1).max(365).default(7),
    enableNotifications: z.boolean().default(true),
    notificationTime: z.string().regex(TIME_REGEX).default('09:00'),
  }),
  displaySettings: z.object({
    showArchived: z.boolean().default(false),
    itemsPerPage: z.number().int().min(10).max(100).default(20),
    defaultCategory: z.string().regex(UUID_REGEX).nullable().default(null),
  }),
});

// 検索クエリスキーマ
export const SearchQuerySchema = z.object({
  query: z.string(),
  filters: z.object({
    categories: z.array(z.string()).default([]),
    brands: z.array(z.string()).default([]),
    colors: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
    includeArchived: z.boolean().default(false),
  }).optional(),
  pagination: z.object({
    page: z.number().int().min(1).default(1),
    limit: z.number().int().min(1).max(100).default(20),
  }).optional(),
});

// バリデーション関数
export function validateNailTool(data: unknown): NailTool {
  return NailToolSchema.parse(data) as NailTool;
}

export function validateCategory(data: unknown): Category {
  return CategorySchema.parse(data);
}

export function validateStockAlert(data: unknown): StockAlert {
  return StockAlertSchema.parse(data);
}

export function validateUserSettings(data: unknown): UserSettings {
  return UserSettingsSchema.parse(data);
}

// 部分的なバリデーション
export function validatePartialNailTool(data: unknown): Partial<NailTool> {
  return NailToolSchema.partial().parse(data) as Partial<NailTool>;
}

// カスタムバリデーション
export function isValidUUID(value: string): boolean {
  return UUID_REGEX.test(value);
}

export function isValidColorHex(value: string): boolean {
  return COLOR_HEX_REGEX.test(value);
}

export function isValidTimeFormat(value: string): boolean {
  return TIME_REGEX.test(value);
}

export function isValidImageSize(sizeInBytes: number): boolean {
  const MAX_SIZE = 10 * 1024 * 1024; // 10MB
  return sizeInBytes <= MAX_SIZE;
}

export function isValidImageFormat(mimeType: string): boolean {
  const ALLOWED_FORMATS = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  return ALLOWED_FORMATS.includes(mimeType.toLowerCase());
}

// エラーメッセージフォーマッタ
export function formatValidationErrors(error: z.ZodError): string[] {
  if (!error || !error.issues) {
    return ['不明なバリデーションエラー'];
  }
  return error.issues.map(issue => {
    const field = issue.path.join('.');
    return field ? `${field}: ${issue.message}` : issue.message;
  });
}

// セーフパース関数
export function safeParseNailTool(data: unknown): { success: true; data: NailTool } | { success: false; errors: string[] } {
  const result = NailToolSchema.safeParse(data);
  
  if (result.success) {
    return { success: true, data: result.data as NailTool };
  } else {
    return { success: false, errors: formatValidationErrors(result.error) };
  }
}