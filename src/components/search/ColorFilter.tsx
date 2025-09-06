import React from 'react';
import { useNailStore } from '@/stores/nail-store';

const PRESET_COLORS = [
  { name: 'レッド', value: '#FF0000', hex: '#FF0000' },
  { name: 'ピンク', value: '#FFC0CB', hex: '#FFC0CB' },
  { name: 'オレンジ', value: '#FFA500', hex: '#FFA500' },
  { name: 'イエロー', value: '#FFFF00', hex: '#FFFF00' },
  { name: 'グリーン', value: '#00FF00', hex: '#00FF00' },
  { name: 'ブルー', value: '#0000FF', hex: '#0000FF' },
  { name: 'パープル', value: '#800080', hex: '#800080' },
  { name: 'ブラウン', value: '#A52A2A', hex: '#A52A2A' },
  { name: 'ブラック', value: '#000000', hex: '#000000' },
  { name: 'ホワイト', value: '#FFFFFF', hex: '#FFFFFF' },
  { name: 'ゴールド', value: '#FFD700', hex: '#FFD700' },
  { name: 'シルバー', value: '#C0C0C0', hex: '#C0C0C0' },
];

export function ColorFilter() {
  const { filters, filterByColor } = useNailStore();
  const [selectedColors, setSelectedColors] = React.useState<string[]>(
    filters.colors || []
  );

  const handleColorToggle = (color: string) => {
    const updated = selectedColors.includes(color)
      ? selectedColors.filter(c => c !== color)
      : [...selectedColors, color];
    
    setSelectedColors(updated);
    filterByColor(updated);
  };

  const handleClearAll = () => {
    setSelectedColors([]);
    filterByColor([]);
  };

  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-900">カラー</h3>
        {selectedColors.length > 0 && (
          <button
            onClick={handleClearAll}
            className="text-xs text-gray-500 hover:text-gray-700"
          >
            クリア
          </button>
        )}
      </div>

      <div className="grid grid-cols-4 gap-2">
        {PRESET_COLORS.map(color => (
          <button
            key={color.value}
            onClick={() => handleColorToggle(color.value)}
            className={`relative group ${
              selectedColors.includes(color.value) ? 'ring-2 ring-pink-500 ring-offset-2' : ''
            }`}
            title={color.name}
          >
            <div
              className="w-full h-10 rounded border border-gray-300"
              style={{ backgroundColor: color.hex }}
            />
            {color.value === '#FFFFFF' && (
              <div className="absolute inset-0 border border-gray-200 rounded" />
            )}
            {selectedColors.includes(color.value) && (
              <div className="absolute inset-0 flex items-center justify-center">
                <svg className="w-5 h-5 text-white drop-shadow-lg" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
            )}
            <span className="sr-only">{color.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}