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

export class LocalStorageRepository<T extends EntityWithId>
  implements DataRepository<T>
{
  constructor(
    private readonly storageKey: string,
    private readonly seedData: T[]
  ) {}

  getAll(): T[] {
    return readRepoValue<T[]>(this.storageKey, this.seedData);
  }

  saveAll(items: T[]): void {
    writeRepoValue<T[]>(this.storageKey, items);
  }

  getById(id: string): T | undefined {
    return this.getAll().find((item) => item.id === id);
  }

  insert(item: T): T {
    const next = [item, ...this.getAll()];
    this.saveAll(next);
    return item;
  }

  update(id: string, updater: (prev: T) => T): T | undefined {
    let updatedItem: T | undefined;
    const next = this.getAll().map((item) => {
      if (item.id !== id) return item;
      updatedItem = updater(item);
      return updatedItem;
    });
    if (updatedItem) {
      this.saveAll(next);
    }
    return updatedItem;
  }

  remove(id: string): boolean {
    const current = this.getAll();
    const next = current.filter((item) => item.id !== id);
    if (next.length === current.length) return false;
    this.saveAll(next);
    return true;
  }

  reset(): void {
    this.saveAll(this.seedData);
  }
}
