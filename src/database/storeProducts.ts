import { type SQLiteDatabase } from 'expo-sqlite';

export interface StoreProduct {
  id: number;
  store_id: number;
  product_id: number;
  price_bs: number;
  price_usd: number;
  updated_at: string;
}

export interface StoreProductWithDetails extends StoreProduct {
  product_name: string;
  product_unit: string;
  product_code: string;
}

export interface PriceComparison {
  store_id: number;
  store_name: string;
  store_code: string;
  price_bs: number;
  price_usd: number;
  updated_at: string;
}

export async function getStoreProducts(db: SQLiteDatabase, storeId: number): Promise<StoreProductWithDetails[]> {
  return db.getAllAsync<StoreProductWithDetails>(
    `SELECT sp.*, p.name as product_name, p.unit as product_unit, p.code as product_code
     FROM store_products sp
     JOIN products p ON p.id = sp.product_id
     WHERE sp.store_id = ?
     ORDER BY p.name`,
    storeId
  );
}

export async function upsertStoreProduct(db: SQLiteDatabase, storeId: number, productId: number, priceBs: number, priceUsd: number) {
  return db.runAsync(
    `INSERT INTO store_products (store_id, product_id, price_bs, price_usd)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(store_id, product_id)
     DO UPDATE SET price_bs = excluded.price_bs, price_usd = excluded.price_usd, updated_at = datetime('now')`,
    storeId, productId, priceBs, priceUsd
  );
}

export async function updateAllPricesBsByRate(db: SQLiteDatabase, newRate: number) {
  return db.runAsync(`UPDATE store_products SET price_bs = price_usd * ?`, newRate);
}

export async function deleteStoreProduct(db: SQLiteDatabase, id: number) {
  return db.runAsync('DELETE FROM store_products WHERE id = ?', id);
}

export async function getPriceComparisons(db: SQLiteDatabase, productId: number): Promise<PriceComparison[]> {
  return db.getAllAsync<PriceComparison>(
    `SELECT sp.store_id, s.name as store_name, s.code as store_code, sp.price_bs, sp.price_usd, sp.updated_at
     FROM store_products sp
     JOIN stores s ON s.id = sp.store_id
     WHERE sp.product_id = ?
     ORDER BY sp.price_bs ASC`,
    productId
  );
}
