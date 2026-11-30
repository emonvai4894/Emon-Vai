import { BLUEPRINT_LIMITS } from '../types/gamer';

export function normalizeUsername(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9_-]/g, '');
}

export function isValidUsername(username: string): boolean {
  return (
    username.length >= BLUEPRINT_LIMITS.usernameMin &&
    username.length <= BLUEPRINT_LIMITS.usernameMax &&
    BLUEPRINT_LIMITS.usernamePattern.test(username)
  );
}

export function isValidSafeExternalUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > BLUEPRINT_LIMITS.urlMax) return false;
  if (!BLUEPRINT_LIMITS.urlPattern.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidSafeMediaSrc(src: string): boolean {
  if (!src) return false;
  if (src.startsWith('/src/assets/') || src.startsWith('/assets/')) return true;
  if (src.startsWith('https://') || src.startsWith('http://')) return true;
  if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(src)) return true;
  return false;
}

export function clampString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function extractUsernameFromSearchOrUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  try {
    if (trimmed.includes('://') || trimmed.includes('gamerbio.com')) {
      const withProto = trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
      const url = new URL(withProto);
      const segments = url.pathname.split('/').filter(Boolean);
      const last = segments[segments.length - 1] || '';
      return normalizeUsername(last);
    }
  } catch {
    // Fall back to direct string normalization
  }
  return normalizeUsername(trimmed);
}

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export async function compressImageFile(
  file: File,
  options: { maxWidth: number; maxHeight: number; maxBytes: number; quality?: number }
): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Please upload a JPG, PNG, or WebP image file.');
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error('Image file must be smaller than 8 MB.');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Invalid image file.'));
    image.src = dataUrl;
  });

  const ratio = Math.min(options.maxWidth / img.width, options.maxHeight / img.height, 1);
  const targetW = Math.max(1, Math.round(img.width * ratio));
  const targetH = Math.max(1, Math.round(img.height * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Image processing is unavailable in this browser.');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);

  let quality = options.quality ?? 0.84;
  let output = canvas.toDataURL('image/jpeg', quality);
  while (output.length > options.maxBytes && quality > 0.35) {
    quality -= 0.1;
    output = canvas.toDataURL('image/jpeg', quality);
  }

  if (output.length > options.maxBytes) {
    throw new Error('Image is still too large after compression. Try a simpler image.');
  }
  return output;
}

export function formatFirestoreDate(value: unknown): string {
  if (!value) return 'Recently';
  try {
    if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
      return (value as { toDate: () => Date }).toDate().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }
    if (typeof value === 'string' || typeof value === 'number') {
      const d = new Date(value);
      if (!Number.isNaN(d.getTime())) {
        return d.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });
      }
    }
  } catch {
    return 'Recently';
  }
  return 'Recently';
}
