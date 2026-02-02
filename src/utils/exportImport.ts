import { type SQLiteDatabase } from 'expo-sqlite';
import { File, Paths } from 'expo-file-system';
import { shareAsync } from 'expo-sharing';

interface ExportData {
  version: number;
  exported_at: string;
  stores: any[];
  products: any[];
  store_products: any[];
  settings: any[];
  shopping_lists?: any[];
  shopping_list_items?: any[];
}

export async function exportData(db: SQLiteDatabase): Promise<void> {
  const stores = await db.getAllAsync('SELECT * FROM stores');
  const products = await db.getAllAsync('SELECT * FROM products');
  const storeProducts = await db.getAllAsync('SELECT * FROM store_products');
  const settings = await db.getAllAsync('SELECT * FROM settings');
  const shoppingLists = await db.getAllAsync('SELECT * FROM shopping_lists');
  const shoppingListItems = await db.getAllAsync('SELECT * FROM shopping_list_items');

  const data: ExportData = {
    version: 1,
    exported_at: new Date().toISOString(),
    stores,
    products,
    store_products: storeProducts,
    settings,
    shopping_lists: shoppingLists,
    shopping_list_items: shoppingListItems,
  };

  const json = JSON.stringify(data, null, 2);
  const file = new File(Paths.cache, 'micanasta_export.json');
  file.write(json);
  await shareAsync(file.uri, { mimeType: 'application/json' });
}

export async function importData(db: SQLiteDatabase): Promise<{ imported: boolean; message: string }> {
  const picked = await File.pickFileAsync(undefined, 'application/json');
  if (!picked) {
    return { imported: false, message: 'Importación cancelada' };
  }

  const file = Array.isArray(picked) ? picked[0] : picked;
  const content = await file.text();
  let data: ExportData;

  try {
    data = JSON.parse(content);
  } catch {
    return { imported: false, message: 'Archivo JSON inválido' };
  }

  if (!data.version || !data.stores || !data.products) {
    return { imported: false, message: 'Formato de archivo no reconocido' };
  }

  // Merge stores by code
  for (const store of data.stores) {
    const existing = await db.getFirstAsync<{ id: number; updated_at: string }>(
      'SELECT id, updated_at FROM stores WHERE code = ?', store.code
    );
    if (existing) {
      if (store.updated_at > existing.updated_at) {
        await db.runAsync(
          'UPDATE stores SET name = ?, address = ?, updated_at = ? WHERE id = ?',
          store.name, store.address, store.updated_at, existing.id
        );
      }
    } else {
      await db.runAsync(
        'INSERT INTO stores (code, name, address, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
        store.code, store.name, store.address, store.created_at, store.updated_at
      );
    }
  }

  // Merge products by code
  for (const product of data.products) {
    const existing = await db.getFirstAsync<{ id: number; updated_at: string }>(
      'SELECT id, updated_at FROM products WHERE code = ?', product.code
    );
    if (existing) {
      if (product.updated_at > existing.updated_at) {
        await db.runAsync(
          'UPDATE products SET name = ?, unit = ?, updated_at = ? WHERE id = ?',
          product.name, product.unit, product.updated_at, existing.id
        );
      }
    } else {
      await db.runAsync(
        'INSERT INTO products (code, name, unit, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
        product.code, product.name, product.unit, product.created_at, product.updated_at
      );
    }
  }

  // Merge store_products by store_code + product_code
  for (const sp of data.store_products) {
    const importedStore = data.stores.find((s: any) => s.id === sp.store_id);
    const importedProduct = data.products.find((p: any) => p.id === sp.product_id);
    if (!importedStore || !importedProduct) continue;

    const localStore = await db.getFirstAsync<{ id: number }>(
      'SELECT id FROM stores WHERE code = ?', importedStore.code
    );
    const localProduct = await db.getFirstAsync<{ id: number }>(
      'SELECT id FROM products WHERE code = ?', importedProduct.code
    );
    if (!localStore || !localProduct) continue;

    const existing = await db.getFirstAsync<{ id: number; updated_at: string }>(
      'SELECT id, updated_at FROM store_products WHERE store_id = ? AND product_id = ?',
      localStore.id, localProduct.id
    );

    if (existing) {
      if (sp.updated_at > existing.updated_at) {
        await db.runAsync(
          'UPDATE store_products SET price_bs = ?, price_usd = ?, updated_at = ? WHERE id = ?',
          sp.price_bs, sp.price_usd, sp.updated_at, existing.id
        );
      }
    } else {
      await db.runAsync(
        'INSERT INTO store_products (store_id, product_id, price_bs, price_usd, updated_at) VALUES (?, ?, ?, ?, ?)',
        localStore.id, localProduct.id, sp.price_bs, sp.price_usd, sp.updated_at
      );
    }
  }

  // Merge settings
  if (data.settings) {
    for (const s of data.settings) {
      await db.runAsync(
        'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
        s.key, s.value
      );
    }
  }

  // Merge shopping_lists
  if (data.shopping_lists) {
    for (const list of data.shopping_lists) {
      const existing = await db.getFirstAsync<{ id: number }>(
        'SELECT id FROM shopping_lists WHERE name = ?', list.name
      );
      if (!existing) {
        await db.runAsync(
          'INSERT INTO shopping_lists (name, created_at, updated_at) VALUES (?, ?, ?)',
          list.name, list.created_at, list.updated_at
        );
      }
    }
  }

  // Merge shopping_list_items
  if (data.shopping_list_items && data.shopping_lists) {
    for (const sli of data.shopping_list_items) {
      const importedList = data.shopping_lists.find((l: any) => l.id === sli.list_id);
      const importedProduct = data.products.find((p: any) => p.id === sli.product_id);
      if (!importedList || !importedProduct) continue;

      const localList = await db.getFirstAsync<{ id: number }>(
        'SELECT id FROM shopping_lists WHERE name = ?', importedList.name
      );
      const localProduct = await db.getFirstAsync<{ id: number }>(
        'SELECT id FROM products WHERE code = ?', importedProduct.code
      );
      if (!localList || !localProduct) continue;

      await db.runAsync(
        'INSERT OR IGNORE INTO shopping_list_items (list_id, product_id) VALUES (?, ?)',
        localList.id, localProduct.id
      );
    }
  }

  return { imported: true, message: 'Datos importados correctamente' };
}
