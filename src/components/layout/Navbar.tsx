import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Building2, GraduationCap, LogOut, Menu, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useAuth } from '../../context/AuthContext';
import { usePortal } from '../../context/PortalContext';
import { Button } from '../ui/Button';

const NAV_LINKS = [
  { to: '/explore', label: 'Marketplace' },
  { to: '/ai-lab', label: 'AI Lab' },
  { to: '/student-hub', label: 'Student Hub' },
  { to: '/opportunities', label: 'Opportunities' },
  { to: '/trust-safety', label: 'Trust & Safety' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const { currentStudent, currentPartner, logoutPortal } = usePortal();
  const location = useLocation();
  const navigate = useNavigate();

  const isSignedIn = Boolean(currentStudent || currentPartner || (isAuthenticated && user));

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const handleSignOut = () => {
    logoutPortal();
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0]">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 min-w-0">
          <Link
            to={currentStudent ? '/student/overview' : currentPartner ? '/partner/overview' : '/'}
            className="shrink-0 whitespace-nowrap"
            aria-label="INNOVARA Home"
          >
            <BrandMark />
          </Link>

          {/* Show only the active portal's dashboard link while logged in */}
          <div className="hidden lg:flex items-center gap-2 pl-4 border-l border-[#E2E8F0]">
            {currentStudent && (
              <NavLink
                to="/student/overview"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 bg-[#15966B] text-white"
              >
                <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                Student Dashboard
              </NavLink>
            )}
            {currentPartner && (
              <NavLink
                to="/partner/overview"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 bg-[#0B1F33] text-white"
              >
                <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                Partner Dashboard
              </NavLink>
            )}
            {!currentStudent && !currentPartner && (
              <>
                <NavLink
                  to="/portal/student/auth"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 bg-[#F6F8FA] text-[#102A43] border border-[#E2E8F0] hover:border-[#15966B]"
                >
                  <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                  Student Portal
                </NavLink>
                <NavLink
                  to="/portal/partner/auth"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 bg-[#F6F8FA] text-[#102A43] border border-[#E2E8F0] hover:border-[#0B1F33]"
                >
                  <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Partner Portal
                </NavLink>
              </>
            )}
          </div>
        </div>

        <nav
          aria-label="Primary navigation"
          className="hidden xl:flex items-center gap-5"
        >
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-[13px] font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  isActive
                    ? 'text-[#102A43] border-[#15966B]'
                    : 'text-[#64748B] border-transparent hover:text-[#102A43]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2 shrink-0">
          {isSignedIn ? (
            <>
              {isAuthenticated && user && !currentStudent && !currentPartner && (
                <Button variant="navy" size="sm" onClick={() => navigate('/dashboard')}>
                  Role Dashboard
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={handleSignOut}>
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign Out
              </Button>
            </>
          ) : (
            <Button variant="primary" size="sm" onClick={() => navigate('/')}>
              Demo Login
            </Button>
          )}
        </div>

        <div className="flex lg:hidden items-center gap-2 shrink-0">
          {currentStudent && (
            <button
              type="button"
              onClick={() => navigate('/student/overview')}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#15966B] text-white hover:bg-[#117d59] transition-colors cursor-pointer"
              aria-label="Go to Student Dashboard"
              title="Student Dashboard"
            >
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
          {currentPartner && (
            <button
              type="button"
              onClick={() => navigate('/partner/overview')}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#0B1F33] text-white hover:bg-[#102A43] transition-colors cursor-pointer"
              aria-label="Go to Partner Dashboard"
              title="Partner Dashboard"
            >
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#102A43] hover:bg-[#F6F8FA] cursor-pointer"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E2E8F0] bg-white px-4 sm:px-6 pb-5 pt-3 shadow-lg space-y-3">
          {/* Show only the active portal's dashboard link in mobile menu */}
          <div className="grid grid-cols-1 gap-2">
            {currentStudent && (
              <Button variant="primary" fullWidth size="sm" onClick={() => navigate('/student/overview')}>
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                Student Dashboard
              </Button>
            )}
            {currentPartner && (
              <Button variant="navy" fullWidth size="sm" onClick={() => navigate('/partner/overview')}>
                <Building2 className="h-4 w-4" aria-hidden="true" />
                Partner Dashboard
              </Button>
            )}
          </div>

          <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[#E2E8F0]/70">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `py-2.5 text-sm font-medium transition-colors ${isActive ? 'text-[#15966B]' : 'text-[#172B3A]'}`
              }
            >
              Home Overview
            </NavLink>
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `py-2.5 text-sm font-medium transition-colors ${
                    isActive ? 'text-[#15966B]' : 'text-[#172B3A] hover:text-[#102A43]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {isSignedIn ? (
            <Button variant="outline" fullWidth size="sm" onClick={handleSignOut}>
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </Button>
          ) : (
            <Button variant="primary" fullWidth size="sm" onClick={() => navigate('/')}>
              Demo Login
            </Button>
          )}
        </div>
      )}
    </header>
  );
}
