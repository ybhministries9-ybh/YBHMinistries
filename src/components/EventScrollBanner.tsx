"use client";

import { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { getUpcomingEvents, formatEventDate, Event } from '../utils/eventsData';

const ORDINAL_REGEX = /(\d+)(st|nd|rd|th)\b/gi;

function _renderTitleWithSuperscript(title: string) {
  const regex = new RegExp(ORDINAL_REGEX);
  const parts: Array<string | ReactNode> = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(title)) !== null) {
    const [full, num, suffix] = match;
    const idx = match.index;
    if (idx > lastIndex) parts.push(title.slice(lastIndex, idx));
    parts.push(
      <span key={`ord-${idx}`}>
        {num}<sup className="align-super text-xs">{suffix}</sup>
      </span>
    );
    lastIndex = idx + full.length;
  }

  if (lastIndex < title.length) parts.push(title.slice(lastIndex));
  return parts.map((p, i) => (typeof p === 'string' ? <span key={`s-${i}`}>{p}</span> : p));
}

export function EventScrollBanner() {
  const { t, i18n } = useTranslation('home');
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
  const router = useRouter();

  useEffect(() => {
    const loadEvents = async () => {
      try {
        setUpcomingEvents(await getUpcomingEvents(5));
      } catch {
        // Banner stays hidden when events can't be loaded
        setUpcomingEvents([]);
      }
    };
    loadEvents();
  }, []);

  // If no upcoming events, don't render the banner
  if (upcomingEvents.length === 0) {
    return null;
  }

  const handleBannerClick = () => {
    // fallback: open upcoming events list using client-side navigation
    try { router.push('/news?section=upcoming-events'); } catch { window.location.href = '/news?section=upcoming-events'; }
  };

  // Calculate animation duration based on number of events
  // Base duration per event to maintain consistent speed
  const baseSpeedPerEvent = 10; // seconds per event (slower speed)
  const animationDuration = upcomingEvents.length * baseSpeedPerEvent;

  // Render titles with ordinal suffixes (1st, 2nd, 3rd, 4th) shown as superscript
  const renderTitleWithSuperscript = (title: string) => {
    const regex = /(\d+)(st|nd|rd|th)\b/gi;
    const parts: Array<string | ReactNode> = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(title)) !== null) {
      const [full, num, suffix] = match;
      const idx = match.index;
      if (idx > lastIndex) parts.push(title.slice(lastIndex, idx));
      parts.push(
        <span key={`ord-${idx}`}>
          {num}<sup className="align-super text-xs">{suffix}</sup>
        </span>
      );
      lastIndex = idx + full.length;
    }

    if (lastIndex < title.length) parts.push(title.slice(lastIndex));
    return parts.map((p, i) => (typeof p === 'string' ? <span key={`s-${i}`}>{p}</span> : p));
  };

  return (
    <div 
      className="event-banner absolute bottom-0 left-0 right-0 z-30 cursor-pointer group"
      onClick={handleBannerClick}
      role="button"
      tabIndex={0}
      aria-label={t('eventBanner.ariaLabel')}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleBannerClick();
        }
      }}
    >
      {/* Semi-transparent banner with golden top border */}
      <div className="banner-inner bg-black/70 backdrop-blur-sm border-t-2 border-[#FDB813] overflow-hidden">
        {/* Scrolling container (reduced vertical padding to decrease banner height) */}
        <div className="py-2">
          <div className="scroll-container">
            <div
              className="scroll-content"
              style={{
                animationDuration: `${animationDuration}s`,
                animationDelay: '0s',
                animationTimingFunction: 'linear',
                animationPlayState: 'running',
              }}
            >
              {/* First set of events */}
              {upcomingEvents.map((event, index) => (
                <div 
                  key={`event-1-${index}`} 
                  className="event-item"
                  role="button"
                  tabIndex={0}
                  onClick={(e) => { e.stopPropagation(); try { router.push(`/news?section=upcoming-events&eventId=${event.id}`); } catch { window.location.href = `/news?section=upcoming-events&eventId=${event.id}`; } }}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); try { router.push(`/news?section=upcoming-events&eventId=${event.id}`); } catch { window.location.href = `/news?section=upcoming-events&eventId=${event.id}`; } } }}
                >
                  {/* Event Name */}
                  <div className="text-white font-semibold text-base">
                    {renderTitleWithSuperscript(String(event.title))}
                  </div>
                  {/* Meta line: date, location and details on a single (second) line */}
                  <div className="event-meta flex items-center gap-4 text-sm">
                    <div className="text-[#FDB813]">{formatEventDate(event.date, i18n.language)}</div>
                    <div className="text-gray-300">{event.location}</div>
                    <div className="text-gray-400 text-xs italic group-hover:text-[#FDB813] transition-colors">{t('eventBanner.clickForDetails')}</div>
                  </div>
                </div>
              ))}
              
              {/* Second set of events (duplicate for seamless loop) */}
              {upcomingEvents.map((event, index) => (
                <div 
                  key={`event-2-${index}`} 
                  className="event-item"
                  role="button"
                  tabIndex={0}
                  onClick={(e) => { e.stopPropagation(); try { router.push(`/news?section=upcoming-events&eventId=${event.id}`); } catch { window.location.href = `/news?section=upcoming-events&eventId=${event.id}`; } }}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); try { router.push(`/news?section=upcoming-events&eventId=${event.id}`); } catch { window.location.href = `/news?section=upcoming-events&eventId=${event.id}`; } } }}
                >
                  {/* Event Name */}
                  <div className="text-white font-semibold text-base">
                    {renderTitleWithSuperscript(String(event.title))}
                  </div>
                  <div className="event-meta flex items-center gap-4 text-sm">
                    <div className="text-[#FDB813]">{formatEventDate(event.date, i18n.language)}</div>
                    <div className="text-gray-300">{event.location}</div>
                    <div className="text-gray-400 text-xs italic group-hover:text-[#FDB813] transition-colors">{t('eventBanner.clickForDetails')}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* CSS for scroll animation */}
      <style jsx>{`
        .scroll-container {
          display: flex;
          width: 100%;
          overflow: hidden;
        }

        .scroll-content {
          display: flex;
          gap: 3rem;
          white-space: nowrap;
          animation: scroll-left linear infinite;
          will-change: transform;
        }

        .event-item {
          display: inline-flex;
          flex-direction: column;
          gap: 0.25rem;
          padding: 0 1rem;
          flex-shrink: 0;
        }

        @keyframes scroll-left {
          0% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        /* Pause animation on hover */
        .group:hover .scroll-content {
          animation-play-state: paused;
        }

        /* Pause animation on reduced motion preference */
        @media (prefers-reduced-motion: reduce) {
          .scroll-content {
            animation: none;
            transform: translateX(0);
          }
        }

        /* Mobile-only adjustments: reduce height/font-size; keep banner at hero bottom */
        @media (max-width: 420px) {
          .event-banner {
            bottom: 0; /* align to bottom of hero section */
          }

          .banner-inner {
            padding-top: 6px;
            padding-bottom: 6px;
          }

          .event-item {
            padding-left: 0.5rem;
            padding-right: 0.5rem;
          }

          .event-item .text-base {
            font-size: 0.9rem;
          }

          .event-item .event-meta {
            font-size: 0.7rem;
            gap: 0.5rem;
          }
        }
      `}</style>
    </div>
  );
}
