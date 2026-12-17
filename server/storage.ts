type Row = Record<string, unknown>;
export interface Database {
  query<T extends Row = Row>(
    sql: string,
    params?: unknown[],
  ): Promise<{ rows: T[] }>;
}
export async function reserve(
  db: Database,
  bucket: string,
  period: number,
  limit: number,
) {
  const result = await db.query(
    `INSERT INTO quotas(bucket,period,used) VALUES ($1,$2,1)
    ON CONFLICT(bucket,period) DO UPDATE SET used=quotas.used+1 WHERE quotas.used < $3 RETURNING used`,
    [bucket, period, limit],
  );
  return result.rows.length === 1;
}
