// Cache-Control policy for public, visitor-independent API responses.
//
// PUBLIC_CACHE_HEADERS lets Vercel's CDN answer repeat requests itself, so a
// public endpoint runs its serverless function -- and queries Postgres -- about
// once per PUBLIC_CACHE_SECONDS per region, however much traffic arrives.
//
// Hard constraint: s-maxage + stale-while-revalidate is the oldest a cached
// response can be when it is served. Several endpoints embed R2 signed URLs,
// so that total must stay below the signed URLs' lifetime, or a cached
// response can hand out image and video links that have already expired.
//
// Only attach PUBLIC_CACHE_HEADERS to responses that are identical for every
// visitor (no auth, cookies or per-user data) and that reflect a real database
// answer. Fallback and error responses use NO_STORE_HEADERS, so the site
// recovers the moment the database does instead of serving a cached fallback.

/** Lifetime of the R2 signed URLs these endpoints embed. */
export const SIGNED_URL_TTL_SECONDS = 3600;

/** Served fresh from the CDN for this long. */
const PUBLIC_CACHE_SECONDS = 300;

/** Then served stale for up to this long while the CDN refreshes it. */
const PUBLIC_STALE_SECONDS = 1800;

if (PUBLIC_CACHE_SECONDS + PUBLIC_STALE_SECONDS >= SIGNED_URL_TTL_SECONDS) {
  throw new Error(
    'httpCache: cache window must be shorter than the signed URL lifetime, ' +
      'or cached responses will contain expired R2 links'
  );
}

export const PUBLIC_CACHE_HEADERS = {
  'Cache-Control': `public, s-maxage=${PUBLIC_CACHE_SECONDS}, stale-while-revalidate=${PUBLIC_STALE_SECONDS}`,
} as const;

export const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' } as const;
