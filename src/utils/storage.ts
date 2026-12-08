import { PortfolioData } from '../types';
import { DEFAULT_PORTFOLIO } from '../data/defaultPortfolio';
import {
  isSupabaseConfigured,
  MEDIA_BUCKET,
  PORTFOLIO_ROW_ID,
  PORTFOLIO_TABLE,
  supabase,
} from '../lib/supabase';

const DB_NAME = 'xe_va_ong_kinh_db';
const DB_VERSION = 1;
const STORE_NAME = 'portfolio_store';
const DATA_KEY = 'portfolio_v1';
const LOCAL_FALLBACK_KEY = 'xe_va_ong_kinh_portfolio_v1';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB not supported'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveLocal(data: PortfolioData): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(data, DATA_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(data));
    } catch {
      // storage full
    }
  }
}

export async function loadPortfolio(): Promise<PortfolioData> {
  // 1. Prefer Supabase cloud database when configured
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from(PORTFOLIO_TABLE)
        .select('data')
        .eq('id', PORTFOLIO_ROW_ID)
        .maybeSingle();

      if (!error && data?.data) {
        const remote = data.data as PortfolioData;
        if (remote.site && Array.isArray(remote.projects) && Array.isArray(remote.team)) {
          await saveLocal(remote);
          return remote;
        }
      }
    } catch {
      // fall through to local cache
    }
  }

  // 2. Local IndexedDB cache / standalone mode
  try {
    const db = await openDB();
    const data = await new Promise<PortfolioData | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(DATA_KEY);
      req.onsuccess = () => resolve(req.result as PortfolioData | undefined);
      req.onerror = () => reject(req.error);
    });
    if (data && data.site && Array.isArray(data.projects) && Array.isArray(data.team)) {
      return data;
    }
  } catch {
    // fallback to localStorage
  }

  try {
    const raw = localStorage.getItem(LOCAL_FALLBACK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PortfolioData;
      if (parsed && parsed.site && Array.isArray(parsed.projects)) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }

  return structuredClone(DEFAULT_PORTFOLIO);
}

export async function savePortfolio(data: PortfolioData): Promise<{ ok: boolean; error?: string }> {
  await saveLocal(data);

  if (isSupabaseConfigured && supabase) {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return { ok: false, error: 'Chưa đăng nhập tài khoản Admin' };
    }

    const { error } = await supabase.from(PORTFOLIO_TABLE).upsert({
      id: PORTFOLIO_ROW_ID,
      data,
      updated_at: new Date().toISOString(),
      updated_by: session.user.email || session.user.id,
    });

    if (error) {
      return { ok: false, error: error.message };
    }
  }

  return { ok: true };
}

export async function resetPortfolioStorage(): Promise<PortfolioData> {
  const fresh = structuredClone(DEFAULT_PORTFOLIO);
  await savePortfolio(fresh);
  try {
    localStorage.removeItem(LOCAL_FALLBACK_KEY);
  } catch {
    // ignore
  }
  return fresh;
}

function resizeImageToBlob(file: File, maxDimension = 1920): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh'));
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (blob) resolve(blob);
            else resolve(file);
          },
          'image/jpeg',
          0.86
        );
      };
      img.onerror = () => resolve(file);
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Reads an image File and returns an optimized Data URL (local fallback)
 */
export function readImageFile(file: File, maxDimension = 1920): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh'));
    reader.onload = () => {
      const result = reader.result as string;
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width <= maxDimension && height <= maxDimension) {
          resolve(result);
          return;
        }
        const ratio = Math.min(maxDimension / width, maxDimension / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Uploads an image to Supabase Storage (when configured & logged in) and returns its public CDN URL.
 * Falls back to an optimized Data URL in local preview mode.
 */
export async function uploadPortfolioImage(file: File, maxDimension = 1920): Promise<string> {
  if (isSupabaseConfigured && supabase) {
    try {
      const blob = await resizeImageToBlob(file, maxDimension);
      const filePath = `uploads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
      const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(filePath, blob, {
        contentType: 'image/jpeg',
        cacheControl: '31536000',
        upsert: false,
      });
      if (!error) {
        const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(filePath);
        if (data?.publicUrl) {
          return data.publicUrl;
        }
      }
    } catch {
      // fall back to local Data URL
    }
  }
  return readImageFile(file, maxDimension);
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
