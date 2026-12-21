import React, { useState, useEffect, useCallback } from 'react';
import { AdminPageId } from './types';
import { useAuth } from './hooks/useAuth';
import { useToast } from './hooks/useToast';
import { AdminLayout } from './layouts/AdminLayout';
import { ToastContainer } from './components/ToastContainer';
import { fetchOverview } from './services/api';

import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { EventsPage } from './pages/EventsPage';
import { GalleryPage } from './pages/GalleryPage';
import { ActivitiesPage } from './pages/ActivitiesPage';
import { TeamPage } from './pages/TeamPage';
import { AnnouncementsPage } from './pages/AnnouncementsPage';
import { AboutPage } from './pages/AboutPage';
import { MessagesPage } from './pages/MessagesPage';
import { SettingsPage } from './pages/SettingsPage';

export const App: React.FC = () => {
  const { admin, setAdmin, loading, signOut } = useAuth();
  const { toasts, notify, dismiss } = useToast();
  const [activePage, setActivePage] = useState<AdminPageId>('dashboard');
  const [unreadCount, setUnreadCount] = useState(0);

  const syncUnreadCount = useCallback(async () => {
    try {
      const overview = await fetchOverview();
      setUnreadCount(overview.stats.unreadContacts);
    } catch {
      // Ignore silent badge refresh failures
    }
  }, []);

  useEffect(() => {
    if (!admin) return;
    let active = true;
    Promise.resolve().then(() => {
      if (active) return syncUnreadCount();
    });
    return () => {
      active = false;
    };
  }, [admin, activePage, syncUnreadCount]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center text-sm font-semibold">
        Verifying administrator session...
      </div>
    );
  }

  if (!admin) {
    return (
      <>
        <LoginPage
          onSuccess={(profile) => {
            setAdmin(profile);
            notify('success', `Signed in as ${profile.email}`);
          }}
        />
        <ToastContainer toasts={toasts} onDismiss={dismiss} />
      </>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case 'events':
        return <EventsPage onNotify={notify} />;
      case 'gallery':
        return <GalleryPage onNotify={notify} />;
      case 'activities':
        return <ActivitiesPage onNotify={notify} />;
      case 'team':
        return <TeamPage onNotify={notify} />;
      case 'announcements':
        return <AnnouncementsPage onNotify={notify} />;
      case 'about':
        return <AboutPage onNotify={notify} />;
      case 'messages':
        return <MessagesPage onNotify={notify} />;
      case 'settings':
        return <SettingsPage onNotify={notify} />;
      case 'dashboard':
      default:
        return (
          <DashboardPage
            onNavigate={setActivePage}
            onError={(msg) => notify('error', msg)}
          />
        );
    }
  };

  return (
    <>
      <AdminLayout
        admin={admin}
        activePage={activePage}
        onNavigate={setActivePage}
        onLogout={signOut}
        unreadMessagesCount={unreadCount}
      >
        {renderPage()}
      </AdminLayout>
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </>
  );
};
