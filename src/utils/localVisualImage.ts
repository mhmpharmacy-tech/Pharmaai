import { differenceHash } from './localVisualFingerprint';

export async function fingerprintLocalImage(file: Blob): Promise<string> {
  if (!['image/png','image/jpeg','image/webp'].includes(file.type) || !file.size || file.size > 10 * 1024 * 1024) {
    throw new Error('INVALID_IMAGE');
  }
  const bitmap = await createImageBitmap(file);
  try {
    if (!bitmap.width || !bitmap.height || bitmap.width * bitmap.height > 24000000) throw new Error('INVALID_IMAGE_DIMENSIONS');
    const canvas = document.createElement('canvas');
    canvas.width = 9;
    canvas.height = 8;
    const context = canvas.getContext('2d', {willReadFrequently:true});
    if (!context) throw new Error('CANVAS_UNAVAILABLE');
    context.fillStyle = '#ffffff';
    context.fillRect(0,0,9,8);
    context.drawImage(bitmap,0,0,9,8);
    const rgba = context.getImageData(0,0,9,8).data;
    const gray = new Uint8Array(72);
    for (let i=0;i<72;i++) gray[i] = Math.round(0.299*rgba[i*4]+0.587*rgba[i*4+1]+0.114*rgba[i*4+2]);
    return differenceHash(gray);
  } finally {
    bitmap.close();
  }
}
