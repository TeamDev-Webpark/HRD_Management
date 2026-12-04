/**
 * Generic Repository abstraction for Frontend-to-Backend readiness.
 * Currently backed by browser localStorage + Mock seed data;
 * can be swapped to an API Repository (REST/GraphQL) without changing UI components.
 */

export interface EntityWithId {
  id: string;
}

export interface DataRepository<T extends EntityWithId> {
  getAll(): T[];
  saveAll(items: T[]): void;
  getById(id: string): T | undefined;
  insert(item: T): T;
  update(id: string, updater: (prev: T) => T): T | undefined;
  remove(id: string): boolean;
  reset(): void;
}

const SYNC_EVENT = "hrd-storage-sync";

export function notifyStorageSync(key: string): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: { key } }));
}

export function subscribeStorageSync(
  key: string,
  onSync: () => void
): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = (event: Event) => {
    const custom = event as CustomEvent<{ key?: string }>;
    if (!custom.detail?.key || custom.detail.key === key) {
      onSync();
    }
  };
  window.addEventListener(SYNC_EVENT, handler);
  return () => window.removeEventListener(SYNC_EVENT, handler);
}

export function readRepoValue<T>(
  storageKey: string,
  fallback: T,
  useStorage = true
): T {
  if (!useStorage || typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeRepoValue<T>(storageKey: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(value));
    notifyStorageSync(storageKey);
  } catch {
    // Ignore storage quota or serialization errors in demo mode
  }
}
