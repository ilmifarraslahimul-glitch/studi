/**
 * Companion IndexedDB ("BelajarkuExtendedDB") untuk data berukuran besar:
 * dokumen lokal, lampiran materi, kumpulan soal, soal, sesi latihan,
 * simulasi ujian, recycle bin, snapshot backup, dan cache.
 *
 * PENTING: Database lama "BelajarkuPhotosDB" (store "photos") TIDAK diubah
 * ataupun di-reset agar seluruh foto lama tetap 100% kompatibel.
 */

const EXTENDED_DB_NAME = 'BelajarkuExtendedDB';
const EXTENDED_DB_VERSION = 1;
const LEGACY_PHOTOS_DB_NAME = 'BelajarkuPhotosDB';

export const EXTENDED_STORES = [
  'documents',
  'practiceSets',
  'questions',
  'practiceSessions',
  'examSessions',
  'recycleBin',
  'snapshots',
  'migrationBackups',
  'kvStore',
] as const;

export type ExtendedStoreName = (typeof EXTENDED_STORES)[number];

let extDb: IDBDatabase | null = null;

export function initExtendedDB(): Promise<IDBDatabase | null> {
  if (extDb) return Promise.resolve(extDb);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(EXTENDED_DB_NAME, EXTENDED_DB_VERSION);
      req.onupgradeneeded = (e: IDBVersionChangeEvent) => {
        const database = (e.target as IDBOpenDBRequest).result;
        if (!database.objectStoreNames.contains('documents')) {
          const s = database.createObjectStore('documents', { keyPath: 'id' });
          s.createIndex('createdAt', 'createdAt', { unique: false });
        }
        if (!database.objectStoreNames.contains('practiceSets')) {
          const s = database.createObjectStore('practiceSets', { keyPath: 'practiceSetId' });
          s.createIndex('subtest', 'subtest', { unique: false });
        }
        if (!database.objectStoreNames.contains('questions')) {
          const s = database.createObjectStore('questions', { keyPath: 'questionId' });
          s.createIndex('practiceSetId', 'practiceSetId', { unique: false });
          s.createIndex('materialId', 'materialId', { unique: false });
          s.createIndex('subtest', 'subtest', { unique: false });
        }
        if (!database.objectStoreNames.contains('practiceSessions')) {
          const s = database.createObjectStore('practiceSessions', { keyPath: 'sessionId' });
          s.createIndex('date', 'date', { unique: false });
        }
        if (!database.objectStoreNames.contains('examSessions')) {
          const s = database.createObjectStore('examSessions', { keyPath: 'examSessionId' });
          s.createIndex('date', 'date', { unique: false });
        }
        if (!database.objectStoreNames.contains('recycleBin')) {
          const s = database.createObjectStore('recycleBin', { keyPath: 'deletedItemId' });
          s.createIndex('category', 'category', { unique: false });
          s.createIndex('deletedAt', 'deletedAt', { unique: false });
        }
        if (!database.objectStoreNames.contains('snapshots')) {
          const s = database.createObjectStore('snapshots', { keyPath: 'backupId' });
          s.createIndex('createdAt', 'createdAt', { unique: false });
        }
        if (!database.objectStoreNames.contains('migrationBackups')) {
          const s = database.createObjectStore('migrationBackups', { keyPath: 'id' });
          s.createIndex('createdAt', 'createdAt', { unique: false });
        }
        if (!database.objectStoreNames.contains('kvStore')) {
          database.createObjectStore('kvStore', { keyPath: 'key' });
        }
      };
      req.onsuccess = (e: Event) => {
        extDb = (e.target as IDBOpenDBRequest).result;
        resolve(extDb);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function idbPut<T = any>(storeName: ExtendedStoreName, value: T): Promise<boolean> {
  const database = await initExtendedDB();
  if (!database) return false;
  return new Promise((resolve) => {
    try {
      const tx = database.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(value);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function idbGet<T = any>(storeName: ExtendedStoreName, key: IDBValidKey): Promise<T | null> {
  const database = await initExtendedDB();
  if (!database) return null;
  return new Promise((resolve) => {
    try {
      const tx = database.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).get(key);
      req.onsuccess = () => resolve((req.result as T) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function idbGetAll<T = any>(storeName: ExtendedStoreName): Promise<T[]> {
  const database = await initExtendedDB();
  if (!database) return [];
  return new Promise((resolve) => {
    try {
      const tx = database.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve((req.result as T[]) || []);
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

export async function idbDelete(storeName: ExtendedStoreName, key: IDBValidKey): Promise<boolean> {
  const database = await initExtendedDB();
  if (!database) return false;
  return new Promise((resolve) => {
    try {
      const tx = database.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).delete(key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

/**
 * Inspeksi aman BelajarkuPhotosDB (tanpa mengubah atau mereset versi/skema lama).
 */
export function getAllLegacyPhotosMeta(): Promise<Array<{ id: number; data: any; createdAt?: any }>> {
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(LEGACY_PHOTOS_DB_NAME);
      req.onsuccess = (e: Event) => {
        const photoDb = (e.target as IDBOpenDBRequest).result;
        if (!photoDb.objectStoreNames.contains('photos')) {
          photoDb.close();
          return resolve([]);
        }
        const tx = photoDb.transaction('photos', 'readonly');
        const store = tx.objectStore('photos');
        const items: Array<{ id: number; data: any; createdAt?: any }> = [];
        const cursorReq = store.openCursor();
        cursorReq.onsuccess = (ce: Event) => {
          const cursor = (ce.target as IDBRequest<IDBCursorWithValue | null>).result;
          if (cursor) {
            items.push({
              id: Number(cursor.key),
              data: cursor.value?.data,
              createdAt: cursor.value?.createdAt,
            });
            cursor.continue();
          } else {
            photoDb.close();
            resolve(items);
          }
        };
        cursorReq.onerror = () => {
          photoDb.close();
          resolve([]);
        };
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}
