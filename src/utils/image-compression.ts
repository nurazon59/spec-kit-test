/**
 * 画像圧縮ユーティリティ
 * Canvas APIを使用して画像をJPEG形式に圧縮
 */

export interface CompressionOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  outputFormat?: 'jpeg' | 'webp';
}

export interface CompressedImage {
  base64: string;
  size: number;
  width: number;
  height: number;
  originalSize: number;
  compressionRatio: number;
}

const DEFAULT_OPTIONS: CompressionOptions = {
  maxWidth: 1920,
  maxHeight: 1920,
  quality: 0.7,
  outputFormat: 'jpeg',
};

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const TARGET_FILE_SIZE = 1024 * 1024; // 1MB

export async function compressImage(
  file: File,
  options: CompressionOptions = {}
): Promise<CompressedImage> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  
  if (file.size > MAX_FILE_SIZE) {
    throw new Error(`ファイルサイズが大きすぎます (最大: ${MAX_FILE_SIZE / 1024 / 1024}MB)`);
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const img = new Image();
      
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          reject(new Error('Canvas contextの取得に失敗しました'));
          return;
        }

        const { width, height } = calculateDimensions(
          img.width,
          img.height,
          opts.maxWidth!,
          opts.maxHeight!
        );

        canvas.width = width;
        canvas.height = height;

        ctx.drawImage(img, 0, 0, width, height);

        let quality = opts.quality!;
        let base64 = '';
        let size = Infinity;

        while (size > TARGET_FILE_SIZE && quality > 0.1) {
          base64 = canvas.toDataURL(`image/${opts.outputFormat}`, quality);
          size = base64.length * 0.75;
          
          if (size > TARGET_FILE_SIZE) {
            quality -= 0.1;
          }
        }

        resolve({
          base64,
          size,
          width,
          height,
          originalSize: file.size,
          compressionRatio: size / file.size,
        });
      };

      img.onerror = () => {
        reject(new Error('画像の読み込みに失敗しました'));
      };

      img.src = e.target?.result as string;
    };

    reader.onerror = () => {
      reject(new Error('ファイルの読み込みに失敗しました'));
    };

    reader.readAsDataURL(file);
  });
}

export async function compressMultipleImages(
  files: File[],
  options: CompressionOptions = {}
): Promise<CompressedImage[]> {
  if (files.length > 5) {
    throw new Error('画像は最大5枚までです');
  }

  const promises = files.map(file => compressImage(file, options));
  return Promise.all(promises);
}

export function calculateDimensions(
  originalWidth: number,
  originalHeight: number,
  maxWidth: number,
  maxHeight: number
): { width: number; height: number } {
  if (originalWidth <= maxWidth && originalHeight <= maxHeight) {
    return { width: originalWidth, height: originalHeight };
  }

  const aspectRatio = originalWidth / originalHeight;

  let width = maxWidth;
  let height = maxWidth / aspectRatio;

  if (height > maxHeight) {
    height = maxHeight;
    width = maxHeight * aspectRatio;
  }

  return {
    width: Math.round(width),
    height: Math.round(height),
  };
}

export function getImageDimensions(base64: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    img.onload = () => {
      resolve({ width: img.width, height: img.height });
    };
    
    img.onerror = () => {
      reject(new Error('画像の読み込みに失敗しました'));
    };
    
    img.src = base64;
  });
}

export function base64ToFile(base64: string, filename: string): File {
  const arr = base64.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  
  return new File([u8arr], filename, { type: mime });
}