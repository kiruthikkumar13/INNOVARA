export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted iframe environments
  }
}

export function removeStorage(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

export const STORAGE_KEYS = {
  session: 'innovara_session_v1',
  users: 'innovara_users_v1',
  innovations: 'innovara_innovations_v2',
  savedInnovations: 'innovara_saved_innovations_v1',
  savedOpportunities: 'innovara_saved_opportunities_v1',
  trackedOpportunities: 'innovara_tracked_opps_v3',
  teamProjects: 'innovara_team_projects_v3',
  teamApplications: 'innovara_team_apps_v3',
  requests: 'innovara_requests_v2',
  evaluations: 'innovara_evaluations_v2',
  mentorThreads: 'innovara_mentor_threads_v1',
  safetyReports: 'innovara_safety_reports_v1',
  complaints: 'innovara_complaints_v4',
  verificationRequests: 'innovara_verifications_v4',
  auditLogs: 'innovara_audit_logs_v4',
  notifications: 'innovara_notifications_v1',
  activities: 'innovara_activities_v1',
  appliedOpportunities: 'innovara_applied_opportunities_v1',
  portalState: 'innovara_two_portal_v1',
} as const;
