import { NextResponse } from 'next/server';
import { testConnection } from '@/lib/db';
import { NO_STORE_HEADERS } from '@/lib/httpCache';

export const dynamic = 'force-dynamic';

// A healthy answer is cached briefly at the CDN so every visitor to a form page
// doesn't wake the database; an unhealthy answer is never cached, so recovery
// shows up on the next check.
const HEALTHY_HEADERS = { 'Cache-Control': 'public, s-maxage=30' };

/**
 * GET /api/health/db
 * Public check used by form pages to decide whether submissions can be accepted.
 */
export async function GET() {
  const ok = await testConnection();
  return ok
    ? NextResponse.json({ ok: true }, { headers: HEALTHY_HEADERS })
    : NextResponse.json({ ok: false }, { status: 503, headers: NO_STORE_HEADERS });
}
