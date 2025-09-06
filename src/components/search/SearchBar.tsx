import React from 'react';
import { useNailStore } from '@/stores/nail-store';
import { useDebouncedCallback } from '@/hooks/useDebounce';

export function SearchBar() {
  const [value, setValue] = React.useState('');
  const searchTools = useNailStore((state) => state.searchTools);
  
  const debouncedSearch = useDebouncedCallback((query: string) => {
    if (query.trim()) {
      searchTools(query);
    }
  }, 300);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    debouncedSearch(e.target.value);
  };

  return (
    <div className="relative">
      <input
        type="text"
        value={value}
        onChange={handleChange}
        placeholder="道具を検索..."
        className="w-full px-4 py-2 pl-10 pr-4 border border-gray-300 rounded-lg focus:outline-none focus:border-pink-500"
      />
      <svg
        className="absolute left-3 top-2.5 h-5 w-5 text-gray-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
        />
      </svg>
    </div>
  );
}