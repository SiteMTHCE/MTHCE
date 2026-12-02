const ALLOWED_INPUT_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_RAW_BYTES = 12 * 1024 * 1024; // 12 MB raw pre-optimization cap
const MAX_DIMENSION = 1600;
const TARGET_MAX_OUTPUT_BYTES = 2.4 * 1024 * 1024;

export interface OptimizedImageOutput {
  file: File;
  originalSizeKb: number;
  optimizedSizeKb: number;
  width: number;
  height: number;
}

export async function optimizeImageBeforeUpload(
  inputFile: File,
  maxWidth = MAX_DIMENSION,
): Promise<OptimizedImageOutput> {
  if (!ALLOWED_INPUT_TYPES.has(inputFile.type)) {
    throw new Error('Please choose a JPEG, PNG, or WebP image file.');
  }

  if (inputFile.size > MAX_RAW_BYTES) {
    throw new Error('Selected file is larger than 12 MB.');
  }

  const bitmapUrl = URL.createObjectURL(inputFile);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error('Could not decode selected image.'));
      element.src = bitmapUrl;
    });

    const scale = Math.min(1, maxWidth / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas is unavailable for image optimization.');
    }

    ctx.drawImage(img, 0, 0, width, height);

    const convertToBlob = (type: string, quality: number) =>
      new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

    let blob = await convertToBlob('image/webp', 0.84);
    let outputExt = 'webp';
    let outputMime = 'image/webp';

    if (!blob || blob.type !== 'image/webp') {
      blob = await convertToBlob('image/jpeg', 0.85);
      outputExt = 'jpg';
      outputMime = 'image/jpeg';
    }

    if (!blob) {
      throw new Error('Failed to encode optimized image.');
    }

    if (blob.size > TARGET_MAX_OUTPUT_BYTES) {
      const tighter = await convertToBlob(outputMime, 0.7);
      if (tighter && tighter.size < blob.size) {
        blob = tighter;
      }
    }

    if (blob.size > 2.5 * 1024 * 1024) {
      throw new Error('Optimized image still exceeds 2.5 MB. Please select a smaller image.');
    }

    const baseName = inputFile.name.replace(/\.[^.]+$/, '') || 'asset';
    const optimizedFile = new File([blob], `${baseName}.${outputExt}`, {type: outputMime});

    return {
      file: optimizedFile,
      originalSizeKb: Math.round(inputFile.size / 1024),
      optimizedSizeKb: Math.max(1, Math.round(optimizedFile.size / 1024)),
      width,
      height,
    };
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}
