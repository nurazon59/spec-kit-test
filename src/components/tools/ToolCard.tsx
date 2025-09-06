import React from 'react';
import { NailTool } from '@/types/models';
import { useNailStore } from '@/stores/nail-store';
import { getExpirationStatus } from '@/utils/date-formatter';

interface ToolCardProps {
  tool: NailTool;
}

export function ToolCard({ tool }: ToolCardProps) {
  const { selectTool, updateTool, deleteTool } = useNailStore();
  const [showActions, setShowActions] = React.useState(false);

  const expirationStatus = getExpirationStatus(tool.expirationDate);
  const stockStatus = tool.stock.quantity <= tool.stock.minimumQuantity ? 'low' : 'ok';

  const handleEdit = () => {
    selectTool(tool);
  };

  const handleDelete = async () => {
    if (window.confirm(`${tool.name}を削除しますか？`)) {
      await deleteTool(tool.id);
    }
  };

  const handleUse = async () => {
    const quantity = window.prompt('使用量を入力してください', '1');
    if (quantity && !isNaN(Number(quantity))) {
      await updateTool(tool.id, {
        stock: {
          ...tool.stock,
          quantity: Math.max(0, tool.stock.quantity - Number(quantity)),
          lastUsed: new Date().toISOString()
        }
      });
    }
  };

  return (
    <div 
      className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className="relative h-48 bg-gray-100">
        {tool.images && tool.images[0] ? (
          <img 
            src={tool.images[0].url} 
            alt={tool.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        
        {showActions && (
          <div className="absolute top-2 right-2 flex gap-1">
            <button 
              onClick={handleEdit}
              className="p-2 bg-white rounded-lg shadow hover:bg-gray-100"
              aria-label="編集"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </button>
            <button 
              onClick={handleDelete}
              className="p-2 bg-white rounded-lg shadow hover:bg-red-100"
              aria-label="削除"
            >
              <svg className="w-4 h-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-gray-900 truncate">{tool.name}</h3>
        <p className="text-sm text-gray-500 truncate">{tool.brand}</p>

        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`px-2 py-1 text-xs rounded-full ${
              stockStatus === 'low' 
                ? 'bg-red-100 text-red-800' 
                : 'bg-green-100 text-green-800'
            }`}>
              在庫: {tool.stock.quantity}
            </span>
            
            {expirationStatus.status === 'warning' && (
              <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full">
                {expirationStatus.message}
              </span>
            )}
            {expirationStatus.status === 'expired' && (
              <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full">
                期限切れ
              </span>
            )}
          </div>
          
          <button 
            onClick={handleUse}
            className="text-sm text-pink-500 hover:text-pink-700 font-medium"
          >
            使用
          </button>
        </div>
      </div>
    </div>
  );
}