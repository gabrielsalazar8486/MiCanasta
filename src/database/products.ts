import { type SQLiteDatabase } from 'expo-sqlite';

export interface Product {
  id: number;
  code: string;
  name: string;
  unit: string;
  estimated_price_bs: number | null;
  estimated_price_usd: number | null;
  created_at: string;
  updated_at: string;
}

export async function getAllProducts(db: SQLiteDatabase): Promise<Product[]> {
  return db.getAllAsync<Product>('SELECT * FROM products ORDER BY name');
}

export async function getProductById(db: SQLiteDatabase, id: number): Promise<Product | null> {
  return db.getFirstAsync<Product>('SELECT * FROM products WHERE id = ?', id);
}

export async function createProduct(db: SQLiteDatabase, code: string, name: string, unit: string, estimatedPriceBs?: number, estimatedPriceUsd?: number) {
  return db.runAsync(
    'INSERT INTO products (code, name, unit, estimated_price_bs, estimated_price_usd) VALUES (?, ?, ?, ?, ?)',
    code, name, unit, estimatedPriceBs ?? null, estimatedPriceUsd ?? null
  );
}

export async function updateProduct(db: SQLiteDatabase, id: number, code: string, name: string, unit: string, estimatedPriceBs?: number, estimatedPriceUsd?: number) {
  return db.runAsync(
    "UPDATE products SET code = ?, name = ?, unit = ?, estimated_price_bs = ?, estimated_price_usd = ?, updated_at = datetime('now') WHERE id = ?",
    code, name, unit, estimatedPriceBs ?? null, estimatedPriceUsd ?? null, id
  );
}

export async function deleteProduct(db: SQLiteDatabase, id: number) {
  return db.runAsync('DELETE FROM products WHERE id = ?', id);
}
