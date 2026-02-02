import { type SQLiteDatabase } from 'expo-sqlite';

export async function getSetting(db: SQLiteDatabase, key: string): Promise<string | null> {
  const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', key);
  return row?.value ?? null;
}

export async function setSetting(db: SQLiteDatabase, key: string, value: string) {
  return db.runAsync(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    key, value
  );
}

export async function getExchangeRate(db: SQLiteDatabase): Promise<number> {
  const val = await getSetting(db, 'exchange_rate');
  return val ? parseFloat(val) : 36.5;
}

export async function setExchangeRateAndUpdatePrices(db: SQLiteDatabase, newRate: number) {
  const { updateAllPricesBsByRate } = await import('./storeProducts');
  await setSetting(db, 'exchange_rate', newRate.toString());
  await updateAllPricesBsByRate(db, newRate);
}
