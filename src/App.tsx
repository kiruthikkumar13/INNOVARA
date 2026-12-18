import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PlatformDataProvider } from './context/PlatformDataContext';
import { PortalProvider, usePortal } from './context/PortalContext';
import { ToastProvider } from './context/ToastContext';
import { LoginGatePage } from './components/auth/LoginGatePage';

import { HomePage } from './pages/public/HomePage';
import { ExplorePage } from './pages/public/ExplorePage';
import { InnovationDetailPage } from './pages/public/InnovationDetailPage';
import { CreatorProfilePage } from './pages/public/CreatorProfilePage';
import { PublishInnovationPage } from './pages/public/PublishInnovationPage';
import { AILabPage } from './pages/public/AILabPage';
import { StudentHubPage } from './pages/public/StudentHubPage';
import { TeamFinderPage } from './pages/public/TeamFinderPage';
import { OpportunitiesPage } from './pages/public/OpportunitiesPage';
import { CollaborationPage } from './pages/public/CollaborationPage';
import { TrustSafetyPage } from './pages/public/TrustSafetyPage';
import { AboutPage } from './pages/public/AboutPage';
import { LoginPage } from './pages/public/LoginPage';
import { GetStartedPage } from './pages/public/GetStartedPage';
import { PortalAuthPage } from './pages/public/PortalAuthPage';
import { NotFoundPage } from './pages/public/NotFoundPage';

import {
  StudentCommunityPage,
  StudentOverviewPage,
  StudentPortfolioPage,
  StudentProfilePage,
  StudentProjectsPage,
  StudentTeammatesPage,
} from './pages/portal/StudentViewsA';
import {
  StudentAIMentorPage,
  StudentApplicationsPage,
  StudentConnectionsPage,
  StudentMessagesPage,
  StudentNotificationsPage,
  StudentOpportunitiesListPage,
  StudentSettingsPage,
  StudentStartupBuilderPage,
} from './pages/portal/StudentViewsB';
import {
  PartnerDiscoverStudentsPage,
  PartnerOrgProfilePage,
  PartnerOverviewPage,
  PartnerPortfoliosPage,
  PartnerPostOpportunityPage,
  PartnerTeamsPage,
} from './pages/portal/PartnerViewsA';
import {
  PartnerApplicationsPage,
  PartnerMarketplacePage,
  PartnerMessagesPage,
  PartnerNotificationsPage,
  PartnerRequestsPage,
  PartnerSettingsPage,
  PartnerShortlistedPage,
} from './pages/portal/PartnerViewsB';

import { DashboardHome } from './pages/dashboard/DashboardHome';
import { AdminModerationPage } from './pages/dashboard/AdminModerationPage';
import {
  DashboardInnovationsPage,
  DashboardProfilePage,
  DashboardRequestsPage,
  DashboardSavedPage,
} from './pages/dashboard/DashboardSubpages';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

const PUBLIC_AUTH_PATHS = new Set(['/login', '/portal/student/auth', '/portal/partner/auth']);

function RequireAuthGate({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const { currentAccount } = usePortal();
  const { isAuthenticated } = useAuth();

  if (!currentAccount && !isAuthenticated && !PUBLIC_AUTH_PATHS.has(pathname)) {
    return <LoginGatePage />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <PlatformDataProvider>
          <PortalProvider>
            <BrowserRouter>
              <ScrollToTop />
              <RequireAuthGate>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/explore" element={<ExplorePage />} />
                  <Route path="/marketplace" element={<ExplorePage />} />
                  <Route path="/innovation/:id" element={<InnovationDetailPage />} />
                  <Route path="/creator/:id" element={<CreatorProfilePage />} />
                  <Route path="/publish" element={<PublishInnovationPage />} />
                  <Route path="/publish/:id" element={<PublishInnovationPage />} />
                  <Route path="/ai-lab" element={<AILabPage defaultTab="evaluator" />} />
                  <Route path="/ai-lab/mentor" element={<AILabPage defaultTab="mentor" />} />
                  <Route path="/mentor" element={<AILabPage defaultTab="mentor" />} />
                  <Route path="/student-hub" element={<StudentHubPage />} />
                  <Route path="/student-hub/team-finder" element={<StudentHubPage defaultTab="teams" />} />
                  <Route path="/team-finder" element={<TeamFinderPage />} />
                  <Route path="/opportunities" element={<OpportunitiesPage />} />
                  <Route path="/collaboration" element={<CollaborationPage />} />
                  <Route path="/trust-safety" element={<TrustSafetyPage />} />
                  <Route path="/idea-protection" element={<TrustSafetyPage defaultTab="protection" />} />
                  <Route path="/transparency" element={<TrustSafetyPage defaultTab="transparency" />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/get-started" element={<GetStartedPage />} />

                  {/* Two-Portal Ecosystem Authentication */}
                  <Route path="/portal/student/auth" element={<PortalAuthPage portal="STUDENT" />} />
                  <Route path="/portal/partner/auth" element={<PortalAuthPage portal="PARTNER" />} />

                  {/* Portal A: Student Portal (15 views) */}
                  <Route path="/student" element={<StudentOverviewPage />} />
                  <Route path="/student/overview" element={<StudentOverviewPage />} />
                  <Route path="/student/profile" element={<StudentProfilePage />} />
                  <Route path="/student/portfolio" element={<StudentPortfolioPage />} />
                  <Route path="/student/projects" element={<StudentProjectsPage />} />
                  <Route path="/student/teammates" element={<StudentTeammatesPage />} />
                  <Route path="/student/community" element={<StudentCommunityPage />} />
                  <Route path="/student/startup-builder" element={<StudentStartupBuilderPage />} />
                  <Route path="/student/internships" element={<StudentOpportunitiesListPage kind="Internship" />} />
                  <Route path="/student/jobs" element={<StudentOpportunitiesListPage kind="Job" />} />
                  <Route path="/student/applications" element={<StudentApplicationsPage />} />
                  <Route path="/student/connections" element={<StudentConnectionsPage />} />
                  <Route path="/student/messages" element={<StudentMessagesPage />} />
                  <Route path="/student/ai-mentor" element={<StudentAIMentorPage />} />
                  <Route path="/student/notifications" element={<StudentNotificationsPage />} />
                  <Route path="/student/settings" element={<StudentSettingsPage />} />

                  {/* Portal B: Business / Partner Portal (14 views) */}
                  <Route path="/partner" element={<PartnerOverviewPage />} />
                  <Route path="/partner/overview" element={<PartnerOverviewPage />} />
                  <Route path="/partner/profile" element={<PartnerOrgProfilePage />} />
                  <Route path="/partner/discover" element={<PartnerDiscoverStudentsPage />} />
                  <Route path="/partner/portfolios" element={<PartnerPortfoliosPage />} />
                  <Route path="/partner/post-internship" element={<PartnerPostOpportunityPage kind="Internship" />} />
                  <Route path="/partner/post-job" element={<PartnerPostOpportunityPage kind="Job" />} />
                  <Route path="/partner/teams" element={<PartnerTeamsPage />} />
                  <Route path="/partner/marketplace" element={<PartnerMarketplacePage />} />
                  <Route path="/partner/applications" element={<PartnerApplicationsPage />} />
                  <Route path="/partner/shortlisted" element={<PartnerShortlistedPage />} />
                  <Route path="/partner/messages" element={<PartnerMessagesPage />} />
                  <Route path="/partner/requests" element={<PartnerRequestsPage />} />
                  <Route path="/partner/notifications" element={<PartnerNotificationsPage />} />
                  <Route path="/partner/settings" element={<PartnerSettingsPage />} />

                  {/* Existing Legacy / Admin Governance Dashboards */}
                  <Route path="/dashboard" element={<DashboardHome />} />
                  <Route path="/admin/moderation" element={<AdminModerationPage />} />
                  <Route path="/dashboard/innovations" element={<DashboardInnovationsPage />} />
                  <Route path="/dashboard/saved" element={<DashboardSavedPage />} />
                  <Route path="/dashboard/requests" element={<DashboardRequestsPage />} />
                  <Route path="/dashboard/profile" element={<DashboardProfilePage />} />

                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </RequireAuthGate>
            </BrowserRouter>
          </PortalProvider>
        </PlatformDataProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
