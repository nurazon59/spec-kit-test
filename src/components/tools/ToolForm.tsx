import React from 'react';
import { useNailStore } from '@/stores/nail-store';
import { useImageUpload } from '@/hooks/useImageUpload';

export function ToolForm() {
  const { addTool } = useNailStore();
  const { uploadImages, uploadedImages, removeImage } = useImageUpload();
  
  const [formData, setFormData] = React.useState({
    name: '',
    brand: '',
    categoryId: 'other',
    color: '',
    purchaseDate: '',
    expirationDate: '',
    stock: {
      quantity: 1,
      unit: '個',
      minimumQuantity: 1,
    },
    description: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    await addTool({
      ...formData,
      images: uploadedImages.map(img => ({
        id: crypto.randomUUID(),
        url: img.base64,
        thumbnail: img.base64,
        createdAt: new Date().toISOString(),
      })),
      tags: [],
      isArchived: false,
      usageHistory: [],
    });

    setFormData({
      name: '',
      brand: '',
      categoryId: 'other',
      color: '',
      purchaseDate: '',
      expirationDate: '',
      stock: {
        quantity: 1,
        unit: '個',
        minimumQuantity: 1,
      },
      description: '',
    });
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      await uploadImages(e.target.files);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl mx-auto p-6 bg-white rounded-lg">
      <h2 className="text-2xl font-bold text-gray-900">道具を登録</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            名前 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-pink-500 focus:ring-pink-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            ブランド <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={formData.brand}
            onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-pink-500 focus:ring-pink-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            カテゴリー
          </label>
          <select
            value={formData.categoryId}
            onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-pink-500 focus:ring-pink-500"
          >
            <option value="polish">ポリッシュ</option>
            <option value="gel">ジェル</option>
            <option value="tool">ツール</option>
            <option value="consumable">消耗品</option>
            <option value="other">その他</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            色
          </label>
          <input
            type="text"
            value={formData.color}
            onChange={(e) => setFormData({ ...formData, color: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-pink-500 focus:ring-pink-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            購入日
          </label>
          <input
            type="date"
            value={formData.purchaseDate}
            onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-pink-500 focus:ring-pink-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            有効期限
          </label>
          <input
            type="date"
            value={formData.expirationDate}
            onChange={(e) => setFormData({ ...formData, expirationDate: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-pink-500 focus:ring-pink-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            在庫数
          </label>
          <input
            type="number"
            min="0"
            value={formData.stock.quantity}
            onChange={(e) => setFormData({ ...formData, stock: { ...formData.stock, quantity: Number(e.target.value) } })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-pink-500 focus:ring-pink-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            最小在庫数
          </label>
          <input
            type="number"
            min="0"
            value={formData.stock.minimumQuantity}
            onChange={(e) => setFormData({ ...formData, stock: { ...formData.stock, minimumQuantity: Number(e.target.value) } })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-pink-500 focus:ring-pink-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          説明
        </label>
        <textarea
          rows={3}
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-pink-500 focus:ring-pink-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          画像（最大5枚）
        </label>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleImageChange}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-pink-50 file:text-pink-700 hover:file:bg-pink-100"
        />
        
        {uploadedImages.length > 0 && (
          <div className="mt-4 grid grid-cols-5 gap-2">
            {uploadedImages.map((img, index) => (
              <div key={index} className="relative">
                <img src={img.base64} alt="" className="w-full h-20 object-cover rounded" />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute top-0 right-0 p-1 bg-red-500 text-white rounded-bl"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end gap-4">
        <button
          type="button"
          className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
        >
          キャンセル
        </button>
        <button
          type="submit"
          className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-pink-600 hover:bg-pink-700"
        >
          登録
        </button>
      </div>
    </form>
  );
}