'use client';

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Maximize2, Video, X } from "lucide-react";
import { accentGold } from "../utils/theme";
import { useTranslation } from 'react-i18next';
import logger from '../lib/logger';
import { ScrollToTop } from './ScrollToTop';
import { EventScrollBanner } from './EventScrollBanner';
import { getUpcomingEvents, type Event as EventType } from '../utils/eventsData';

const R2_BASE = process.env.NEXT_PUBLIC_R2_PUBLIC_URL || '';

// Default hero image when none are configured in the database
const defaultHeroImage = `${R2_BASE}/home/hero/default.jpg`;
const MINISTRY_IN_ACTION_PLAY_EVENT = 'ministryInActionPlay';

// ImageWithFallback component for handling image loading errors
function ImageWithFallback(props: React.ImgHTMLAttributes<HTMLImageElement>) {
  const [didError, setDidError] = useState(false);
  const { src, alt, style, className, ...rest } = props;

  return didError ? (
    <div
      className={`inline-block bg-gray-100 text-center align-middle ${className ?? ''}`}
      style={style}
    >
      <div className="flex items-center justify-center w-full h-full">
        <img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODgiIGhlaWdodD0iODgiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBvcGFjaXR5PSIuMyIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIzLjciPjxyZWN0IHg9IjE2IiB5PSIxNiIgd2lkdGg9IjU2IiBoZWlnaHQ9IjU2IiByeD0iNiIvPjxwYXRoIGQ9Im0xNiA1OCAxNi0xOCAzMiAzMiIvPjxjaXJjbGUgY3g9IjUzIiBjeT0iMzUiIHI9IjciLz48L3N2Zz4KCg==" alt="Failed to load" {...rest} data-original-url={src} />
      </div>
    </div>
  ) : (
    <img src={src} alt={alt} className={className} style={style} {...rest} onError={() => setDidError(true)} />
  );
}

// Lazy-loaded Video Section Component for improved performance
function VideoSection() {
  const { t } = useTranslation('home');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVideoVisible, setIsVideoVisible] = useState(false);
  const [videoData, setVideoData] = useState<{
    videoUrl: string;
    thumbnailUrl: string;
  } | null>(null);
  const [hasVideo, setHasVideo] = useState(true);

  // Fetch video from API
  useEffect(() => {
    const fetchVideo = async () => {
      try {
        const response = await fetch('/api/home/video');
        const result = await response.json();
        
        if (result.success && result.data) {
          setVideoData({
            videoUrl: result.data.video_url,
            thumbnailUrl: result.data.thumbnail_image_url
          });
          setHasVideo(true);
        } else {
          // No video in database
          setVideoData(null);
          setHasVideo(false);
        }
      } catch (error) {
        logger.error('Error fetching video', error);
        setVideoData(null);
        setHasVideo(false);
      }
    };

    fetchVideo();
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !isVideoVisible) {
            setIsVideoVisible(true);
          }
        });
      },
      {
        rootMargin: '100px', // Start loading 100px before the section is visible
        threshold: 0.1,
      }
    );

    // capture the node so cleanup unobserves the same element it observed
    const section = sectionRef.current;
    if (section) {
      observer.observe(section);
    }

    return () => {
      if (section) {
        observer.unobserve(section);
      }
    };
  }, [isVideoVisible]);

  // Allow other parts of the page (hero overlay button) to request autoplay.
  useEffect(() => {
    const onPlayRequest = () => {
      setIsVideoVisible(true);

      const tryPlay = () => {
        const el = videoRef.current;
        if (!el) return false;

        try {
          el.load?.();
          const p = el.play();
          if (p && typeof (p as Promise<void>).catch === 'function') {
            (p as Promise<void>).catch(() => {
              try {
                el.muted = true;
                void el.play();
              } catch {}
            });
          }
          return true;
        } catch {
          return false;
        }
      };

      // Retry briefly in case the <video> isn't mounted yet.
      let attempts = 0;
      const maxAttempts = 25; // ~2.5s
      const tick = () => {
        attempts += 1;
        if (tryPlay()) return;
        if (attempts >= maxAttempts) return;
        setTimeout(tick, 100);
      };
      tick();
    };

    window.addEventListener(MINISTRY_IN_ACTION_PLAY_EVENT, onPlayRequest as EventListener);
    return () => window.removeEventListener(MINISTRY_IN_ACTION_PLAY_EVENT, onPlayRequest as EventListener);
  }, []);

  return (
    <section id="ministry-in-action" ref={sectionRef} className="pt-10 pb-10 px-4 md:px-16 lg:px-24 bg-black">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl mb-4">{t('video.title')}</h2>
          <div className="w-24 h-1 mx-auto rounded-full mb-8" style={{ backgroundColor: accentGold }}></div>
        </div>
        <div className="relative aspect-video bg-[#2E2E2E] rounded-lg overflow-hidden">
          {!hasVideo ? (
            // No video available placeholder
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#2E2E2E] to-[#1a1a1a]">
              <div className="flex flex-col items-center text-center px-8">
                <div className="relative mb-6">
                  <svg 
                    className="w-24 h-24 text-[#FDB813] opacity-80" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={1.5} 
                      d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" 
                    />
                  </svg>
                  <div className="absolute inset-0 animate-ping">
                    <svg 
                      className="w-24 h-24 text-[#FDB813] opacity-20" 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                        strokeWidth={1.5} 
                        d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" 
                      />
                    </svg>
                  </div>
                </div>
                <h3 className="text-xl md:text-2xl font-semibold text-white mb-2">
                  {t('video.noVideoTitle') || 'No Video Available'}
                </h3>
                <p className="text-gray-400 text-sm md:text-base">
                  {t('video.noVideoMessage') || 'A ministry video will be available here soon. Stay tuned!'}
                </p>
              </div>
            </div>
          ) : isVideoVisible && videoData ? (
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              controls
              controlsList="nodownload"
              preload="none"
              poster={videoData.thumbnailUrl}
              playsInline
              onContextMenu={(e) => e.preventDefault()}
            >
              <source src={videoData.videoUrl} type="video/mp4" />
              <track kind="captions" label="No captions available" srcLang="en" />
              {t('video.noSupport')}
            </video>
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#2E2E2E]">
              <div className="animate-pulse flex flex-col items-center">
                <div className="w-20 h-20 rounded-full bg-[#FDB813] opacity-50 mb-4"></div>
                <p className="text-gray-400">{t('video.loadingText')}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// Custom ImageCarousel component with optimized image positioning
function ImageCarousel({ images, interval = 3000, onOverlayClick }: { images: string[]; interval?: number; onOverlayClick: () => void }) {
  const { t } = useTranslation('home');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenIndex, setFullscreenIndex] = useState(0);
  const showNav = images && images.length > 1;
  
  // Preload the first image immediately
  useEffect(() => {
    if (images.length > 0 && typeof window !== 'undefined') {
      // Use prefetch for hero images to avoid browser warnings when signed
      // URLs are generated dynamically and may not be used immediately.
      const createdLinks: HTMLLinkElement[] = [];
      const addLink = (href: string) => {
        const l = document.createElement('link');
        l.rel = 'prefetch';
        l.as = 'image';
        l.href = href;
        document.head.appendChild(l);
        createdLinks.push(l);
      };

      addLink(images[0]);
      if (images.length > 1) addLink(images[1]);

      return () => {
        for (const l of createdLinks) {
          if (l.parentNode) l.parentNode.removeChild(l);
        }
      };
    }
  }, [images]);
  
  useEffect(() => {
    if (isFullscreen) return; // pause background carousel while fullscreen is active

    const timer = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, interval);

    return () => clearInterval(timer);
  }, [images.length, interval, isFullscreen]);

  // Fullscreen autoplay: advance fullscreenIndex while fullscreen is active
  useEffect(() => {
    if (!isFullscreen) return;
    const fTimer = setInterval(() => {
      setFullscreenIndex((prev) => (prev + 1) % images.length);
    }, interval);
    return () => clearInterval(fTimer);
  }, [isFullscreen, images.length, interval]);

  // Listen for custom event dispatched by the fullscreen button
  useEffect(() => {
    const openHandler = () => {
      setFullscreenIndex(currentIndex);
      setIsFullscreen(true);
    };

    const keyHandler = (e) => {
      if (e.key === 'Escape') setIsFullscreen(false);
      if (!isFullscreen) return;
      if (e.key === 'ArrowRight') setFullscreenIndex((s) => (s + 1) % images.length);
      if (e.key === 'ArrowLeft') setFullscreenIndex((s) => (s - 1 + images.length) % images.length);
    };

    window.addEventListener('openHeroFullscreen', openHandler as EventListener);
    window.addEventListener('keydown', keyHandler as EventListener);

    return () => {
      window.removeEventListener('openHeroFullscreen', openHandler as EventListener);
      window.removeEventListener('keydown', keyHandler as EventListener);
    };
  }, [currentIndex, isFullscreen, images.length]);
  
  return (
    <div className="relative w-full h-screen overflow-hidden image-carousel-root">
      <div className="absolute left-6 top-4 z-40 px-4 md:left-8 md:top-4">
        <button
          onClick={onOverlayClick}
          className="inline-flex items-center gap-2 rounded-full bg-black border border-[#FDB813] px-5 py-2 text-sm font-semibold text-[#FDB813] shadow-lg transition-colors duration-300 hover:bg-[#FDB813] hover:text-black cursor-pointer md:text-base"
        >
          <Video size={16} className="shrink-0" />
          {t('hero.overlayButton')}
        </button>
      </div>

      {/* Fullscreen toggle button (top-right) */}
      <div className="absolute top-4 right-4 z-40">
        <button
          onClick={() => {
            // open fullscreen for the current visible image
            setFullscreenIndex(currentIndex);
            setIsFullscreen(true);
          }}
          aria-label="Open full screen"
          className="bg-black bg-opacity-40 border border-[#FDB813] rounded-md p-2 hover:bg-opacity-60"
        >
          <Maximize2 size={18} color="#FDB813" />
        </button>
      </div>
      {images.map((image, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            index === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        >
          <ImageWithFallback
            src={image}
            alt={t('hero.slideAlt', { number: index + 1 })}
            className="w-full h-full object-cover sm:object-center transition-transform duration-[10000ms] scale-100"
            style={{ objectPosition: 'center 20%' }}
            loading={index === 0 ? 'eager' : 'lazy'}
            fetchPriority={index === 0 ? 'high' : undefined}
            decoding={index === 0 ? 'sync' : 'async'}
          />
        </div>
      ))}
      
      {/* Navigation dots */}
      <div className="absolute bottom-16 left-0 right-0 z-20 flex justify-center">
        <div className="flex space-x-2">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-2 h-2 rounded-full cursor-pointer transition-colors ${
                index === currentIndex ? 'bg-[#FDB813]' : 'bg-white bg-opacity-50'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Left / Right navigation buttons (only when more than one image) */}
      {showNav && (
        <>
          <button
            onClick={() => setCurrentIndex((currentIndex - 1 + images.length) % images.length)}
            aria-label="Previous slide"
            className="absolute left-4 top-1/2 transform -translate-y-1/2 z-30 bg-black bg-opacity-50 border border-[#FDB813] rounded-full p-2 hover:bg-opacity-75"
          >
            <ChevronLeft size={20} color="#FDB813" />
          </button>

          <button
            onClick={() => setCurrentIndex((currentIndex + 1) % images.length)}
            aria-label="Next slide"
            className="absolute right-4 top-1/2 transform -translate-y-1/2 z-30 bg-black bg-opacity-50 border border-[#FDB813] rounded-full p-2 hover:bg-opacity-75"
          >
            <ChevronRight size={20} color="#FDB813" />
          </button>
        </>
      )}

      {/* Fullscreen overlay */}
      {isFullscreen && (
        <div
          className="fixed inset-0 z-50 bg-black flex items-center justify-center"
          role="presentation"
          onClick={(e) => { if (e.target === e.currentTarget) setIsFullscreen(false); }}
        >
          <button
            onClick={(e) => { e.stopPropagation(); setIsFullscreen(false); }}
            aria-label="Close full screen"
            className="absolute left-4 top-4 z-60 bg-black bg-opacity-50 border border-[#FDB813] rounded-full w-10 h-10 flex items-center justify-center hover:bg-opacity-75"
          >
            <X size={16} color="#FDB813" />
          </button>

          {/* Prev button - vertically centered at left side */}
          <button
            onClick={(e) => { e.stopPropagation(); setFullscreenIndex((s) => (s - 1 + images.length) % images.length); }}
            aria-label="Previous"
            className="absolute left-4 top-1/2 transform -translate-y-1/2 z-60 bg-black bg-opacity-50 border border-[#FDB813] rounded-full p-2 hover:bg-opacity-75"
          >
            <ChevronLeft size={20} color="#FDB813" />
          </button>

          <img
            src={images[fullscreenIndex]}
            alt={t('hero.slideAlt', { number: fullscreenIndex + 1 })}
            className="max-w-full max-h-full object-contain"
          />

          {/* Next button - vertically centered at right side */}
          <button
            onClick={(e) => { e.stopPropagation(); setFullscreenIndex((s) => (s + 1) % images.length); }}
            aria-label="Next"
            className="absolute right-4 top-1/2 transform -translate-y-1/2 z-60 bg-black bg-opacity-50 border border-[#FDB813] rounded-full p-2 hover:bg-opacity-75"
          >
            <ChevronRight size={20} color="#FDB813" />
          </button>

          {/* Dots */}
          <div className="absolute bottom-8 left-0 right-0 flex justify-center z-60">
            <div className="flex space-x-2">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  onClick={(e) => { e.stopPropagation(); setFullscreenIndex(idx); }}
                  className={`w-2 h-2 rounded-full cursor-pointer transition-colors ${idx === fullscreenIndex ? 'bg-[#FDB813]' : 'bg-white bg-opacity-50'}`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface HomeProps {
  initialHeroImages?: string[];
}

export function Home({ initialHeroImages }: HomeProps) {
  const { t } = useTranslation('home');
  const router = useRouter();
  const [upcomingEvents, setUpcomingEvents] = useState<EventType[]>([]);
  const [heroImages, setHeroImages] = useState<string[]>(initialHeroImages || []);
  const [isLoading, setIsLoading] = useState(!initialHeroImages || initialHeroImages.length === 0);
  

  // Fetch hero images and events from API (skip if initialHeroImages provided)
  useEffect(() => {
    const fetchHeroImages = async () => {
      // Always fetch fresh hero image metadata on the client so we can prefer
      // mobile-specific URLs when the viewer is on a small screen. `initialHeroImages`
      // is still used to avoid layout shift before the fetch completes.
      try {
        const response = await fetch('/api/home/hero-images');
        const result = await response.json();
        
                if (result.success && result.data && result.data.length > 0) {
              // Prefer the signed original (converted to WebP at upload time) so the hero shows the highest-quality WebP.
                const isMobileClient = typeof window !== 'undefined' && window.innerWidth <= 640;

                let imageUrls: string[] = [];

                if (isMobileClient) {
                  // For mobile clients, include ONLY images that have a mobile-specific source.
                  imageUrls = result.data
                    .map((img: any) => {
                      const mobileUrl = img.signedMobileUrl || img.mobile_image_url || img.signedMobileMediumUrl || img.mobile_medium_url || img.signedMobileThumbUrl || img.mobile_thumbnail_url;
                      return mobileUrl || null;
                    })
                    .filter(Boolean) as string[];
                } else {
                  // Desktop / fallback behavior: prefer original/signed URLs, then medium/thumb
                  imageUrls = result.data
                    .map((img: any) => {
                      try {
                        if (img.image_url && img.image_url !== img.medium_url && img.image_url !== img.thumbnail_url) {
                          return img.signedUrl || img.image_url;
                        }
                      } catch {}
                      if (img.signedUrl && !/(\/medium\/|\/thumbs\/)/.test(String(img.signedUrl))) return img.signedUrl;
                      return img.signedUrl || img.signedMediumUrl || img.signedThumbUrl || img.image_url || img.medium_url || img.thumbnail_url || img.url || null;
                    })
                    .filter(Boolean) as string[];
                }

                // Deduplicate while preserving order
                const seen = new Set<string>();
                const deduped: string[] = [];
                for (const u of imageUrls) {
                  if (!seen.has(u)) {
                    seen.add(u);
                    deduped.push(u);
                  }
                }

              setHeroImages(deduped.length > 0 ? deduped : [defaultHeroImage]);
        } else {
          // Use default image if no images in database
          setHeroImages([defaultHeroImage]);
        }
      } catch (error) {
        if (process.env.NODE_ENV !== 'production') console.error('Error fetching hero images:', error);
        // Use default image on error
        setHeroImages([defaultHeroImage]);
      } finally {
        setIsLoading(false);
      }
    };

    const fetchEvents = async () => {
      try {
        setUpcomingEvents(await getUpcomingEvents());
      } catch {
        // Events section stays hidden when events can't be loaded
        setUpcomingEvents([]);
      }
    };

    fetchHeroImages();
    fetchEvents();
  }, [initialHeroImages]);

  const awardImages = [
    {
      src: `${R2_BASE}/logo/awards/guiness.png`,
      alt: "Guinness World Records Award",
      translationKey: 'achievements.awards.guinness',
      year: 2024
    },
    {
      src: `${R2_BASE}/logo/awards/AsiaBookOfRecords.png`,
      alt: "Asia Book of Records Award",
      translationKey: 'achievements.awards.asia',
      year: 2024
    },
    {
      src: `${R2_BASE}/logo/awards/ingenious.png`,
      alt: "Ingenious Charm World Record Award",
      translationKey: 'achievements.awards.ingenious',
      year: 2024
    },
    {
      src: `${R2_BASE}/logo/awards/Star%20book%20of%20records.png`,
      alt: "International Star Book of Records Award",
      translationKey: 'achievements.awards.star',
      year: 2023
    }
  ];

  const scrollToMinistryInAction = () => {
    const section = document.getElementById('ministry-in-action');
    if (!section) return;
    const headerOffset = 120;
    const elementPosition = section.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
    window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
  };

  const handleMinistryInActionClick = () => {
    scrollToMinistryInAction();
    window.dispatchEvent(new window.Event(MINISTRY_IN_ACTION_PLAY_EVENT));
  };

  return (
    <div className="w-full min-h-screen bg-black text-white home-pill-buttons">
      {/* Hero Section - Image Slideshow */}
      <section className="relative h-screen overflow-hidden pt-16 md:pt-30 home-hero">
        {isLoading ? (
          <div className="w-full h-full flex items-center justify-center bg-black">
            <div className="flex space-x-3">
              <div className="w-4 h-4 rounded-full bg-[#FDB813] animate-bounce" style={{ animationDelay: '0s' }}></div>
              <div className="w-4 h-4 rounded-full bg-[#FDB813] animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-4 h-4 rounded-full bg-[#FDB813] animate-bounce" style={{ animationDelay: '0.4s' }}></div>
            </div>
          </div>
        ) : (
          <ImageCarousel images={heroImages} interval={3000} onOverlayClick={handleMinistryInActionClick} />
        )}
        
        {/* Event Scroll Banner - Only show when there are upcoming events */}
        {upcomingEvents.length > 0 && <EventScrollBanner />}
      </section>

      {/* About Section */}
      <section className="pt-20 pb-10 px-4 md:px-16 lg:px-24 bg-black">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-start gap-8">
            <div className="md:w-1/3">
              <h2 className="text-3xl md:text-4xl mb-4">{t('about.title')}</h2>
              <div className="w-24 h-1 rounded-full mb-8" style={{ backgroundColor: accentGold }}></div>
              <button 
                onClick={() => router.push('/about#about-hero')}
                className="mt-6 px-6 py-3 bg-[#FDB813] shadow-lg text-black rounded-full  hover:bg-[#e5a711] font-semibold transition-colors duration-300 cursor-pointer"
              >
                {t('about.learnMore')}
              </button>
            </div>
            <div className="md:w-2/3">
              <p className="text-lg mb-6 leading-relaxed">
                {t('about.paragraph1')}
              </p>
              <p className="text-lg mb-6 leading-relaxed">
                {t('about.paragraph2')}
              </p>
              <p className="text-lg leading-relaxed">
                {t('about.paragraph3')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Video Section */}
      <VideoSection />

      {/* Achievements Section */}
      <section className="pt-10 pb-20 px-4 md:px-16 lg:px-24 bg-black">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl mb-4">{t('achievements.title')}
            </h2>
            <div className="w-24 h-1 mx-auto rounded-full mb-8" style={{ backgroundColor: accentGold }}></div>
            <p className="text-lg text-gray-300 max-w-2xl mx-auto">
              {t('achievements.description')}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {awardImages.map((award, index) => (
              <div key={index} className="flex flex-col items-center">
                <div className="bg-black p-4 rounded-lg h-56 w-full flex items-center justify-center mb-1">
                  <ImageWithFallback
                    src={award.src}
                    alt={award.alt}
                    className="h-40 w-auto object-contain"
                  />
                </div>
                <h3 className="text-lg font-semibold text-center">{t(award.translationKey) || award.alt}</h3>
                <p className="text-sm font-bold text-white mt-0.5">{award.year}</p>
              </div>
            ))}
          </div>
          
          {/* Learn More Button */}
          <div className="flex justify-center mt-12">
            <button 
              onClick={() => router.push('/awards')}
              className="px-6 py-3 bg-[#FDB813] shadow-lg text-black rounded-full  hover:bg-[#e5a711] font-semibold transition-colors duration-300 cursor-pointer"
            >
              {t('achievements.learnMore')}
            </button>
          </div>
        </div>
      </section>

      {/* Floating Scroll to Top Button */}
      {/* Mobile-only adjustment: reduce hero height to leave space for event banner */}
      <style jsx>{`
        @media (max-width: 420px) {
          .home-hero {
            height: calc(100vh - 72px) !important;
            min-height: calc(100vh - 72px) !important;
          }

          .image-carousel-root {
            height: calc(100vh - 72px) !important;
            min-height: calc(100vh - 72px) !important;
          }

          .image-carousel-root img {
            height: 100% !important;
            object-fit: cover !important;
          }
        }
      `}</style>

      <ScrollToTop />
    </div>
  );
}
