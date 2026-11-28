import { unstable_cache } from 'next/cache';
import { sql } from '@vercel/postgres';
import fs from 'fs/promises';
import path from 'path';

// Single source of truth for reading the maintenance flag. Used by every public
// page, and by GET /api/admin/maintenance (which the middleware polls).
//
// The flag is cached in Next's Data Cache rather than read from Postgres on
// every page view. Before this, each public page view triggered up to two
// queries just to read this flag, which kept the Neon free-tier compute from
// ever suspending and exhausted the monthly quota. The admin toggle calls
// revalidateTag(MAINTENANCE_CACHE_TAG) so a change still applies immediately.

export const MAINTENANCE_CACHE_TAG = 'maintenance-flag';

/** How long the cached flag is trusted when nobody toggles it (seconds). */
const MAINTENANCE_CACHE_SECONDS = 3600;

const FILE_PATH = path.join(process.cwd(), 'data', 'maintenance.json');

export type MaintenanceFlag = {
  enabled: boolean;
  message: string;
  created_by?: string | null;
  created_at?: string | null;
  updated_by?: string | null;
  updated_at?: string | null;
};

function toBool(v: unknown): boolean {
  return v === true || v === 't' || v === 'true' || v === 1 || v === '1';
}

function toIso(v: unknown): string | null {
  if (!v) return null;
  const d = v instanceof Date ? v : new Date(String(v));
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/**
 * Reads the flag row from Postgres, cached. Returns null when the row does not
 * exist. Throws when the database is unreachable -- unstable_cache does not
 * cache rejections, so the next request simply tries again.
 */
const readFlagFromDb = unstable_cache(
  async (): Promise<MaintenanceFlag | null> => {
    const r = await sql`
      SELECT bool_value, message, created_by, created_at, updated_by, updated_at
      FROM site_settings
      WHERE key = 'maintenance'
      LIMIT 1
    `;
    const row = r.rows[0];
    if (!row) return null;
    return {
      enabled: toBool(row.bool_value),
      message: row.message || '',
      created_by: row.created_by ?? null,
      created_at: toIso(row.created_at),
      updated_by: row.updated_by ?? null,
      updated_at: toIso(row.updated_at),
    };
  },
  ['maintenance-flag'],
  { revalidate: MAINTENANCE_CACHE_SECONDS, tags: [MAINTENANCE_CACHE_TAG] }
);

/** Local fallback for when there is no database row (e.g. local dev). */
async function readFlagFromFile(): Promise<MaintenanceFlag> {
  try {
    const parsed = JSON.parse(await fs.readFile(FILE_PATH, 'utf8'));
    return { enabled: toBool(parsed?.enabled), message: parsed?.message || '' };
  } catch {
    return { enabled: false, message: '' };
  }
}

/**
 * The current maintenance flag. Fails open: if the database cannot be read,
 * the fallback file decides, and that file ships with `enabled: false` -- an
 * outage must not take the whole public site down behind the maintenance page.
 */
export async function getMaintenanceFlag(): Promise<MaintenanceFlag> {
  try {
    const fromDb = await readFlagFromDb();
    if (fromDb) return fromDb;
  } catch {
    // database unavailable -- fall through to the file
  }
  return readFlagFromFile();
}

export async function isMaintenanceEnabled(): Promise<boolean> {
  return (await getMaintenanceFlag()).enabled;
}

export default isMaintenanceEnabled;
