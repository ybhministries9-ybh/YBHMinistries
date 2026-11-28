import { NextRequest, NextResponse } from 'next/server';
import { getActiveHomeVideo } from '@/lib/db';
import { parseKeyFromUrl, getPresignedGetUrl, headObject} from '@/lib/r2';
import { PUBLIC_CACHE_HEADERS, SIGNED_URL_TTL_SECONDS } from '@/lib/httpCache';

/**
 * GET /api/home/video
 * Fetch active home video
 */
export async function GET(_request: NextRequest) {
  try {
    const video = await getActiveHomeVideo();
    
    if (!video) {
      // Return null data when no video in database
      return NextResponse.json({
        success: true,
        data: null,
        message: 'No video available'
      });
    }
    // Convert any R2 references to accessible URLs for public site display
    const toAccessible = async (val?: string | null) => {
      if (!val) return null;
      if (val.startsWith('http://') || val.startsWith('https://')) return val;
      const parsed = parseKeyFromUrl(val);
      if (parsed?.key) {
        try {
          const head = await headObject(parsed.key, parsed.bucket || undefined);
          if (!head) return null;
          const url = await getPresignedGetUrl(parsed.key, SIGNED_URL_TTL_SECONDS, parsed.bucket || undefined);
          return url;
        } catch (e) {
          console.warn('presign failed for', val, e);
          return null;
        }
      }
      return null;
    };

    const accessibleVideo = await toAccessible(video.video_url as string | null);
    if (accessibleVideo) video.video_url = accessibleVideo as any;

    const accessibleThumb = await toAccessible(video.thumbnail_image_url as string | null);
    if (accessibleThumb) video.thumbnail_image_url = accessibleThumb as any;

    // Shared CDN cache policy. The previous 24-hour stale window could serve a
    // video link that had expired many hours earlier.
    return NextResponse.json({ success: true, data: video }, { headers: PUBLIC_CACHE_HEADERS });
  } catch (error) {
    console.error('Error in GET /api/home/video:', error);
    
    // Return fallback video if database fails
    return NextResponse.json(
      {
        success: true,
        data: {
          id: 1,
          title: 'Ministry Video',
          video_url: 'https://n3elvywvxxnbjwip.public.blob.vercel-storage.com/Home/Augustine.mp4',
          thumbnail_image_url: 'https://n3elvywvxxnbjwip.public.blob.vercel-storage.com/Home/hero/16x9/00.jpg',
          is_active: true
        },
        fallback: true
      },
      {
        headers: {
          // Short caching for fallback response as well
          'Cache-Control': 'public, max-age=60, s-maxage=120'
        }
      }
    );
  }
}
