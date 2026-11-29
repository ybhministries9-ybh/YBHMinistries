// Shared events data for use across the application
import type { EventRegistrationFormType } from '../lib/eventRegistrationForms';

export interface Event {
  id: number;
  title: string;
  date: string;
  type: 'conference' | 'class' | 'record';
  description: string;
  location: string;
  time: string;
  speakers: string[];
  capacity: number | string;
  extendedDescription: string;
  whatToBring: string[];
  imageUrl?: string; // Custom image URL for each event
  videoUrl?: string; // Optional event video (R2 path or URL)
  registration?: {
    enabled: boolean;
    description?: string;
    nationalFee?: number;
    internationalFee?: number;
    registrationFee?: number;
    enable24hrWorshipForm?: boolean;
    /** Which form the "Enroll Now" button links to */
    formType?: EventRegistrationFormType;
  };
}

// In-memory cache of successful responses only, so a failed load is retried
// on the next call instead of being remembered for the cache duration.
let eventsCache: Event[] | null = null;
let cacheTimestamp = 0;
// Shared in-flight request, so pages that load events at the same time
// (e.g. the Home page and the event banner) trigger a single API call.
let pendingRequest: Promise<Event[]> | null = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

async function fetchEventsFromAPI(): Promise<Event[]> {
  const response = await fetch('/api/events');
  if (!response.ok) throw new Error(`Failed to load events (HTTP ${response.status})`);
  const result = await response.json();
  if (!result?.success || !Array.isArray(result.data)) {
    throw new Error('Events API reported failure');
  }
  return result.data;
}

/**
 * Get all upcoming published events (cached for 5 minutes).
 * Throws when the events cannot be loaded; callers decide how to show that.
 */
export async function getEvents(): Promise<Event[]> {
  if (eventsCache && Date.now() - cacheTimestamp < CACHE_DURATION) {
    return eventsCache;
  }
  if (!pendingRequest) {
    pendingRequest = fetchEventsFromAPI()
      .then((events) => {
        eventsCache = events;
        cacheTimestamp = Date.now();
        return events;
      })
      .finally(() => {
        pendingRequest = null;
      });
  }
  return pendingRequest;
}

// Parse a YYYY-MM-DD string as a local date (avoids UTC timezone shifts)
function parseLocalDate(dateString: string): Date {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Get upcoming events sorted by date (soonest first).
 * Throws when the events cannot be loaded.
 * @param limit - Maximum number of events to return
 */
export async function getUpcomingEvents(limit: number = 5): Promise<Event[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const allEvents = await getEvents();

  return allEvents
    .filter(event => parseLocalDate(event.date) >= today)
    .sort((a, b) => parseLocalDate(a.date).getTime() - parseLocalDate(b.date).getTime())
    .slice(0, limit);
}

/**
 * Format event date for display
 * @param dateString - ISO date string (YYYY-MM-DD)
 * @param locale - Locale for formatting (default: 'en')
 * @returns Formatted date string
 */
export function formatEventDate(dateString: string, locale: string = 'en'): string {
  const date = parseLocalDate(dateString);
  
  const options: Intl.DateTimeFormatOptions = { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric'
  };
  
  return date.toLocaleDateString(locale === 'te' ? 'te-IN' : 'en-US', options);
}
