"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { motion } from "motion/react";
import { CloudOff, HandHeart, RefreshCw } from "lucide-react";
import { primaryBackground } from "../../utils/theme";
import { useTranslation } from 'react-i18next';
import { HMSPage } from './HMSPage';
import { HallelBibleSchoolMinistry } from './HallelBibleSchoolMinistry';
import { HallelConferences } from './HallelConferences';
import { HallelWorshipDay } from './HallelWorshipDay';
import { HallelBibleCollege } from './HallelBibleCollege';
import { HMSSummerTraining } from './HMSSummerTraining';
import { HallelChurch } from './HallelChurch';
import { ScrollToTop } from '../ScrollToTop';
import { NoticeCard } from '../NoticeCard';
import logger from '../../lib/logger';
import { useSearchParams } from 'next/navigation';

// Map slug to component
const COMPONENT_MAP: Record<string, React.ComponentType> = {
  "hallel-music-school": HMSPage,
  "hallel-bible-school": HallelBibleSchoolMinistry,
  "hallel-conferences": HallelConferences,
  "hallel-worship-day": HallelWorshipDay,
  "hallel-bible-college": HallelBibleCollege,
  "hallel-music-school-summer-training": HMSSummerTraining,
  "hallel-church": HallelChurch
};

// Map slug to translation key
const TRANSLATION_MAP: Record<string, string> = {
  "hallel-music-school": "tabs.hms",
  "hallel-bible-school": "tabs.bibleSchool",
  "hallel-conferences": "tabs.conferences",
  "hallel-worship-day": "tabs.worshipDay",
  "hallel-bible-college": "tabs.bibleCollege",
  "hallel-music-school-summer-training": "tabs.summerTraining",
  "hallel-church": "tabs.church"
};

interface Ministry {
  id: number;
  name: string;
  slug: string;
  is_active: boolean;
}

// Custom sort function: Hallel Music School first, Hallel Church last, others alphabetically
const sortMinistries = (ministries: Ministry[]): Ministry[] => {
  return ministries.sort((a, b) => {
    if (a.slug === 'hallel-music-school') return -1;
    if (b.slug === 'hallel-music-school') return 1;
    if (a.slug === 'hallel-church') return 1;
    if (b.slug === 'hallel-church') return -1;
    return a.name.localeCompare(b.name);
  });
};

export function MinistriesPage() {
  const { t } = useTranslation('ministries');
  const [ministries, setMinistries] = useState<Ministry[]>([]);
  const [loading, setLoading] = useState(true);
  // True when the ministries could not be loaded (distinct from "none active")
  const [failed, setFailed] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("");
  const searchParams = useSearchParams();

  // Fetch ministries and set the initial tab from the URL or default.
  // Also used by the "Try again" button.
  const loadMinistries = useCallback(async () => {
    setLoading(true);
    setFailed(false);
    try {
      const response = await fetch('/api/ministries');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const sortedMinistries = sortMinistries(Array.isArray(data) ? data : []);
      setMinistries(sortedMinistries);
      const tab = new URLSearchParams(window.location.search).get('tab') || "";
      if (tab && sortedMinistries.some(m => m.slug === tab)) {
        setActiveTab(tab);
      } else if (sortedMinistries.length > 0) {
        setActiveTab(sortedMinistries[0].slug);
      }
    } catch (error) {
      logger.error('Error loading ministries', error);
      setMinistries([]);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMinistries();
  }, [loadMinistries]);

  // Listen for tab query param changes and update activeTab
  useEffect(() => {
    const tab = searchParams.get('tab') || "";
    if (tab && ministries.some(m => m.slug === tab)) {
      setActiveTab(tab);
    }
  }, [searchParams, ministries]);

  const handleTabChange = useCallback((tabKey: string) => {
    setActiveTab(tabKey);
    // Scroll to top when tab changes
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Memoize tab buttons - only show active ministries
  const tabButtons = useMemo(
    () =>
      ministries.map((ministry) => {
        const isActive = activeTab === ministry.slug;
        const translationKey = TRANSLATION_MAP[ministry.slug];
        return (
          <button
            key={ministry.slug}
            className={`px-3 md:px-4 py-2 rounded-full text-xs md:text-sm font-semibold transition-colors focus:outline-none ${
              isActive
                ? "bg-[#FDB813] text-black shadow-md ring-2 ring-offset-2 ring-[#FDB813]"
                : "bg-[#2E2E2E] text-white hover:bg-[#FDB813] hover:text-black focus:ring-2 focus:ring-offset-2 focus:ring-[#FDB813]"
            }`}
            onClick={() => handleTabChange(ministry.slug)}
            style={{ cursor: "pointer" }}
            aria-selected={isActive}
            role="tab"
          >
            {translationKey ? t(translationKey) : ministry.name}
          </button>
        );
      }),
    [activeTab, handleTabChange, t, ministries]
  );

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center text-white"
        style={{ backgroundColor: primaryBackground }}
      >
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FDB813] mx-auto mb-4"></div>
          <p>Loading ministries...</p>
        </div>
      </div>
    );
  }

  // Load failure or no active ministries
  if (failed || ministries.length === 0) {
    return (
      <div
        className="min-h-screen flex items-center justify-center text-white px-4"
        style={{ backgroundColor: primaryBackground }}
      >
        {failed ? (
          <NoticeCard
            icon={CloudOff}
            title={t('loadError')}
            message={t('loadErrorMessage')}
            variant="error"
            action={{ label: t('tryAgain'), icon: RefreshCw, onClick: loadMinistries }}
          />
        ) : (
          <NoticeCard
            icon={HandHeart}
            title={t('noMinistries')}
            message={t('noMinistriesMessage')}
          />
        )}
      </div>
    );
  }

  return (
    <div
      className="min-h-screen text-white"
      style={{ backgroundColor: primaryBackground }}
    >
      {/* Tabs - Centered with padding */}
      <div className="pt-20 pb-4 md:pt-38 md:pb-12">
        <div className="container mx-auto px-2 md:px-4">
          <div className="flex flex-wrap justify-center gap-2 md:gap-3" role="tablist">
            {tabButtons}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div role="tabpanel" className="pb-0">
        {ministries.map((ministry) => {
          const Component = COMPONENT_MAP[ministry.slug];
          if (!Component || activeTab !== ministry.slug) return null;
          
          return (
            <motion.div
              key={ministry.slug}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Component />
            </motion.div>
          );
        })}
      </div>

      {/* Floating Scroll to Top Button */}
      <ScrollToTop />
    </div>
  );
}
