import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Calendar,
  Compass,
  FileText,
  Handshake,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  Shield,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useAuth } from '../../context/AuthContext';
import { getRoleDefinition } from '../../data/mockData';
import { NotificationPanel } from '../ui/NotificationPanel';
import { Button } from '../ui/Button';

interface DashboardLayoutProps {
  title: string;
  breadcrumb?: string;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}

export function DashboardLayout({
  title,
  breadcrumb = 'Workspace',
  headerAction,
  children,
}: DashboardLayoutProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;
  const roleDef = getRoleDefinition(user.role);

  const sidebarItems = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/dashboard/innovations', label: roleDef.dashboardGroup === 'creator' ? 'My Innovations' : 'Innovation Catalog', icon: FileText },
    { to: '/publish', label: 'Publish Innovation', icon: FileText },
    { to: '/dashboard/saved', label: 'Saved Items', icon: Bookmark },
    { to: '/dashboard/requests', label: roleDef.dashboardGroup === 'buyer' ? 'Inquiries & Collab' : roleDef.dashboardGroup === 'investor' ? 'Interest Requests' : 'Requests & Activity', icon: MessageSquare },
    { to: '/ai-lab', label: 'AI Evaluator', icon: Sparkles },
    { to: '/ai-lab/mentor', label: 'AI Mentor', icon: MessageSquare },
    { to: '/team-finder', label: 'Team Finder', icon: Users },
    { to: '/collaboration', label: 'Collaboration', icon: Handshake },
    { to: '/opportunities', label: 'Opportunities', icon: Calendar },
    { to: '/explore', label: 'Marketplace', icon: Compass },
    { to: '/trust-safety', label: 'Trust & Safety', icon: Shield },
    ...(roleDef.dashboardGroup === 'admin'
      ? [{ to: '/admin/moderation', label: 'Moderation & Audit', icon: Shield }]
      : []),
    { to: '/dashboard/profile', label: 'Profile & Settings', icon: Settings },
  ];

  const handleSignOut = () => {
    logout();
    navigate('/');
  };

  const renderNav = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-5 border-b border-white/10">
        <Link to="/" onClick={onNavigate} aria-label="Return to INNOVARA homepage">
          <BrandMark inverted />
        </Link>
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            className="text-white/75 hover:text-white p-1 cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="px-5 py-4 border-b border-white/10">
        <p className="text-sm font-semibold text-white truncate">{user.name}</p>
        <p className="text-xs text-white/65 truncate mt-0.5">{roleDef.label}</p>
        {user.isDemo && (
          <p className="mt-1.5 text-[11px] font-medium text-[#EAB308]">
            Demo Account · Sample Data
          </p>
        )}
      </div>

      <nav aria-label="Dashboard navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-white/12 text-white'
                    : 'text-white/70 hover:bg-white/6 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3 space-y-1">
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/70 hover:bg-white/6 hover:text-white transition-colors"
        >
          <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Public Website</span>
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/70 hover:bg-white/6 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F8FA] text-[#172B3A] flex">
      <aside className="hidden lg:block w-[252px] shrink-0 bg-[#0B1F33] sticky top-0 h-screen">
        {renderNav()}
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0B1F33]/55"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[268px] max-w-[85vw] bg-[#0B1F33] h-full shadow-2xl">
            {renderNav(() => setDrawerOpen(false))}
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#102A43] cursor-pointer shrink-0"
              aria-label="Open dashboard menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-[#64748B] truncate">
                {breadcrumb} / {roleDef.shortLabel}
              </p>
              <h1 className="text-base sm:text-lg font-semibold text-[#102A43] truncate">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {headerAction}
            <NotificationPanel />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1280px] w-full mx-auto">
          {children}
        </main>

        <footer className="px-4 sm:px-6 lg:px-8 py-4 border-t border-[#E2E8F0] bg-white/60 text-xs text-[#64748B] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>INNOVARA Dashboard · Demonstration workspace using sample records</span>
          <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
            Switch Demo Role
          </Button>
        </footer>
      </div>
    </div>
  );
}
