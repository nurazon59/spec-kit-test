import React from 'react';
import { useNailStore } from '@/stores/nail-store';

const CATEGORIES = [
  { id: 'polish', name: 'ポリッシュ', icon: '💅' },
  { id: 'gel', name: 'ジェル', icon: '✨' },
  { id: 'tool', name: 'ツール', icon: '🔧' },
  { id: 'consumable', name: '消耗品', icon: '📦' },
  { id: 'other', name: 'その他', icon: '📋' },
];

export function CategoryFilter() {
  const { filters, filterByCategory } = useNailStore();
  const [selectedCategories, setSelectedCategories] = React.useState<string[]>(
    filters.categories || []
  );

  const handleCategoryToggle = (categoryId: string) => {
    const updated = selectedCategories.includes(categoryId)
      ? selectedCategories.filter(id => id !== categoryId)
      : [...selectedCategories, categoryId];
    
    setSelectedCategories(updated);
    filterByCategory(updated);
  };

  const handleClearAll = () => {
    setSelectedCategories([]);
    filterByCategory([]);
  };

  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-900">カテゴリー</h3>
        {selectedCategories.length > 0 && (
          <button
            onClick={handleClearAll}
            className="text-xs text-gray-500 hover:text-gray-700"
          >
            クリア
          </button>
        )}
      </div>

      <div className="space-y-2">
        {CATEGORIES.map(category => (
          <label
            key={category.id}
            className="flex items-center gap-3 p-2 rounded hover:bg-gray-50 cursor-pointer"
          >
            <input
              type="checkbox"
              checked={selectedCategories.includes(category.id)}
              onChange={() => handleCategoryToggle(category.id)}
              className="w-4 h-4 text-pink-600 border-gray-300 rounded focus:ring-pink-500"
            />
            <span className="text-lg">{category.icon}</span>
            <span className="text-sm text-gray-700">{category.name}</span>
          </label>
        ))}
      </div>
    </div>
  );
}