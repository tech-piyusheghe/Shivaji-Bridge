import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from './context/AuthContext';
import { DataService } from './services/dataService';
import { subscribeToRealtimeChanges } from './services/supabase';
import {
  EventItem,
  PhotoAlbum,
  GalleryImage,
  Announcement,
  CommitteeMember,
  VolunteerApplication,
  ContactMessage,
  WebsiteSettings
} from './types';

// Layout & Common Components
import { Navbar } from './components/Navbar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Footer } from './components/Footer';
import { LightboxModal } from './components/LightboxModal';
import { AnnouncementBar } from './components/AnnouncementBar';

// Pages
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { EventsPage } from './pages/EventsPage';
import { SocialWorkPage } from './pages/SocialWorkPage';
import { GalleryPage } from './pages/GalleryPage';
import { UpcomingEventsPage } from './pages/UpcomingEventsPage';
import { TeamPage } from './pages/TeamPage';
import { JourneyPage } from './pages/JourneyPage';
import { ContactPage } from './pages/ContactPage';
import { JoinUsPage } from './pages/JoinUsPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

export const App: React.FC = () => {
  const { isAdmin } = useAuth();
  const [currentPage, setCurrentPage] = useState<string>('home');
  const [activeLightboxImage, setActiveLightboxImage] = useState<GalleryImage | null>(null);

  // Core Data States
  const [events, setEvents] = useState<EventItem[]>([]);
  const [photoAlbums, setPhotoAlbums] = useState<PhotoAlbum[]>([]);
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [committee, setCommittee] = useState<CommitteeMember[]>([]);
  const [volunteerApps, setVolunteerApps] = useState<VolunteerApplication[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [settings, setSettings] = useState<WebsiteSettings>({
    id: 'current',
    organization_name: 'श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर',
    tagline: 'समाजसेवा, संस्कृती, एकता आणि जनकल्याण!',
    footer_tagline: 'स्वराज्याच्या प्रेरणेतून, समाजसेवेच्या वाटेवर!',
    contact_phone: '+91 98765 43210',
    contact_phone_alt: '+91 91234 56789',
    contact_email: 'info@shivajibrigadenagpur.org',
    office_address: 'पारडी, नागपूर, महाराष्ट्र - ४४००३५',
    whatsapp_number: '919876543210',
    garba_years: '१७ वर्षांची परंपरा',
    dahi_handi_years: '३ वर्षांची परंपरा',
    total_volunteers: '५००+',
    total_beneficiaries: '१५,०००+',
    hero_title: 'श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर',
    hero_subtitle: 'समाजसेवा, संस्कृती, एकता आणि जनकल्याण!'
  });

  const [loading, setLoading] = useState(true);

  // Fetch all data from Supabase backend
  const loadAllData = useCallback(async () => {
    try {
      const [
        fetchedEvents,
        fetchedAlbums,
        fetchedGallery,
        fetchedAnnouncements,
        fetchedCommittee,
        fetchedVolunteers,
        fetchedContacts,
        fetchedSettings
      ] = await Promise.all([
        DataService.getEvents(),
        DataService.getPhotoAlbums(),
        DataService.getGalleryImages(),
        DataService.getAnnouncements(),
        DataService.getCommitteeMembers(),
        DataService.getVolunteerApplications(),
        DataService.getContactMessages(),
        DataService.getSettings()
      ]);

      setEvents(fetchedEvents);
      setPhotoAlbums(fetchedAlbums);
      setGalleryImages(fetchedGallery);
      setAnnouncements(fetchedAnnouncements);
      setCommittee(fetchedCommittee);
      setVolunteerApps(fetchedVolunteers);
      setContactMessages(fetchedContacts);
      setSettings(fetchedSettings);
    } catch (err) {
      console.error('Error loading Supabase backend data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();

    // Listen for local tab/storage events
    const handleDataUpdate = () => {
      loadAllData();
    };
    window.addEventListener('sb_data_updated', handleDataUpdate);
    window.addEventListener('storage', handleDataUpdate);

    // Setup Supabase Realtime multi-device subscription
    const unsubscribeRealtime = subscribeToRealtimeChanges((table) => {
      console.log('Live realtime synchronization event received for:', table);
      loadAllData();
    });

    return () => {
      window.removeEventListener('sb_data_updated', handleDataUpdate);
      window.removeEventListener('storage', handleDataUpdate);
      unsubscribeRealtime();
    };
  }, [loadAllData]);

  // Handle page navigation
  const handleNavigate = (page: string) => {
    if (page === 'admin-dashboard' && !isAdmin) {
      setCurrentPage('admin-login');
    } else {
      setCurrentPage(page);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-amber-50/50 flex flex-col items-center justify-center p-4">
        <div className="relative">
          <img
            src="/images/logo.jpg"
            alt="Logo"
            className="w-20 h-20 rounded-full border-4 border-saffron-500 shadow-xl animate-pulse"
          />
        </div>
        <div className="mt-4 text-sm font-bold text-maroon-900 font-devanagari">
          श्री छत्रपती शिवाजी ब्रिगेड, नागपूर...
        </div>
        <div className="mt-1 text-xs text-saffron-600">डेटा लोड होत आहे...</div>
      </div>
    );
  }

  // Render Page Content
  const renderContent = () => {
    switch (currentPage) {
      case 'about':
        return <AboutPage settings={settings} onNavigate={handleNavigate} />;
      case 'events':
        return <EventsPage events={events} onNavigate={handleNavigate} />;
      case 'social-work':
        return <SocialWorkPage events={events} onNavigate={handleNavigate} />;
      case 'gallery':
        return (
          <GalleryPage
            images={galleryImages}
            albums={photoAlbums}
            onOpenLightbox={(img) => setActiveLightboxImage(img)}
            onNavigate={handleNavigate}
          />
        );
      case 'upcoming':
        return <UpcomingEventsPage onNavigate={handleNavigate} />;
      case 'team':
        return <TeamPage committee={committee} onNavigate={handleNavigate} />;
      case 'journey':
        return <JourneyPage onNavigate={handleNavigate} />;
      case 'contact':
        return <ContactPage settings={settings} />;
      case 'join':
        return <JoinUsPage />;
      case 'admin-login':
        return (
          <AdminLoginPage
            onLoginSuccess={() => handleNavigate('admin-dashboard')}
            onNavigateHome={() => handleNavigate('home')}
          />
        );
      case 'admin-dashboard':
        if (!isAdmin) {
          return (
            <AdminLoginPage
              onLoginSuccess={() => handleNavigate('admin-dashboard')}
              onNavigateHome={() => handleNavigate('home')}
            />
          );
        }
        return (
          <AdminDashboardPage
            events={events}
            photoAlbums={photoAlbums}
            galleryImages={galleryImages}
            announcements={announcements}
            committee={committee}
            volunteerApps={volunteerApps}
            contactMessages={contactMessages}
            settings={settings}
            onRefreshData={loadAllData}
            onNavigateHome={() => handleNavigate('home')}
          />
        );
      case 'home':
      default:
        return (
          <HomePage
            settings={settings}
            events={events}
            galleryImages={galleryImages}
            announcements={announcements}
            committee={committee}
            onNavigate={handleNavigate}
            onOpenLightbox={(img) => setActiveLightboxImage(img)}
          />
        );
    }
  };

  const isAdminView = currentPage === 'admin-dashboard';
  const pendingInquiriesCount =
    contactMessages.filter((m) => !m.is_read).length +
    volunteerApps.filter((v) => v.status === 'pending').length;

  return (
    <div className="min-h-screen flex flex-col bg-amber-50/20 text-stone-900 selection:bg-saffron-500 selection:text-white">
      {/* Navbar (hidden in clean full admin view) */}
      {!isAdminView && (
        <>
          <Navbar
            settings={settings}
            currentPage={currentPage}
            onNavigate={handleNavigate}
            pendingInquiriesCount={pendingInquiriesCount}
          />
          {/* Announcement ticker only on home page */}
          {currentPage === 'home' && (
            <AnnouncementBar
              announcements={announcements}
              onViewAll={() => handleNavigate('upcoming')}
            />
          )}
        </>
      )}

      {/* Main Page Area */}
      <main className="flex-1">{renderContent()}</main>

      {/* Footer (hidden in admin view) */}
      {!isAdminView && <Footer settings={settings} onNavigate={handleNavigate} />}

      {/* Mobile-First Bottom Floating Thumb Navigation */}
      {!isAdminView && (
        <MobileBottomNav currentPage={currentPage} onNavigate={handleNavigate} />
      )}

      {/* Full-Screen Lightbox Modal */}
      <LightboxModal
        image={activeLightboxImage}
        images={galleryImages}
        onClose={() => setActiveLightboxImage(null)}
        onSelectImage={(img) => setActiveLightboxImage(img)}
      />
    </div>
  );
};
