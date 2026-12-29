export const MIN_STORY_WORDS = 38;
export const USERNAME_MIN = 2;
export const USERNAME_MAX = 30;
export const BIO_MAX = 180;
export const TITLE_MIN = 3;
export const TITLE_MAX = 90;
export const ROLE_MIN = 2;
export const ROLE_MAX = 90;
export const QUOTE_MIN = 5;
export const QUOTE_MAX = 220;
export const BODY_MIN_CHARS = 75;
export const BODY_MAX_CHARS = 4000;
export const MEDIA_URL_MAX = 500;

export const USERNAME_REGEX = /^[a-zA-Z0-9_.-]{2,30}$/;
export const MEDIA_URL_REGEX = /^(https:\/\/|\/assets\/|\/api\/uploads\/).+/;

export const PRESET_PORTRAITS = [
  { label: 'Lunar Astronaut', url: '/assets/stories/melker-story-01.webp' },
  { label: 'Executive Agent', url: '/assets/stories/melker-story-02.webp' },
  { label: 'Brownie Founder', url: '/assets/stories/melker-story-03.webp' },
  { label: 'Frontier Sheriff', url: '/assets/stories/melker-story-04.webp' },
  { label: 'Meeting Director', url: '/assets/stories/melker-story-05.webp' },
  { label: 'Podium Politician', url: '/assets/stories/melker-story-06.webp' },
  { label: 'Coastal Trader', url: '/assets/stories/melker-story-07.webp' },
  { label: 'Orbital CEO', url: '/assets/stories/melker-story-08.webp' },
  { label: 'Boardroom Strategy', url: '/assets/stories/melker-story-09.webp' },
  { label: 'Snack Capitalist', url: '/assets/stories/melker-story-10.webp' },
  { label: 'Western Baron', url: '/assets/stories/melker-story-11.webp' },
  { label: 'Global Elite', url: '/assets/stories/melker-story-12.webp' },
];

export function resolveMediaUrl(url: string): string {
  if (!url) return url;
  if (url.startsWith('/assets/')) {
    return `${import.meta.env.BASE_URL}${url.slice(1)}`;
  }
  return url;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function sanitizeSuggestedUsername(displayName?: string | null, email?: string | null): string {
  const raw = (displayName || email?.split('@')[0] || 'melker_legend')
    .replace(/\s+/g, '_')
    .replace(/[^a-zA-Z0-9_.-]/g, '')
    .slice(0, 24);
  if (raw.length >= 2) return raw;
  return 'melker_legend';
}

export async function compressImageToDataUrl(
  file: File,
  maxDimension = 960,
  quality = 0.84
): Promise<string> {
  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Could not read the selected image file.'));
      image.src = bitmapUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
    const targetWidth = Math.max(1, Math.round(img.width * scale));
    const targetHeight = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Image processing canvas is unavailable.');
    }
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    let dataUrl = canvas.toDataURL('image/webp', quality);
    if (!dataUrl.startsWith('data:image/webp')) {
      dataUrl = canvas.toDataURL('image/jpeg', quality);
    }
    if (dataUrl.length > 750_000) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.65);
    }
    return dataUrl;
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

export async function uploadImageFile(file: File, idToken: string): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file (PNG, JPG, or WebP).');
  }
  const dataUrl = await compressImageToDataUrl(file);
  let response: Response;
  try {
    response = await fetch('/api/uploads', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ dataUrl }),
    });
  } catch {
    throw new Error(
      'Direct file upload needs the app server (unavailable on static GitHub Pages). Use an https:// image URL or pick a preset portrait.'
    );
  }
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(
      'Direct file upload needs the app server (unavailable on static GitHub Pages). Use an https:// image URL or pick a preset portrait.'
    );
  }
  const result = (await response.json()) as { url?: string; error?: string };
  if (!response.ok || !result.url) {
    throw new Error(result.error || 'Image upload failed.');
  }
  return result.url;
}
