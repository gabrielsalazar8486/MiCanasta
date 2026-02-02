import { type SQLiteDatabase } from 'expo-sqlite';

export interface ShoppingList {
  id: number;
  name: string;
  budget_bs: number | null;
  budget_usd: number | null;
  created_at: string;
  updated_at: string;
}

export interface ShoppingListItem {
  product_id: number;
  product_name: string;
  product_unit: string;
  quantity: number;
  purchased: number;
  best_price_bs: number | null;
  best_price_usd: number | null;
  best_store_name: string | null;
  estimated_price_bs: number | null;
  estimated_price_usd: number | null;
}

export async function getAllShoppingLists(db: SQLiteDatabase): Promise<ShoppingList[]> {
  return db.getAllAsync<ShoppingList>('SELECT * FROM shopping_lists ORDER BY updated_at DESC');
}

export async function createShoppingList(db: SQLiteDatabase, name: string, budgetBs?: number, budgetUsd?: number) {
  return db.runAsync('INSERT INTO shopping_lists (name, budget_bs, budget_usd) VALUES (?, ?, ?)', name, budgetBs ?? null, budgetUsd ?? null);
}

export async function updateShoppingList(db: SQLiteDatabase, id: number, name: string, budgetBs?: number, budgetUsd?: number) {
  return db.runAsync("UPDATE shopping_lists SET name = ?, budget_bs = ?, budget_usd = ?, updated_at = datetime('now') WHERE id = ?", name, budgetBs ?? null, budgetUsd ?? null, id);
}

export async function deleteShoppingList(db: SQLiteDatabase, id: number) {
  return db.runAsync('DELETE FROM shopping_lists WHERE id = ?', id);
}

export async function getShoppingListItems(db: SQLiteDatabase, listId: number): Promise<ShoppingListItem[]> {
  return db.getAllAsync<ShoppingListItem>(
    `SELECT
       sli.product_id,
       p.name as product_name,
       p.unit as product_unit,
       sli.quantity,
       sli.purchased,
       p.estimated_price_bs,
       p.estimated_price_usd,
       sp_best.price_bs as best_price_bs,
       sp_best.price_usd as best_price_usd,
       s_best.name as best_store_name
     FROM shopping_list_items sli
     JOIN products p ON p.id = sli.product_id
     LEFT JOIN store_products sp_best ON sp_best.product_id = sli.product_id
       AND sp_best.price_bs = (
         SELECT MIN(sp2.price_bs) FROM store_products sp2 WHERE sp2.product_id = sli.product_id
       )
     LEFT JOIN stores s_best ON s_best.id = sp_best.store_id
     WHERE sli.list_id = ?
     GROUP BY sli.product_id
     ORDER BY sli.purchased ASC, p.name`,
    listId
  );
}

export async function addItemToList(db: SQLiteDatabase, listId: number, productId: number) {
  return db.runAsync(
    'INSERT OR IGNORE INTO shopping_list_items (list_id, product_id, quantity, purchased) VALUES (?, ?, 1, 0)',
    listId, productId
  );
}

export async function removeItemFromList(db: SQLiteDatabase, listId: number, productId: number) {
  return db.runAsync(
    'DELETE FROM shopping_list_items WHERE list_id = ? AND product_id = ?',
    listId, productId
  );
}

export async function updateItemQuantity(db: SQLiteDatabase, listId: number, productId: number, quantity: number) {
  return db.runAsync(
    'UPDATE shopping_list_items SET quantity = ? WHERE list_id = ? AND product_id = ?',
    quantity, listId, productId
  );
}

export async function toggleItemPurchased(db: SQLiteDatabase, listId: number, productId: number, purchased: boolean) {
  return db.runAsync(
    'UPDATE shopping_list_items SET purchased = ? WHERE list_id = ? AND product_id = ?',
    purchased ? 1 : 0, listId, productId
  );
}

export async function getListItemProductIds(db: SQLiteDatabase, listId: number): Promise<number[]> {
  const rows = await db.getAllAsync<{ product_id: number }>(
    'SELECT product_id FROM shopping_list_items WHERE list_id = ?', listId
  );
  return rows.map(r => r.product_id);
}
