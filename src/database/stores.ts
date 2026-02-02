import { type SQLiteDatabase } from 'expo-sqlite';

export interface Store {
  id: number;
  code: string;
  name: string;
  address: string | null;
  created_at: string;
  updated_at: string;
}

export async function getAllStores(db: SQLiteDatabase): Promise<Store[]> {
  return db.getAllAsync<Store>('SELECT * FROM stores ORDER BY name');
}

export async function getStoreById(db: SQLiteDatabase, id: number): Promise<Store | null> {
  return db.getFirstAsync<Store>('SELECT * FROM stores WHERE id = ?', id);
}

export async function createStore(db: SQLiteDatabase, code: string, name: string, address?: string) {
  return db.runAsync(
    'INSERT INTO stores (code, name, address) VALUES (?, ?, ?)',
    code, name, address ?? null
  );
}

export async function updateStore(db: SQLiteDatabase, id: number, code: string, name: string, address?: string) {
  return db.runAsync(
    "UPDATE stores SET code = ?, name = ?, address = ?, updated_at = datetime('now') WHERE id = ?",
    code, name, address ?? null, id
  );
}

export async function deleteStore(db: SQLiteDatabase, id: number) {
  return db.runAsync('DELETE FROM stores WHERE id = ?', id);
}
