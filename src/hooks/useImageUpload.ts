import { useState, useCallback } from 'react';
import { 
  compressImage, 
  CompressedImage,
  CompressionOptions 
} from '../utils/image-compression';
import { isValidImageSize, isValidImageFormat } from '../utils/validation';

interface UseImageUploadOptions extends CompressionOptions {
  maxFiles?: number;
  maxFileSize?: number;
  allowedFormats?: string[];
  onProgress?: (progress: number) => void;
}

interface UploadResult {
  images: CompressedImage[];
  errors: string[];
}

export function useImageUpload(options: UseImageUploadOptions = {}) {
  const {
    maxFiles = 5,
    maxFileSize = 10 * 1024 * 1024, // 10MB
    allowedFormats = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
    onProgress,
    ...compressionOptions
  } = options;

  const [isUploading, setIsUploading] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<CompressedImage[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);

  const validateFiles = useCallback((files: File[]): { valid: File[]; errors: string[] } => {
    const valid: File[] = [];
    const validationErrors: string[] = [];

    if (files.length > maxFiles) {
      validationErrors.push(`最大${maxFiles}個のファイルまでアップロード可能です`);
      return { valid: [], errors: validationErrors };
    }

    files.forEach((file) => {
      if (!isValidImageFormat(file.type)) {
        validationErrors.push(
          `${file.name}: サポートされていないファイル形式です (対応形式: ${allowedFormats.join(', ')})`
        );
      } else if (!isValidImageSize(file.size)) {
        validationErrors.push(
          `${file.name}: ファイルサイズが大きすぎます (最大: ${maxFileSize / 1024 / 1024}MB)`
        );
      } else {
        valid.push(file);
      }
    });

    return { valid, errors: validationErrors };
  }, [maxFiles, maxFileSize, allowedFormats]);

  const uploadImages = useCallback(async (files: FileList | File[]): Promise<UploadResult> => {
    const fileArray = Array.from(files);
    const { valid, errors: validationErrors } = validateFiles(fileArray);

    if (validationErrors.length > 0 && valid.length === 0) {
      setErrors(validationErrors);
      return { images: [], errors: validationErrors };
    }

    setIsUploading(true);
    setErrors([]);
    setProgress(0);

    try {
      const results: CompressedImage[] = [];
      const processingErrors: string[] = [...validationErrors];

      for (let i = 0; i < valid.length; i++) {
        const file = valid[i];
        const currentProgress = ((i + 1) / valid.length) * 100;
        setProgress(currentProgress);
        onProgress?.(currentProgress);

        try {
          const compressed = await compressImage(file, compressionOptions);
          results.push(compressed);
        } catch (error) {
          const errorMessage = error instanceof Error 
            ? `${file.name}: ${error.message}` 
            : `${file.name}: 圧縮に失敗しました`;
          processingErrors.push(errorMessage);
        }
      }

      setUploadedImages(prev => [...prev, ...results]);
      setErrors(processingErrors);
      
      return { images: results, errors: processingErrors };
    } finally {
      setIsUploading(false);
      setProgress(100);
    }
  }, [validateFiles, compressionOptions, onProgress]);

  const uploadSingleImage = useCallback(async (file: File): Promise<CompressedImage | null> => {
    const result = await uploadImages([file]);
    return result.images[0] || null;
  }, [uploadImages]);

  const removeImage = useCallback((index: number) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
  }, []);

  const clearImages = useCallback(() => {
    setUploadedImages([]);
    setErrors([]);
    setProgress(0);
  }, []);

  const replaceImage = useCallback(async (index: number, file: File): Promise<boolean> => {
    try {
      const compressed = await compressImage(file, compressionOptions);
      setUploadedImages(prev => {
        const updated = [...prev];
        updated[index] = compressed;
        return updated;
      });
      return true;
    } catch (error) {
      const errorMessage = error instanceof Error 
        ? error.message 
        : '画像の置き換えに失敗しました';
      setErrors(prev => [...prev, errorMessage]);
      return false;
    }
  }, [compressionOptions]);

  return {
    uploadImages,
    uploadSingleImage,
    uploadedImages,
    removeImage,
    clearImages,
    replaceImage,
    isUploading,
    errors,
    progress,
  };
}

// ドラッグ&ドロップ対応フック
export function useImageDropzone(
  onDrop: (files: File[]) => void
) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const target = e.target as HTMLElement;
    const relatedTarget = e.relatedTarget as HTMLElement;
    
    if (!target.contains(relatedTarget)) {
      setIsDragging(false);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files).filter(file => 
      file.type.startsWith('image/')
    );

    if (files.length > 0) {
      onDrop(files);
    }
  }, [onDrop]);

  const dropzoneProps = {
    onDragEnter: handleDragEnter,
    onDragLeave: handleDragLeave,
    onDragOver: handleDragOver,
    onDrop: handleDrop,
  };

  return {
    isDragging,
    dropzoneProps,
  };
}