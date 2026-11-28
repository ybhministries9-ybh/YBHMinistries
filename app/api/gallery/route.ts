import { NextRequest, NextResponse } from 'next/server';
import { getGalleryItemsByCategory, getAllGalleryItems } from '@/lib/db';
import { NO_STORE_HEADERS, PUBLIC_CACHE_HEADERS, SIGNED_URL_TTL_SECONDS } from '@/lib/httpCache';

/**
 * GET /api/gallery
 * Fetch active gallery items for public display
 * Query params: ?category=guinness-events (optional)
 * Returns items grouped by media_type if no category specified
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    
    let items;
    if (category) {
      // Get active items for specific category
      items = await getGalleryItemsByCategory(category);
    } else {
      // Get all active items
      items = await getAllGalleryItems();
    }
    
    // Separate images and videos
    const imagesRaw = items
      .filter(item => item.media_type === 'image')
      .map(item => ({ id: item.id, url: item.url, thumbnail_url: item.thumbnail_url || null, medium_url: item.medium_url || null }));

    // Convert any r2:// or R2 URLs into short-lived HTTPS presigned URLs so the public site can load private objects.
    let images = imagesRaw;
    try {
      const { parseKeyFromUrl, getPresignedGetUrl } = await import('@/lib/r2');
      images = await Promise.all(imagesRaw.map(async (it) => {
        const out = { ...it } as any;
        try {
            if (out.thumbnail_url && out.thumbnail_url.startsWith('r2://')) {
            const parsed = parseKeyFromUrl(out.thumbnail_url);
            if (parsed?.key) out.thumbnail_url = await getPresignedGetUrl(parsed.key, SIGNED_URL_TTL_SECONDS, parsed.bucket || undefined);
          } else if (out.thumbnail_url && (out.thumbnail_url.includes('.r2.cloudflarestorage.com') || out.thumbnail_url.includes('.r2.dev'))) {
            const parsed = parseKeyFromUrl(out.thumbnail_url);
            if (parsed?.key) out.thumbnail_url = await getPresignedGetUrl(parsed.key, SIGNED_URL_TTL_SECONDS, parsed.bucket || undefined);
          }

          if (out.medium_url && out.medium_url.startsWith('r2://')) {
            const parsed2 = parseKeyFromUrl(out.medium_url);
            if (parsed2?.key) out.medium_url = await getPresignedGetUrl(parsed2.key, SIGNED_URL_TTL_SECONDS, parsed2.bucket || undefined);
          } else if (out.medium_url && (out.medium_url.includes('.r2.cloudflarestorage.com') || out.medium_url.includes('.r2.dev'))) {
            const parsed2 = parseKeyFromUrl(out.medium_url);
            if (parsed2?.key) out.medium_url = await getPresignedGetUrl(parsed2.key, SIGNED_URL_TTL_SECONDS, parsed2.bucket || undefined);
          }

          if (out.url && out.url.startsWith('r2://')) {
            const parsed3 = parseKeyFromUrl(out.url);
            if (parsed3?.key) out.url = await getPresignedGetUrl(parsed3.key, SIGNED_URL_TTL_SECONDS, parsed3.bucket || undefined);
          } else if (out.url && (out.url.includes('.r2.cloudflarestorage.com') || out.url.includes('.r2.dev'))) {
            const parsed3 = parseKeyFromUrl(out.url);
            if (parsed3?.key) out.url = await getPresignedGetUrl(parsed3.key, SIGNED_URL_TTL_SECONDS, parsed3.bucket || undefined);
          }
        } catch {
          // ignore presign failures and return raw URL
        }
        return out;
      }));
    } catch {
      // If r2 utilities are not available, fall back to raw values
      images = imagesRaw;
    }
    
    const videos = items
      .filter(item => item.media_type === 'video')
      .map(item => ({
        id: item.id.toString(),
        youtubeUrl: item.url,
        title: item.title || 'Untitled Video',
        description: '',
        date: item.date || '',
      }));
    
    const response = NextResponse.json({
      success: true,
      data: {
        images,
        videos,
      },
      count: items.length,
    });
    
    // Shared CDN cache policy. Its total window stays under the signed URLs'
    // lifetime; the previous 15 min + 1 h window could serve expired image links.
    response.headers.set('Cache-Control', PUBLIC_CACHE_HEADERS['Cache-Control']);
    
    return response;
  } catch (error: any) {
    // Full detail goes to the server log only; visitors get a generic message so
    // internal database errors are never exposed publicly.
    console.error('Error fetching gallery items:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch gallery items',
        // Return empty arrays as fallback
        data: {
          images: [],
          videos: [],
        }
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
