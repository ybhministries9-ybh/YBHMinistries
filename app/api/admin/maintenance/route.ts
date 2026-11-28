import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { revalidateTag } from 'next/cache'
import { sql } from '@vercel/postgres'
import fs from 'fs/promises'
import path from 'path'
import { resolveSessionAndActorFromAuthHeader, readOnlyResponse } from '@/lib/sessions'
import { getMaintenanceFlag, MAINTENANCE_CACHE_TAG } from '../../../lib/maintenance'

// The maintenance flag lives in Postgres (`site_settings`), with an in-repo
// JSON file as a local fallback for when there is no database row. Reads go
// through the shared cached reader in app/lib/maintenance.ts, so the middleware
// polling this endpoint does not query the database on every page view.

const FILE_PATH = path.join(process.cwd(), 'data', 'maintenance.json')

async function writeFlagToFile(data: { enabled: boolean; message?: string }) {
  try {
    await fs.mkdir(path.dirname(FILE_PATH), { recursive: true })
    await fs.writeFile(FILE_PATH, JSON.stringify({ ...data, updatedAt: new Date().toISOString() }, null, 2), 'utf8')
    return true
  } catch {
    return false
  }
}

/** Drop the cached flag so a toggle applies on the very next request. */
function invalidateMaintenanceCache() {
  revalidateTag(MAINTENANCE_CACHE_TAG, { expire: 0 })
}

export async function GET(_: NextRequest) {
  return NextResponse.json(await getMaintenanceFlag())
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    if (typeof body.enabled !== 'boolean') return NextResponse.json({ error: 'enabled must be boolean' }, { status: 422 })

    // Resolve actor/role from Authorization header. This is a write endpoint,
    // so require a valid session and reject read-only (Viewer) roles.
    const auth = req.headers.get('authorization') || ''
    const resolved = await resolveSessionAndActorFromAuthHeader(auth).catch(() => null)
    if (!resolved) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const denied = readOnlyResponse(resolved)
    if (denied) return denied

    body.updated_by = resolved.actor
    if (!body.created_by) body.created_by = resolved.actor

    // Try DB upsert first
    try {
      await sql`
        INSERT INTO site_settings (key, bool_value, message, updated_by, updated_at, created_by, created_at)
        VALUES ('maintenance', ${body.enabled}, ${body.message || ''}, ${body.updated_by || null}, now(), ${body.created_by || null}, now())
        ON CONFLICT (key) DO UPDATE
        SET bool_value = EXCLUDED.bool_value,
            message = EXCLUDED.message,
            updated_by = COALESCE(EXCLUDED.updated_by, site_settings.updated_by),
            updated_at = now();
      `
      invalidateMaintenanceCache()
      return NextResponse.json({ success: true })
    } catch {
      // If DB fails (table missing or no DB), fall back to file
      const ok = await writeFlagToFile({ enabled: body.enabled, message: body.message || '' })
      if (!ok) return NextResponse.json({ error: 'failed to write flag' }, { status: 500 })
      invalidateMaintenanceCache()
      return NextResponse.json({ success: true, fallback: true })
    }
  } catch {
    return NextResponse.json({ error: 'invalid json' }, { status: 400 })
  }
}
