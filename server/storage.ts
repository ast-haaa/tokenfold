type Row = Record<string, unknown>;
export interface Database {
  query<T extends Row = Row>(
    sql: string,
    params?: unknown[],
  ): Promise<{ rows: T[] }>;
}
export const DAILY_BUDGET_BUCKET = "intake-budget-usd";
export const DAILY_BUDGET_MICROS = 5_000_000;
export function budgetPeriod(nowMs = Date.now()) {
  return Math.floor(nowMs / 86400000);
}
export async function reserve(
  db: Database,
  bucket: string,
  period: number,
  limit: number,
  amount = 1,
) {
  if (
    !Number.isInteger(limit) ||
    !Number.isInteger(amount) ||
    limit <= 0 ||
    amount <= 0 ||
    amount > limit
  ) {
    return false;
  }
  const result = await db.query(
    `INSERT INTO quotas(bucket,period,used) VALUES ($1,$2,$3)
    ON CONFLICT(bucket,period) DO UPDATE SET used=quotas.used+$3 WHERE quotas.used + $3 <= $4 RETURNING used`,
    [bucket, period, amount, limit],
  );
  return result.rows.length === 1;
}
export async function reconcile(
  db: Database,
  bucket: string,
  period: number,
  reserved: number,
  actual: number,
) {
  if (
    !Number.isInteger(reserved) ||
    !Number.isInteger(actual) ||
    reserved < 0 ||
    actual < 0
  ) {
    throw new Error("Invalid budget reconciliation values");
  }
  const delta = actual - reserved;
  if (delta === 0) return;
  if (delta < 0) {
    const release = -delta;
    await db.query(
      "UPDATE quotas SET used = CASE WHEN used > $3 THEN used - $3 ELSE 0 END WHERE bucket=$1 AND period=$2",
      [bucket, period, release],
    );
    return;
  }
  await db.query(
    "UPDATE quotas SET used = quotas.used + $3 WHERE bucket=$1 AND period=$2",
    [bucket, period, delta],
  );
}
