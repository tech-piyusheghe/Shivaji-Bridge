import React, { useState } from 'react';
import {
  LayoutDashboard,
  Calendar,
  Image as ImageIcon,
  Sparkles,
  Users,
  Bell,
  Building2,
  Mail,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import { AdminPageId, AdminProfile } from '../types';

interface AdminLayoutProps {
  admin: AdminProfile;
  activePage: AdminPageId;
  onNavigate: (page: AdminPageId) => void;
  onLogout: () => void;
  unreadMessagesCount?: number;
  children: React.ReactNode;
}

const PUBLIC_SITE_URL = import.meta.env.VITE_PUBLIC_SITE_URL || 'http://localhost:5173';

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  admin,
  activePage,
  onNavigate,
  onLogout,
  unreadMessagesCount = 0,
  children,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems: {
    id: AdminPageId;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'events', label: 'Events Management', icon: Calendar },
    { id: 'gallery', label: 'Gallery Management', icon: ImageIcon },
    { id: 'activities', label: 'Activities Management', icon: Sparkles },
    { id: 'team', label: 'Team Management', icon: Users },
    { id: 'announcements', label: 'Announcements', icon: Bell },
    { id: 'about', label: 'About Organization', icon: Building2 },
    { id: 'messages', label: 'Contact Messages', icon: Mail, badge: unreadMessagesCount },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const activeTitle = navItems.find((n) => n.id === activePage)?.label || 'Dashboard';

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col lg:flex-row">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/60 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-68 bg-slate-950 text-slate-200 flex flex-col border-r border-slate-800 transition-transform duration-300 shrink-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-5 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/logo.jpg"
              alt="Shivaji Brigade Logo"
              className="w-10 h-10 rounded-full object-cover border-2 border-orange-500 shrink-0"
            />
            <div className="min-w-0">
              <div className="font-extrabold text-sm text-white truncate">Shivaji Brigade</div>
              <div className="text-[11px] font-semibold text-orange-400 truncate">
                Admin Control Panel
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 text-slate-400 hover:text-white"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-orange-600 text-white shadow'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                      active ? 'bg-white/20 text-white' : 'bg-rose-600 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2.5">
          <div className="text-[11px] text-slate-400 px-1 truncate">
            {admin.fullName} ({admin.role})
          </div>
          <a
            href={PUBLIC_SITE_URL}
            target="_blank"
            rel="noreferrer"
            className="w-full bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-bold py-2 px-3 rounded-xl inline-flex items-center justify-center gap-2"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open Public Website</span>
          </a>
          <button
            type="button"
            onClick={onLogout}
            className="w-full bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white text-xs font-bold py-2 px-3 rounded-xl inline-flex items-center justify-center gap-2 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
              {activeTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-block text-xs text-slate-500">{admin.email}</span>
            <a
              href={PUBLIC_SITE_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Live Site</span>
            </a>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
