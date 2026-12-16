import { contentRequest } from './content-api';
export const MAX_PHOTO_FILE_BYTES = 12 * 1024 * 1024;
const MAX_COMPRESSED_BYTES = 2 * 1024 * 1024;
export function validatePhotoFile(file: Pick<File, 'type' | 'size'>) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Choose a JPEG, PNG or WebP photo.');
  if (!file.size || file.size > MAX_PHOTO_FILE_BYTES) throw new Error('Choose a non-empty photo smaller than 12 MB.');
}
/** File remains in memory; only a compressed image is sent. The server independently validates all pixels. */
export async function preparePhoto(file: File): Promise<string> {
  validatePhotoFile(file);
  const bitmap = await createImageBitmap(file);
  try {
    if (bitmap.width * bitmap.height > 16000000) throw new Error('Choose a photo up to 16 megapixels.');
    const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Photo processing is unavailable in this browser.');
    context.fillStyle = '#ffffff'; context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error('Unable to compress this photo.')), 'image/jpeg', 0.85));
    if (blob.size > MAX_COMPRESSED_BYTES) throw new Error('Choose a smaller photo; the compressed image must be under 2 MB.');
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error('Unable to read this photo.')); reader.readAsDataURL(blob);
    });
  } finally { bitmap.close(); }
}
export interface PhotoReceipt { id: string; url: string; width: number; height: number; size_bytes: number }
export async function uploadPhoto(dataUrl: string) {
  const response = await contentRequest<{ data: PhotoReceipt }>('/api/admin/photos', 'POST', { data_url: dataUrl });
  return response.data;
}
export function adminPhotoSource(image?: string) {
  return image?.startsWith('/api/public/photos/') ? image.replace('/api/public/photos/', '/api/admin/photos/') : image;
}
