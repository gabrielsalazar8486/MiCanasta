import { type SQLiteDatabase } from 'expo-sqlite';

export interface DashboardStats {
  totalProducts: number;
  totalStores: number;
  totalPrices: number;
  activeListsCount: number;
}

export interface BudgetSummary {
  id: number;
  name: string;
  budget_bs: number;
  spent_bs: number;
}

export interface RecentPrice {
  product_name: string;
  store_name: string;
  price_bs: number;
  price_usd: number | null;
  updated_at: string;
}

export async function getDashboardStats(db: SQLiteDatabase): Promise<DashboardStats> {
  const result = await db.getFirstAsync<DashboardStats>(`
    SELECT
      (SELECT COUNT(*) FROM products) as totalProducts,
      (SELECT COUNT(*) FROM stores) as totalStores,
      (SELECT COUNT(*) FROM store_products) as totalPrices,
      (SELECT COUNT(*) FROM shopping_lists) as activeListsCount
  `);
  return result ?? { totalProducts: 0, totalStores: 0, totalPrices: 0, activeListsCount: 0 };
}

export async function getBudgetSummaries(db: SQLiteDatabase): Promise<BudgetSummary[]> {
  return db.getAllAsync<BudgetSummary>(`
    SELECT
      sl.id,
      sl.name,
      sl.budget_bs,
      COALESCE(SUM(
        CASE WHEN sli.purchased = 1 THEN
          COALESCE(
            (SELECT MIN(sp.price_bs) FROM store_products sp WHERE sp.product_id = sli.product_id),
            p.estimated_price_bs,
            0
          ) * sli.quantity
        ELSE 0 END
      ), 0) as spent_bs
    FROM shopping_lists sl
    LEFT JOIN shopping_list_items sli ON sli.list_id = sl.id
    LEFT JOIN products p ON p.id = sli.product_id
    WHERE sl.budget_bs IS NOT NULL AND sl.budget_bs > 0
    GROUP BY sl.id
    ORDER BY sl.updated_at DESC
    LIMIT 3
  `);
}

export async function getRecentPrices(db: SQLiteDatabase): Promise<RecentPrice[]> {
  return db.getAllAsync<RecentPrice>(`
    SELECT
      p.name as product_name,
      s.name as store_name,
      sp.price_bs,
      sp.price_usd,
      sp.updated_at
    FROM store_products sp
    JOIN products p ON p.id = sp.product_id
    JOIN stores s ON s.id = sp.store_id
    ORDER BY sp.updated_at DESC
    LIMIT 5
  `);
}
