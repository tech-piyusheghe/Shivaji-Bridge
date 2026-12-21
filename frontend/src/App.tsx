import React, { useState, useEffect, useCallback } from 'react';
import {
  ORGANIZATION_SETTINGS,
  INITIAL_ACTIVITIES,
  INITIAL_EVENTS_SCHEDULE,
  INITIAL_ALBUMS,
  INITIAL_GALLERY,
  INITIAL_TEAM,
  INITIAL_ANNOUNCEMENTS,
} from './data/organizationData';
import {
  ActivityItem,
  AnnouncementItem,
  EventScheduleItem,
  GalleryImage,
  OrganizationSettings,
  PageRoute,
  PhotoAlbum,
  TeamMember,
} from './types';
import { fetchPublicBootstrap } from './services/apiClient';
import { subscribeToPublicContentChanges } from './services/supabaseClient';

// Shared Layout
import { Navbar } from './components/Navbar';
import { AnnouncementBar } from './components/AnnouncementBar';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { LightboxModal } from './components/LightboxModal';

// Pages
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ActivitiesPage } from './pages/ActivitiesPage';
import { GalleryPage } from './pages/GalleryPage';
import { EventsPage } from './pages/EventsPage';
import { TeamPage } from './pages/TeamPage';
import { ContactPage } from './pages/ContactPage';
import { JoinUsPage } from './pages/JoinUsPage';

export const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<PageRoute>('home');
  const [activeLightboxImage, setActiveLightboxImage] = useState<GalleryImage | null>(null);

  const [settings, setSettings] = useState<OrganizationSettings>(ORGANIZATION_SETTINGS);
  const [activities, setActivities] = useState<ActivityItem[]>(INITIAL_ACTIVITIES);
  const [eventsSchedule, setEventsSchedule] = useState<EventScheduleItem[]>(INITIAL_EVENTS_SCHEDULE);
  const [albums, setAlbums] = useState<PhotoAlbum[]>(INITIAL_ALBUMS);
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>(INITIAL_GALLERY);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(INITIAL_TEAM);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(INITIAL_ANNOUNCEMENTS);

  const syncPublicData = useCallback(async () => {
    try {
      const data = await fetchPublicBootstrap();
      setSettings(data.settings);
      if (data.activities.length > 0 || data.source !== 'fallback') {
        setActivities(data.activities);
      }
      if (data.events.length > 0 || data.source !== 'fallback') {
        setEventsSchedule(data.events);
      }
      if (data.albums.length > 0 || data.source !== 'fallback') {
        setAlbums(data.albums);
      }
      if (data.gallery.length > 0 || data.source !== 'fallback') {
        setGalleryImages(data.gallery);
      }
      if (data.team.length > 0 || data.source !== 'fallback') {
        setTeamMembers(data.team);
      }
      if (data.announcements.length > 0 || data.source !== 'fallback') {
        setAnnouncements(data.announcements);
      }
    } catch (err) {
      console.error('Error syncing public website data:', err);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => syncPublicData());

    const unsubscribeRealtime = subscribeToPublicContentChanges(() => {
      syncPublicData();
    });

    const handleFocus = () => {
      syncPublicData();
    };
    window.addEventListener('focus', handleFocus);

    const interval = window.setInterval(() => {
      syncPublicData();
    }, 60000);

    return () => {
      unsubscribeRealtime();
      window.removeEventListener('focus', handleFocus);
      window.clearInterval(interval);
    };
  }, [syncPublicData]);

  const handleNavigate = (page: PageRoute) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'about':
        return <AboutPage settings={settings} onNavigate={handleNavigate} />;
      case 'activities':
        return <ActivitiesPage activities={activities} onNavigate={handleNavigate} />;
      case 'gallery':
        return (
          <GalleryPage
            images={galleryImages}
            albums={albums}
            onOpenLightbox={(img) => setActiveLightboxImage(img)}
          />
        );
      case 'events':
        return <EventsPage eventsSchedule={eventsSchedule} onNavigate={handleNavigate} />;
      case 'team':
        return <TeamPage teamMembers={teamMembers} onNavigate={handleNavigate} />;
      case 'contact':
        return <ContactPage settings={settings} />;
      case 'join':
        return <JoinUsPage />;
      case 'home':
      default:
        return (
          <HomePage
            settings={settings}
            activities={activities}
            eventsSchedule={eventsSchedule}
            galleryImages={galleryImages}
            teamMembers={teamMembers}
            onNavigate={handleNavigate}
            onOpenLightbox={(img) => setActiveLightboxImage(img)}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-ivory-50 text-navy-900">
      <Navbar currentPage={currentPage} onNavigate={handleNavigate} settings={settings} />
      {currentPage === 'home' && (
        <AnnouncementBar
          announcements={announcements}
          onViewAll={() => handleNavigate('events')}
        />
      )}

      <main className="flex-1">{renderPage()}</main>

      <Footer settings={settings} onNavigate={handleNavigate} />

      <MobileBottomNav currentPage={currentPage} onNavigate={handleNavigate} />

      <LightboxModal
        image={activeLightboxImage}
        images={galleryImages}
        onClose={() => setActiveLightboxImage(null)}
        onSelectImage={(img) => setActiveLightboxImage(img)}
      />
    </div>
  );
};
