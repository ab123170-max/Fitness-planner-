import { ExerciseMediaEntry } from '../data/exerciseMedia';

export const MEDIA_CACHE_NAME = 'fitbro-exercise-media-v1';

export function isCacheStorageSupported(): boolean {
  return typeof window !== 'undefined' && 'caches' in window;
}

export function getExerciseMediaUrls(
  entry: ExerciseMediaEntry,
  includeAllVideos = false
): string[] {
  const urls: string[] = [];
  if (entry.videos && entry.videos.length > 0) {
    if (includeAllVideos) {
      entry.videos.forEach((v) => urls.push(v.url));
    } else {
      urls.push(entry.videos[0].url);
    }
  }
  if (entry.gifUrl) {
    urls.push(entry.gifUrl);
  }
  if (entry.photos.startUrl) {
    urls.push(entry.photos.startUrl);
  }
  if (entry.photos.peakUrl) {
    urls.push(entry.photos.peakUrl);
  }
  return Array.from(new Set(urls));
}

async function fetchAndStoreUrl(cache: Cache, url: string): Promise<boolean> {
  try {
    const existing = await cache.match(url);
    if (existing) return true;

    const needsNoCors = url.includes('wger.de');
    const response = await fetch(url, {
      mode: needsNoCors ? 'no-cors' : 'cors',
      credentials: 'omit',
    });

    if (response.ok || response.type === 'opaque') {
      await cache.put(url, response);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function isExerciseMediaCached(entry: ExerciseMediaEntry): Promise<boolean> {
  if (!isCacheStorageSupported()) return false;
  try {
    const cache = await caches.open(MEDIA_CACHE_NAME);
    const primaryUrl =
      entry.videos?.[0]?.url || entry.gifUrl || entry.photos.startUrl;
    if (!primaryUrl) return false;
    const match = await cache.match(primaryUrl);
    return Boolean(match);
  } catch {
    return false;
  }
}

export async function cacheExerciseMedia(
  entry: ExerciseMediaEntry,
  includeAllVideos = false
): Promise<boolean> {
  if (!isCacheStorageSupported()) return false;
  try {
    const cache = await caches.open(MEDIA_CACHE_NAME);
    const urls = getExerciseMediaUrls(entry, includeAllVideos);
    const results = await Promise.all(urls.map((u) => fetchAndStoreUrl(cache, u)));
    return results.some(Boolean);
  } catch {
    return false;
  }
}

export async function removeCachedExerciseMedia(entry: ExerciseMediaEntry): Promise<void> {
  if (!isCacheStorageSupported()) return;
  try {
    const cache = await caches.open(MEDIA_CACHE_NAME);
    const urls = getExerciseMediaUrls(entry, true);
    await Promise.all(urls.map((u) => cache.delete(u)));
  } catch {
    // Ignore cache delete errors
  }
}
