import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { ContentError } from './content-model.mjs';

export const PHOTO_INPUT_BYTES = 2 * 1024 * 1024;
export const PHOTO_JSON_BYTES = 3 * 1024 * 1024;
export const PHOTO_OUTPUT_BYTES = 384 * 1024;
export const PHOTO_ID_PATTERN = '[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}';
const reference = new RegExp(`^/api/public/photos/(${PHOTO_ID_PATTERN})$`);
let processing = 0;
export const photoUrl = id => `/api/public/photos/${id}`;
export function managedPhotoId(url) {
  if (typeof url !== 'string') return null;
  const match = reference.exec(url);
  if (url.startsWith('/api/public/photos') && !match) throw new ContentError(400, 'INVALID_PHOTO_REFERENCE', 'Use a photo returned by the upload service.');
  return match?.[1] || null;
}
/** Decode pixels, reject active/animated content, auto-orient, resize, strip metadata and re-encode. Never write files. */
export async function normalizePhoto(dataUrl) {
  if (typeof dataUrl !== 'string' || dataUrl.length > Math.ceil(PHOTO_INPUT_BYTES / 3) * 4 + 64) throw new ContentError(413, 'PHOTO_TOO_LARGE', 'Choose a photo smaller than 2 MB after compression.');
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl);
  if (!match || match[2].length % 4) throw new ContentError(400, 'INVALID_PHOTO', 'Choose a valid JPEG, PNG or WebP photo.');
  const bytes = Buffer.from(match[2], 'base64');
  if (!bytes.length || bytes.length > PHOTO_INPUT_BYTES || bytes.toString('base64') !== match[2]) throw new ContentError(400, 'INVALID_PHOTO', 'The photo encoding is invalid.');
  if (processing >= 2) throw new ContentError(429, 'PHOTO_BUSY', 'Other photos are processing. Please try again shortly.');
  processing++;
  try {
    const input = sharp(bytes, { limitInputPixels: 16000000, failOn: 'warning' });
    const metadata = await input.metadata();
    if (metadata.format !== match[1] || (metadata.pages || 1) !== 1) throw new Error('Unsupported image');
    let output = await input.rotate().resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
    if (output.data.length > PHOTO_OUTPUT_BYTES) output = await sharp(bytes, { limitInputPixels: 16000000 }).rotate().resize({ width: 900, height: 900, fit: 'inside', withoutEnlargement: true }).webp({ quality: 65 }).toBuffer({ resolveWithObject: true });
    if (output.data.length > PHOTO_OUTPUT_BYTES) throw new ContentError(413, 'PHOTO_TOO_LARGE', 'This photo could not be compressed enough. Choose a smaller image.');
    return { content_type: 'image/webp', data_url: 'data:image/webp;base64,' + output.data.toString('base64'), size_bytes: output.data.length, width: output.info.width, height: output.info.height, sha256: createHash('sha256').update(output.data).digest('hex') };
  } catch (error) {
    if (error instanceof ContentError) throw error;
    throw new ContentError(400, 'INVALID_PHOTO', 'The image could not be decoded. Choose a non-animated JPEG, PNG or WebP photo up to 16 megapixels.');
  } finally { processing--; }
}
export function sendPhoto(res, photo, method = 'GET') {
  const bytes = Buffer.from(photo.data_url.split(',')[1], 'base64');
  res.writeHead(200, { 'Content-Type': 'image/webp', 'Content-Length': bytes.length, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Cross-Origin-Resource-Policy': 'same-origin', 'Content-Security-Policy': "default-src 'none'; sandbox" });
  res.end(method === 'HEAD' ? undefined : bytes);
}
