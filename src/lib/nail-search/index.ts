import * as storage from '../nail-storage';
import { 
  NailTool,
  NailToolSummary,
  SearchQuery,
  SearchResult,
  Category
} from '../../types/models';

export interface Suggestion {
  text: string;
  category: 'tool' | 'brand' | 'category' | 'color';
  data?: unknown;
}

export enum SearchTermType {
  TEXT = 'text',
  BRAND = 'brand', 
  CATEGORY = 'category',
  COLOR = 'color',
  TAG = 'tag',
  PRICE_RANGE = 'price_range'
}

export interface SearchTerm {
  type: SearchTermType;
  value: string;
  negate?: boolean;
}

export interface SearchMatchResult {
  match: boolean;
  score: number;
  field?: string;
}

// テキスト検索の実装
function matchesText(tool: NailTool, query: string): boolean {
  const searchText = query.toLowerCase();
  return (
    tool.name.toLowerCase().includes(searchText) ||
    tool.brand.toLowerCase().includes(searchText) ||
    tool.description?.toLowerCase().includes(searchText) ||
    tool.tags.some(tag => tag.toLowerCase().includes(searchText))
  );
}

// 在庫少判定
function isLowStock(tool: NailTool): boolean {
  return tool.stock.quantity <= tool.stock.minimumQuantity;
}

// ツール→サマリー変換
export function toolToSummary(tool: NailTool): NailToolSummary {
  return {
    id: tool.id,
    name: tool.name,
    brand: tool.brand,
    categoryId: tool.categoryId,
    stock: tool.stock.quantity,
    thumbnail: tool.images[0]?.thumbnail
  };
}


export async function searchTools(query: SearchQuery): Promise<SearchResult> {
  const allTools = await storage.listTools(query.filters?.includeArchived);
  
  let filtered = allTools;
  
  // テキスト検索
  if (query.query) {
    filtered = filtered.filter(tool => matchesText(tool, query.query));
  }
  
  // フィルタ適用
  if (query.filters) {
    // カテゴリフィルタ
    if (query.filters.categories && query.filters.categories.length > 0) {
      filtered = filtered.filter(tool => query.filters!.categories.includes(tool.categoryId));
    }
    
    // ブランドフィルタ
    if (query.filters.brands && query.filters.brands.length > 0) {
      filtered = filtered.filter(tool => query.filters!.brands.includes(tool.brand));
    }
    
    // 色フィルタ
    if (query.filters.colors && query.filters.colors.length > 0) {
      filtered = filtered.filter(tool => tool.color && query.filters!.colors.includes(tool.color));
    }
    
    // タグフィルタ
    if (query.filters.tags && query.filters.tags.length > 0) {
      filtered = filtered.filter(tool => 
        tool.tags.some(tag => query.filters!.tags.includes(tag))
      );
    }
  }
  
  // ページング
  const limit = query.pagination?.limit || 20;
  const page = query.pagination?.page || 1;
  const offset = (page - 1) * limit;
  const total = filtered.length;
  const pages = Math.ceil(total / limit);
  const items = filtered.slice(offset, offset + limit);
  
  return {
    items,
    total,
    page,
    pages,
    query
  };
}

export async function filterByCategory(categoryIds: string[]): Promise<{ items: NailTool[] }> {
  const result = await searchTools({ 
    query: '',
    filters: {
      categories: categoryIds,
      brands: [],
      colors: [],
      tags: [],
      includeArchived: false
    },
    pagination: { limit: 1000, page: 1 } 
  } as SearchQuery);
  return { items: result.items };
}

export async function filterByBrand(brands: string[]): Promise<{ items: NailTool[] }> {
  const result = await searchTools({ 
    query: '',
    filters: {
      categories: [],
      brands,
      colors: [],
      tags: [],
      includeArchived: false
    },
    pagination: { limit: 1000, page: 1 } 
  } as SearchQuery);
  return { items: result.items };
}

export async function filterByColor(colors: string[]): Promise<{ items: NailTool[] }> {
  const result = await searchTools({ 
    query: '',
    filters: {
      categories: [],
      brands: [],
      colors,
      tags: [],
      includeArchived: false
    },
    pagination: { limit: 1000, page: 1 } 
  } as SearchQuery);
  return { items: result.items };
}

export async function getLowStockTools(): Promise<NailToolSummary[]> {
  const allTools = await storage.listTools(false);
  const lowStock = allTools.filter(tool => isLowStock(tool));
  return lowStock.map(toolToSummary);
}

export async function getExpiringTools(): Promise<NailToolSummary[]> {
  const allTools = await storage.listTools(false);
  const now = new Date();
  const daysAhead = new Date();
  daysAhead.setDate(daysAhead.getDate() + 7);
  
  const expiring = allTools.filter(tool => {
    if (!tool.expirationDate) return false;
    const expirationDate = new Date(tool.expirationDate);
    return expirationDate <= daysAhead && expirationDate > now;
  });
  
  return expiring.map(toolToSummary);
}

export async function getSuggestions(query: string, limit = 10): Promise<Suggestion[]> {
  const allTools = await storage.listTools();
  const categories = await storage.listCategories();
  
  const suggestions: Suggestion[] = [];
  const seen = new Set<string>();
  
  // ブランドのサジェスト
  const brands = [...new Set(allTools.map(tool => tool.brand))];
  brands.forEach(brand => {
    if (brand.toLowerCase().includes(query.toLowerCase()) && !seen.has(brand)) {
      suggestions.push({ text: brand, category: 'brand' });
      seen.add(brand);
    }
  });
  
  // カテゴリのサジェスト
  categories.forEach((cat: Category) => {
    if (cat.name.toLowerCase().includes(query.toLowerCase()) && !seen.has(cat.name)) {
      suggestions.push({ text: cat.name, category: 'category', data: cat });
      seen.add(cat.name);
    }
  });
  
  // ツール名のサジェスト
  allTools.forEach(tool => {
    if (tool.name.toLowerCase().includes(query.toLowerCase()) && !seen.has(tool.name)) {
      suggestions.push({ text: tool.name, category: 'tool', data: tool });
      seen.add(tool.name);
    }
  });
  
  // 色のサジェスト
  const colors = [...new Set(allTools.map(tool => tool.color).filter(Boolean))];
  colors.forEach(color => {
    if (color && color.toLowerCase().includes(query.toLowerCase()) && !seen.has(color)) {
      suggestions.push({ text: color, category: 'color' });
      seen.add(color);
    }
  });
  
  return suggestions.slice(0, limit);
}