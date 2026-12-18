import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  Building2,
  ClipboardList,
  Compass,
  FolderKanban,
  GraduationCap,
  Handshake,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Search,
  Settings,
  Star,
  Users,
  X,
} from 'lucide-react';
import { BrandMark } from '../layout/BrandMark';
import { Button } from '../ui/Button';
import { usePortal } from '../../context/PortalContext';

const PARTNER_NAV = [
  { to: '/partner/overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/partner/profile', label: 'Organization Profile', icon: Building2 },
  { to: '/partner/discover', label: 'Discover Students', icon: Search },
  { to: '/partner/portfolios', label: 'Student Portfolios', icon: FolderKanban },
  { to: '/partner/post-internship', label: 'Post Internship', icon: GraduationCap },
  { to: '/partner/post-job', label: 'Post Jobs', icon: Briefcase },
  { to: '/partner/teams', label: 'Find Project Teams', icon: Users },
  { to: '/partner/marketplace', label: 'Innovation Marketplace', icon: Compass },
  { to: '/partner/applications', label: 'Applications', icon: ClipboardList },
  { to: '/partner/shortlisted', label: 'Shortlisted Candidates', icon: Star },
  { to: '/partner/messages', label: 'Messages', icon: MessageSquare },
  { to: '/partner/requests', label: 'Collaboration Requests', icon: Handshake },
  { to: '/partner/notifications', label: 'Notifications', icon: Bell },
  { to: '/partner/settings', label: 'Settings', icon: Settings },
];

export function PartnerPortalShell({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { currentPartner, currentStudent, unreadNotifications, logoutPortal } = usePortal();
  const navigate = useNavigate();

  if (!currentPartner) {
    return (
      <div className="min-h-screen bg-[#F6F8FA] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E2E8F0] rounded-xl p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#0B1F33] text-white">
            <Building2 className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-[#102A43]">Business / Partner Portal Access Required</h1>
          <p className="text-sm text-[#64748B]">
            {currentStudent
              ? 'You are currently signed in as a Student. Switch to a Business / Partner account to access hiring, discovery, and project brief workspaces.'
              : 'Sign in or register with a Business / Partner account to discover student talent, post internships and jobs, and collaborate with teams.'}
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            <Button variant="navy" size="sm" onClick={() => navigate('/portal/partner/auth')}>
              Enter Partner Portal
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate('/')}>
              Homepage
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const renderSidebar = (onClose?: () => void) => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-5 border-b border-white/10">
        <Link to="/partner/overview" onClick={onClose}>
          <BrandMark inverted />
        </Link>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="text-white/75 hover:text-white p-1 cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>
      <div className="px-5 py-3.5 border-b border-white/10">
        <p className="text-[11px] font-mono text-[#EAB308] uppercase tracking-wide">Business &amp; Partner Portal</p>
        <p className="text-sm font-semibold text-white truncate mt-0.5">{currentPartner.organizationName}</p>
        <p className="text-xs text-white/65 truncate">{currentPartner.orgType} · {currentPartner.verificationStatus}</p>
      </div>
      <nav aria-label="Partner portal navigation" className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
        {PARTNER_NAV.map((item) => {
          const Icon = item.icon;
          const badge = item.to === '/partner/notifications' && unreadNotifications > 0 ? unreadNotifications : null;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${
                  isActive ? 'bg-[#15966B] text-white' : 'text-white/75 hover:bg-white/8 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </span>
              {badge !== null && (
                <span className="font-mono text-[10px] font-semibold bg-[#EAB308] text-[#102A43] rounded-full px-1.5 py-0.5 tabular-nums">
                  {badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>
      <div className="border-t border-white/10 p-3 space-y-1">
        <Link
          to="/trust-safety"
          onClick={onClose}
          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-white/70 hover:bg-white/8 hover:text-white"
        >
          <Home className="h-3.5 w-3.5" />
          <span>Trust &amp; Safety</span>
        </Link>
        <button
          type="button"
          onClick={() => {
            logoutPortal();
            navigate('/');
          }}
          className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-white/70 hover:bg-white/8 hover:text-white cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F8FA] text-[#172B3A] flex">
      <aside className="hidden lg:block w-[256px] shrink-0 bg-[#0B1F33] sticky top-0 h-screen">
        {renderSidebar()}
      </aside>
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#0B1F33]/55" onClick={() => setDrawerOpen(false)} />
          <aside className="relative z-10 w-[268px] bg-[#0B1F33] h-full shadow-2xl">
            {renderSidebar(() => setDrawerOpen(false))}
          </aside>
        </div>
      )}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#102A43] cursor-pointer"
              aria-label="Open partner menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] text-[#102A43] font-medium truncate">
                Partner Portal {subtitle ? `· ${subtitle}` : ''}
              </p>
              <h1 className="text-base sm:text-lg font-semibold text-[#102A43] truncate">{title}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link to="/explore" className="hidden sm:inline-flex px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] text-xs font-medium text-[#102A43] hover:bg-[#F6F8FA]">
              Marketplace
            </Link>
            {action}
            <Link
              to="/partner/notifications"
              className="relative p-2 rounded-lg border border-[#E2E8F0] text-[#102A43] hover:bg-[#F6F8FA]"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-[#15966B] text-white text-[10px] font-mono flex items-center justify-center">
                  {unreadNotifications}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => {
                logoutPortal();
                navigate('/');
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-[#102A43] hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors cursor-pointer"
              aria-label="Logout"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1280px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
