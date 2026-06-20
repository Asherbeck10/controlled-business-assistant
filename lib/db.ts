import { neon, type NeonQueryFunction } from '@neondatabase/serverless';

let _sql: NeonQueryFunction<false, false> | undefined;

// Lazy-init so DATABASE_URL is not required at build time, only at request time
export const sql = ((strings: TemplateStringsArray, ...values: unknown[]) => {
  if (!_sql) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL environment variable is not set');
    _sql = neon(url);
  }
  return _sql(strings, ...values);
}) as NeonQueryFunction<false, false>;
