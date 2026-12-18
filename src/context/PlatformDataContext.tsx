import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  CREATOR_PROFILES,
  INITIAL_ACTIVITIES,
  INITIAL_COLLABORATIONS,
  INITIAL_EVALUATIONS,
  INITIAL_INNOVATIONS,
  INITIAL_MENTOR_THREADS,
  INITIAL_NOTIFICATIONS,
  INITIAL_REQUESTS,
  INITIAL_SAFETY_REPORTS,
} from '../data/mockData';
import {
  COLLABORATION_NETWORK_MEMBERS,
  INITIAL_TEAM_APPLICATIONS,
  INITIAL_TEAM_PROJECTS,
  INITIAL_TRACKED_OPPORTUNITIES,
  SAMPLE_STUDENT_PROFILES,
  STAGE3_OPPORTUNITIES,
} from '../data/stage3Data';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_COMPLAINTS,
  INITIAL_VERIFICATION_REQUESTS,
} from '../data/stage4Data';
import { readStorage, STORAGE_KEYS, writeStorage } from '../services/storage';
import {
  ActivityItem,
  AIEvaluationReport,
  AuditLogEntry,
  CollaborationPosting,
  CollaborationRequest,
  ComplaintRecord,
  ComplaintStatus,
  CreatorProfile,
  Innovation,
  MentorThread,
  NetworkMember,
  NotificationItem,
  Opportunity,
  SafetyReport,
  StudentProfile,
  TeamApplication,
  TeamApplicationStatus,
  TeamProject,
  TrackedApplicationStatus,
  TrackedOpportunity,
  UserRole,
  VerificationRequest,
  VerificationStatus,
} from '../types';

interface PlatformDataContextValue {
  innovations: Innovation[];
  creators: CreatorProfile[];
  studentProfiles: StudentProfile[];
  networkMembers: NetworkMember[];
  teamProjects: TeamProject[];
  teamApplications: TeamApplication[];
  opportunities: Opportunity[];
  trackedOpportunities: TrackedOpportunity[];
  collaborations: CollaborationPosting[];
  requests: CollaborationRequest[];
  evaluations: AIEvaluationReport[];
  mentorThreads: MentorThread[];
  safetyReports: SafetyReport[];
  complaints: ComplaintRecord[];
  verificationRequests: VerificationRequest[];
  auditLogs: AuditLogEntry[];
  notifications: NotificationItem[];
  activities: ActivityItem[];
  savedInnovationIds: string[];
  savedOpportunityIds: string[];
  appliedOpportunityIds: string[];
  unreadNotificationCount: number;
  toggleSaveInnovation: (id: string) => boolean;
  toggleSaveOpportunity: (id: string) => boolean;
  upsertTrackedOpportunity: (
    opportunity: Opportunity,
    patch: Partial<Pick<TrackedOpportunity, 'status' | 'reminderEnabled' | 'notes'>>,
  ) => void;
  removeTrackedOpportunity: (opportunityId: string) => void;
  applyToOpportunity: (opportunity: Opportunity, applicantName: string) => void;
  addTeamProject: (project: TeamProject) => void;
  applyToTeamProject: (app: Omit<TeamApplication, 'id' | 'status' | 'createdAt'>) => void;
  updateTeamApplicationStatus: (id: string, status: TeamApplicationStatus) => void;
  addInnovation: (innovation: Innovation) => void;
  updateInnovation: (innovation: Innovation) => void;
  updateInnovationProtection: (
    id: string,
    patch: {
      visibility?: Innovation['visibility'];
      selectedCollaborators?: string[];
      ownershipDeclared?: boolean;
      ownershipStatement?: string;
      changeSummary: string;
      actorName: string;
      actorRole: UserRole;
    },
  ) => void;
  deleteInnovation: (id: string) => void;
  addRequest: (req: Omit<CollaborationRequest, 'id' | 'status' | 'createdAt'>) => void;
  updateRequestStatus: (id: string, status: CollaborationRequest['status']) => void;
  addEvaluation: (report: AIEvaluationReport) => void;
  saveMentorThreads: (threads: MentorThread[]) => void;
  addSafetyReport: (report: Omit<SafetyReport, 'id' | 'status' | 'createdAt'>) => void;
  updateSafetyReportStatus: (id: string, status: SafetyReport['status']) => void;
  submitComplaint: (
    input: Omit<
      ComplaintRecord,
      'id' | 'referenceCode' | 'status' | 'investigationNotes' | 'createdAt' | 'updatedAt' | 'isSampleData'
    >,
  ) => ComplaintRecord;
  addComplaintReporterReply: (id: string, replyText: string, actorName: string) => void;
  updateComplaintAdmin: (params: {
    id: string;
    status: ComplaintStatus;
    resolutionNote?: string;
    actorName: string;
    actorRole: UserRole;
  }) => boolean;
  addInvestigationNote: (params: {
    id: string;
    text: string;
    actorName: string;
    actorRole: UserRole;
  }) => boolean;
  submitVerificationRequest: (
    input: Omit<
      VerificationRequest,
      'id' | 'referenceCode' | 'status' | 'submittedAt' | 'updatedAt' | 'isSampleData'
    >,
  ) => VerificationRequest;
  updateVerificationStatus: (params: {
    id: string;
    status: VerificationStatus;
    reviewerNote: string;
    actorName: string;
    actorRole: UserRole;
  }) => boolean;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const PlatformDataContext = createContext<PlatformDataContextValue | undefined>(undefined);

export function PlatformDataProvider({ children }: { children: React.ReactNode }) {
  const [innovations, setInnovations] = useState<Innovation[]>(() =>
    readStorage(STORAGE_KEYS.innovations, INITIAL_INNOVATIONS),
  );
  const [creators] = useState<CreatorProfile[]>(CREATOR_PROFILES);
  const [studentProfiles] = useState<StudentProfile[]>(SAMPLE_STUDENT_PROFILES);
  const [networkMembers] = useState<NetworkMember[]>(COLLABORATION_NETWORK_MEMBERS);
  const [teamProjects, setTeamProjects] = useState<TeamProject[]>(() =>
    readStorage(STORAGE_KEYS.teamProjects, INITIAL_TEAM_PROJECTS),
  );
  const [teamApplications, setTeamApplications] = useState<TeamApplication[]>(() =>
    readStorage(STORAGE_KEYS.teamApplications, INITIAL_TEAM_APPLICATIONS),
  );
  const [opportunities] = useState<Opportunity[]>(STAGE3_OPPORTUNITIES);
  const [trackedOpportunities, setTrackedOpportunities] = useState<TrackedOpportunity[]>(() =>
    readStorage(STORAGE_KEYS.trackedOpportunities, INITIAL_TRACKED_OPPORTUNITIES),
  );
  const [collaborations] = useState<CollaborationPosting[]>(INITIAL_COLLABORATIONS);
  const [requests, setRequests] = useState<CollaborationRequest[]>(() =>
    readStorage(STORAGE_KEYS.requests, INITIAL_REQUESTS),
  );
  const [evaluations, setEvaluations] = useState<AIEvaluationReport[]>(() =>
    readStorage(STORAGE_KEYS.evaluations, INITIAL_EVALUATIONS),
  );
  const [mentorThreads, setMentorThreads] = useState<MentorThread[]>(() =>
    readStorage(STORAGE_KEYS.mentorThreads, INITIAL_MENTOR_THREADS),
  );
  const [safetyReports, setSafetyReports] = useState<SafetyReport[]>(() =>
    readStorage(STORAGE_KEYS.safetyReports, INITIAL_SAFETY_REPORTS),
  );
  const [complaints, setComplaints] = useState<ComplaintRecord[]>(() =>
    readStorage(STORAGE_KEYS.complaints, INITIAL_COMPLAINTS),
  );
  const [verificationRequests, setVerificationRequests] = useState<VerificationRequest[]>(() =>
    readStorage(STORAGE_KEYS.verificationRequests, INITIAL_VERIFICATION_REQUESTS),
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() =>
    readStorage(STORAGE_KEYS.auditLogs, INITIAL_AUDIT_LOGS),
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    readStorage(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS),
  );
  const [activities, setActivities] = useState<ActivityItem[]>(() =>
    readStorage(STORAGE_KEYS.activities, INITIAL_ACTIVITIES),
  );
  const [savedInnovationIds, setSavedInnovationIds] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.savedInnovations, ['inn-aqua-pulse', 'inn-tactile-slate']),
  );

  const savedOpportunityIds = useMemo(
    () => trackedOpportunities.map((t) => t.opportunityId),
    [trackedOpportunities],
  );
  const appliedOpportunityIds = useMemo(
    () =>
      trackedOpportunities
        .filter((t) => ['Submitted', 'Under Review', 'Awarded', 'Not Selected'].includes(t.status))
        .map((t) => t.opportunityId),
    [trackedOpportunities],
  );

  const logActivity = useCallback((title: string, detail: string, actor: string) => {
    const entry: ActivityItem = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      title,
      detail,
      timestamp: new Date().toISOString().slice(0, 10),
      actor,
    };
    setActivities((prev) => {
      const next = [entry, ...prev].slice(0, 30);
      writeStorage(STORAGE_KEYS.activities, next);
      return next;
    });
  }, []);

  const pushNotification = useCallback((item: Omit<NotificationItem, 'id' | 'timestamp' | 'read'>) => {
    const entry: NotificationItem = {
      ...item,
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 4)}`,
      timestamp: 'Just now',
      read: false,
    };
    setNotifications((prev) => {
      const next = [entry, ...prev].slice(0, 25);
      writeStorage(STORAGE_KEYS.notifications, next);
      return next;
    });
  }, []);

  const recordAudit = useCallback(
    (entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) => {
      const ts = new Date().toISOString().replace('T', ' ').slice(0, 16);
      const created: AuditLogEntry = {
        ...entry,
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        timestamp: ts,
      };
      setAuditLogs((prev) => {
        const next = [created, ...prev].slice(0, 100);
        writeStorage(STORAGE_KEYS.auditLogs, next);
        return next;
      });
    },
    [],
  );

  const toggleSaveInnovation = useCallback((id: string) => {
    let saved = false;
    setSavedInnovationIds((prev) => {
      const exists = prev.includes(id);
      saved = !exists;
      const next = exists ? prev.filter((item) => item !== id) : [id, ...prev];
      writeStorage(STORAGE_KEYS.savedInnovations, next);
      return next;
    });
    return saved;
  }, []);

  const upsertTrackedOpportunity = useCallback(
    (
      opportunity: Opportunity,
      patch: Partial<Pick<TrackedOpportunity, 'status' | 'reminderEnabled' | 'notes'>>,
    ) => {
      const today = new Date().toISOString().slice(0, 10);
      setTrackedOpportunities((prev) => {
        const existing = prev.find((t) => t.opportunityId === opportunity.id);
        const nextEntry: TrackedOpportunity = existing
          ? { ...existing, ...patch, updatedAt: today }
          : {
              opportunityId: opportunity.id,
              status: (patch.status ?? 'Saved') as TrackedApplicationStatus,
              reminderEnabled: patch.reminderEnabled ?? false,
              notes: patch.notes ?? '',
              updatedAt: today,
            };
        const next = existing
          ? prev.map((t) => (t.opportunityId === opportunity.id ? nextEntry : t))
          : [nextEntry, ...prev];
        writeStorage(STORAGE_KEYS.trackedOpportunities, next);
        return next;
      });

      if (patch.reminderEnabled === true) {
        pushNotification({
          title: 'Deadline reminder enabled',
          description: `${opportunity.title} · Closes ${opportunity.deadline}.`,
          linkTo: '/opportunities',
          category: 'opportunity',
        });
      }
      if (patch.status) {
        logActivity(
          'Opportunity status updated',
          `"${opportunity.title}" marked as ${patch.status}.`,
          'Opportunity Tracker',
        );
      }
    },
    [logActivity, pushNotification],
  );

  const removeTrackedOpportunity = useCallback((opportunityId: string) => {
    setTrackedOpportunities((prev) => {
      const next = prev.filter((t) => t.opportunityId !== opportunityId);
      writeStorage(STORAGE_KEYS.trackedOpportunities, next);
      return next;
    });
  }, []);

  const toggleSaveOpportunity = useCallback(
    (id: string) => {
      const opp = opportunities.find((o) => o.id === id);
      const exists = trackedOpportunities.some((t) => t.opportunityId === id);
      if (exists) {
        removeTrackedOpportunity(id);
        return false;
      }
      if (opp) {
        upsertTrackedOpportunity(opp, { status: 'Saved', reminderEnabled: false });
      }
      return true;
    },
    [opportunities, trackedOpportunities, removeTrackedOpportunity, upsertTrackedOpportunity],
  );

  const applyToOpportunity = useCallback(
    (opportunity: Opportunity, applicantName: string) => {
      upsertTrackedOpportunity(opportunity, { status: 'Submitted', reminderEnabled: true });
      logActivity(
        'Opportunity application tracked',
        `${applicantName} marked "${opportunity.title}" as Submitted.`,
        applicantName,
      );
      pushNotification({
        title: 'Opportunity marked submitted',
        description: `Reminder active for ${opportunity.title} (deadline ${opportunity.deadline}).`,
        linkTo: '/opportunities',
        category: 'opportunity',
      });
    },
    [logActivity, pushNotification, upsertTrackedOpportunity],
  );

  const addTeamProject = useCallback(
    (project: TeamProject) => {
      setTeamProjects((prev) => {
        const next = [project, ...prev];
        writeStorage(STORAGE_KEYS.teamProjects, next);
        return next;
      });
      logActivity(
        'Team Finder project posted',
        `${project.ownerName} posted "${project.title}" seeking ${project.teammatesNeeded} teammate(s).`,
        project.ownerName,
      );
      pushNotification({
        title: 'Team Finder project published',
        description: `${project.title} is now visible to students searching for teams.`,
        linkTo: '/team-finder',
        category: 'collaboration',
      });
    },
    [logActivity, pushNotification],
  );

  const applyToTeamProject = useCallback(
    (app: Omit<TeamApplication, 'id' | 'status' | 'createdAt'>) => {
      const created: TeamApplication = {
        ...app,
        id: `tapp-${Date.now()}`,
        status: 'Pending',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setTeamApplications((prev) => {
        const next = [created, ...prev];
        writeStorage(STORAGE_KEYS.teamApplications, next);
        return next;
      });
      logActivity(
        'Team application submitted',
        `${app.applicantName} applied to join "${app.projectTitle}".`,
        app.applicantName,
      );
      pushNotification({
        title: 'New team application',
        description: `${app.applicantName} applied to join ${app.projectTitle}.`,
        linkTo: '/team-finder',
        category: 'collaboration',
      });
    },
    [logActivity, pushNotification],
  );

  const updateTeamApplicationStatus = useCallback(
    (id: string, status: TeamApplicationStatus) => {
      setTeamApplications((prev) => {
        const next = prev.map((a) => (a.id === id ? { ...a, status } : a));
        writeStorage(STORAGE_KEYS.teamApplications, next);
        const found = next.find((a) => a.id === id);
        if (found) {
          pushNotification({
            title: `Team application ${status.toLowerCase()}`,
            description: `${found.applicantName} · ${found.projectTitle}`,
            linkTo: '/team-finder',
            category: 'collaboration',
          });
          logActivity(
            `Team application ${status.toLowerCase()}`,
            `${found.applicantName} marked ${status} for "${found.projectTitle}".`,
            'Project Owner',
          );
        }
        return next;
      });
    },
    [logActivity, pushNotification],
  );

  const addInnovation = useCallback(
    (innovation: Innovation) => {
      setInnovations((prev) => {
        const next = [innovation, ...prev];
        writeStorage(STORAGE_KEYS.innovations, next);
        return next;
      });
      logActivity(
        innovation.publicationStatus === 'Draft' ? 'Innovation draft saved' : 'Innovation published',
        `${innovation.authorName} saved "${innovation.title}" (${innovation.visibility} · ${innovation.timestampRef}).`,
        innovation.authorName,
      );
      pushNotification({
        title: innovation.publicationStatus === 'Draft' ? 'Draft saved' : 'Innovation published',
        description: `${innovation.title} · Ref ${innovation.timestampRef}`,
        linkTo: innovation.publicationStatus === 'Draft' ? '/dashboard/innovations' : `/innovation/${innovation.id}`,
        category: 'collaboration',
      });
    },
    [logActivity, pushNotification],
  );

  const updateInnovation = useCallback(
    (innovation: Innovation) => {
      setInnovations((prev) => {
        const next = prev.map((item) => (item.id === innovation.id ? innovation : item));
        writeStorage(STORAGE_KEYS.innovations, next);
        return next;
      });
      logActivity(
        'Innovation updated',
        `${innovation.authorName} updated "${innovation.title}" (${innovation.publicationStatus} · ${innovation.visibility}).`,
        innovation.authorName,
      );
      pushNotification({
        title: 'Innovation updated',
        description: `Saved changes to ${innovation.title}.`,
        linkTo: `/innovation/${innovation.id}`,
        category: 'collaboration',
      });
    },
    [logActivity, pushNotification],
  );

  const updateInnovationProtection = useCallback(
    (
      id: string,
      patch: {
        visibility?: Innovation['visibility'];
        selectedCollaborators?: string[];
        ownershipDeclared?: boolean;
        ownershipStatement?: string;
        changeSummary: string;
        actorName: string;
        actorRole: UserRole;
      },
    ) => {
      const today = new Date().toISOString().slice(0, 10);
      setInnovations((prev) => {
        const next = prev.map((item) => {
          if (item.id !== id) return item;
          const prevVersions = item.versionHistory ?? [
            {
              version: 'v1.0',
              summary: 'Initial recorded submission',
              visibility: item.visibility,
              updatedAt: item.createdAt,
              updatedBy: item.authorName,
            },
          ];
          const nextVisibility = patch.visibility ?? item.visibility;
          const nextVersion = {
            version: `v1.${prevVersions.length}`,
            summary: patch.changeSummary,
            visibility: nextVisibility,
            updatedAt: today,
            updatedBy: patch.actorName,
          };
          recordAudit({
            actorName: patch.actorName,
            actorRole: patch.actorRole,
            action: 'Updated idea protection settings',
            targetType: 'Idea Protection',
            targetRef: item.timestampRef,
            detail: patch.changeSummary,
          });
          return {
            ...item,
            visibility: nextVisibility,
            selectedCollaborators: patch.selectedCollaborators ?? item.selectedCollaborators ?? [],
            ownershipDeclared: patch.ownershipDeclared ?? item.ownershipDeclared ?? false,
            ownershipStatement: patch.ownershipStatement ?? item.ownershipStatement ?? '',
            updatedAt: today,
            versionHistory: [nextVersion, ...prevVersions],
          };
        });
        writeStorage(STORAGE_KEYS.innovations, next);
        return next;
      });
      logActivity('Idea protection updated', patch.changeSummary, patch.actorName);
    },
    [logActivity, recordAudit],
  );

  const deleteInnovation = useCallback((id: string) => {
    setInnovations((prev) => {
      const next = prev.filter((item) => item.id !== id);
      writeStorage(STORAGE_KEYS.innovations, next);
      return next;
    });
  }, []);

  const addRequest = useCallback(
    (req: Omit<CollaborationRequest, 'id' | 'status' | 'createdAt'>) => {
      const created: CollaborationRequest = {
        ...req,
        id: `req-${Date.now()}`,
        status: 'Pending',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setRequests((prev) => {
        const next = [created, ...prev];
        writeStorage(STORAGE_KEYS.requests, next);
        return next;
      });
      logActivity(
        `${req.type} submitted`,
        `${req.senderName} sent a ${req.type.toLowerCase()} for ${req.targetTitle}.`,
        req.senderName,
      );
      pushNotification({
        title: `${req.type} recorded`,
        description: `Your message regarding ${req.targetTitle} is awaiting response.`,
        linkTo: '/dashboard/requests',
        category:
          req.type === 'Purchase Inquiry' || req.type === 'Licensing Inquiry'
            ? 'inquiry'
            : 'collaboration',
      });
    },
    [logActivity, pushNotification],
  );

  const updateRequestStatus = useCallback((id: string, status: CollaborationRequest['status']) => {
    setRequests((prev) => {
      const next = prev.map((r) => (r.id === id ? { ...r, status } : r));
      writeStorage(STORAGE_KEYS.requests, next);
      return next;
    });
  }, []);

  const addEvaluation = useCallback(
    (report: AIEvaluationReport) => {
      setEvaluations((prev) => {
        const next = [report, ...prev];
        writeStorage(STORAGE_KEYS.evaluations, next);
        return next;
      });
      logActivity(
        'AI evaluation generated',
        `Structured evaluation saved for "${report.innovationTitle}" (${report.status}).`,
        'AI Innovation Evaluator',
      );
      pushNotification({
        title: 'AI evaluation report saved',
        description: `13-section review available for ${report.innovationTitle}.`,
        linkTo: '/ai-lab',
        category: 'evaluation',
      });
    },
    [logActivity, pushNotification],
  );

  const saveMentorThreads = useCallback((threads: MentorThread[]) => {
    setMentorThreads(threads);
    writeStorage(STORAGE_KEYS.mentorThreads, threads);
  }, []);

  const addSafetyReport = useCallback(
    (report: Omit<SafetyReport, 'id' | 'status' | 'createdAt'>) => {
      const created: SafetyReport = {
        ...report,
        id: `sr-${Math.floor(200 + Math.random() * 799)}`,
        status: 'Awaiting Review',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setSafetyReports((prev) => {
        const next = [created, ...prev];
        writeStorage(STORAGE_KEYS.safetyReports, next);
        return next;
      });
      logActivity(
        'Governance report logged',
        `${report.submittedBy} submitted a ${report.category.toLowerCase()} ticket.`,
        report.submittedBy,
      );
    },
    [logActivity],
  );

  const updateSafetyReportStatus = useCallback((id: string, status: SafetyReport['status']) => {
    setSafetyReports((prev) => {
      const next = prev.map((r) => (r.id === id ? { ...r, status } : r));
      writeStorage(STORAGE_KEYS.safetyReports, next);
      return next;
    });
  }, []);

  const submitComplaint = useCallback(
    (
      input: Omit<
        ComplaintRecord,
        'id' | 'referenceCode' | 'status' | 'investigationNotes' | 'createdAt' | 'updatedAt' | 'isSampleData'
      >,
    ): ComplaintRecord => {
      const today = new Date().toISOString().slice(0, 10);
      const year = today.slice(0, 4);
      const seq = Math.floor(1000 + Math.random() * 8999);
      const created: ComplaintRecord = {
        ...input,
        id: `cmp-${Date.now()}`,
        referenceCode: `GRV-${year}-${seq}`,
        status: 'Submitted',
        investigationNotes: [],
        createdAt: today,
        updatedAt: today,
        isSampleData: false,
      };
      setComplaints((prev) => {
        const next = [created, ...prev];
        writeStorage(STORAGE_KEYS.complaints, next);
        return next;
      });
      logActivity(
        'Grievance complaint submitted',
        `${input.submittedByName} filed ${created.referenceCode} (${input.category}).`,
        input.submittedByName,
      );
      pushNotification({
        title: `Complaint received: ${created.referenceCode}`,
        description: `${input.title} is now Submitted and queued for moderator review.`,
        linkTo: '/trust-safety',
        category: 'governance',
      });
      return created;
    },
    [logActivity, pushNotification],
  );

  const addComplaintReporterReply = useCallback(
    (id: string, replyText: string, actorName: string) => {
      const today = new Date().toISOString().slice(0, 10);
      setComplaints((prev) => {
        const next = prev.map((c) => {
          if (c.id !== id) return c;
          return {
            ...c,
            reporterReply: replyText.trim(),
            status: c.status === 'Additional Information Required' ? ('Under Review' as ComplaintStatus) : c.status,
            updatedAt: today,
          };
        });
        writeStorage(STORAGE_KEYS.complaints, next);
        return next;
      });
      logActivity('Additional information provided', `${actorName} replied to a pending complaint.`, actorName);
    },
    [logActivity],
  );

  const updateComplaintAdmin = useCallback(
    (params: {
      id: string;
      status: ComplaintStatus;
      resolutionNote?: string;
      actorName: string;
      actorRole: UserRole;
    }): boolean => {
      if (params.actorRole !== 'admin') return false;
      const today = new Date().toISOString().slice(0, 10);
      let refCode = '';
      setComplaints((prev) => {
        const next = prev.map((c) => {
          if (c.id !== params.id) return c;
          refCode = c.referenceCode;
          return {
            ...c,
            status: params.status,
            resolutionNote: params.resolutionNote !== undefined ? params.resolutionNote : c.resolutionNote,
            updatedAt: today,
          };
        });
        writeStorage(STORAGE_KEYS.complaints, next);
        return next;
      });
      if (refCode) {
        recordAudit({
          actorName: params.actorName,
          actorRole: params.actorRole,
          action: `Complaint status updated to ${params.status}`,
          targetType: 'Complaint',
          targetRef: refCode,
          detail: params.resolutionNote?.trim() || `Status changed to ${params.status}.`,
        });
        logActivity(
          `Complaint ${params.status}`,
          `${params.actorName} updated ${refCode} to ${params.status}.`,
          params.actorName,
        );
        pushNotification({
          title: `Complaint ${refCode} updated`,
          description: `Status is now "${params.status}".`,
          linkTo: '/trust-safety',
          category: 'governance',
        });
      }
      return true;
    },
    [logActivity, pushNotification, recordAudit],
  );

  const addInvestigationNote = useCallback(
    (params: { id: string; text: string; actorName: string; actorRole: UserRole }): boolean => {
      if (params.actorRole !== 'admin') return false;
      const today = new Date().toISOString().slice(0, 10);
      const ts = new Date().toISOString().replace('T', ' ').slice(0, 16);
      let refCode = '';
      setComplaints((prev) => {
        const next = prev.map((c) => {
          if (c.id !== params.id) return c;
          refCode = c.referenceCode;
          return {
            ...c,
            updatedAt: today,
            investigationNotes: [
              ...c.investigationNotes,
              {
                id: `in-${Date.now()}`,
                author: params.actorName,
                role: params.actorRole,
                text: params.text.trim(),
                timestamp: ts,
              },
            ],
          };
        });
        writeStorage(STORAGE_KEYS.complaints, next);
        return next;
      });
      if (refCode) {
        recordAudit({
          actorName: params.actorName,
          actorRole: params.actorRole,
          action: 'Added investigation note',
          targetType: 'Complaint',
          targetRef: refCode,
          detail: params.text.trim().slice(0, 160),
        });
      }
      return true;
    },
    [recordAudit],
  );

  const submitVerificationRequest = useCallback(
    (
      input: Omit<
        VerificationRequest,
        'id' | 'referenceCode' | 'status' | 'submittedAt' | 'updatedAt' | 'isSampleData'
      >,
    ): VerificationRequest => {
      const today = new Date().toISOString().slice(0, 10);
      const seq = Math.floor(2100 + Math.random() * 7899);
      const created: VerificationRequest = {
        ...input,
        id: `ver-${Date.now()}`,
        referenceCode: `VER-${today.slice(0, 4)}-${seq}`,
        status: 'Verification Requested',
        submittedAt: today,
        updatedAt: today,
        isSampleData: false,
      };
      setVerificationRequests((prev) => {
        const next = [created, ...prev];
        writeStorage(STORAGE_KEYS.verificationRequests, next);
        return next;
      });
      logActivity(
        'Verification requested (demo)',
        `${input.applicantName} submitted ${created.referenceCode} for ${input.subjectName}.`,
        input.applicantName,
      );
      pushNotification({
        title: `Verification requested: ${created.referenceCode}`,
        description: `${input.subjectName} entered the simulated demo verification queue.`,
        linkTo: '/trust-safety',
        category: 'governance',
      });
      return created;
    },
    [logActivity, pushNotification],
  );

  const updateVerificationStatus = useCallback(
    (params: {
      id: string;
      status: VerificationStatus;
      reviewerNote: string;
      actorName: string;
      actorRole: UserRole;
    }): boolean => {
      if (params.actorRole !== 'admin') return false;
      const today = new Date().toISOString().slice(0, 10);
      let refCode = '';
      let subjectName = '';
      setVerificationRequests((prev) => {
        const next = prev.map((v) => {
          if (v.id !== params.id) return v;
          refCode = v.referenceCode;
          subjectName = v.subjectName;
          return {
            ...v,
            status: params.status,
            reviewerNote: params.reviewerNote.trim() || v.reviewerNote,
            reviewedBy: params.actorName,
            updatedAt: today,
          };
        });
        writeStorage(STORAGE_KEYS.verificationRequests, next);
        return next;
      });
      if (refCode) {
        recordAudit({
          actorName: params.actorName,
          actorRole: params.actorRole,
          action: `Simulated verification set to ${params.status}`,
          targetType: 'Verification',
          targetRef: refCode,
          detail: `${subjectName}: ${params.reviewerNote.trim() || `Marked ${params.status}.`}`,
        });
        logActivity(
          `Verification ${params.status} (demo)`,
          `${params.actorName} updated ${refCode} (${subjectName}) to ${params.status}.`,
          params.actorName,
        );
        pushNotification({
          title: `Verification ${refCode}: ${params.status}`,
          description: `${subjectName} (simulated demo verification).`,
          linkTo: '/trust-safety',
          category: 'governance',
        });
      }
      return true;
    },
    [logActivity, pushNotification, recordAudit],
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
      writeStorage(STORAGE_KEYS.notifications, next);
      return next;
    });
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, read: true }));
      writeStorage(STORAGE_KEYS.notifications, next);
      return next;
    });
  }, []);

  const unreadNotificationCount = notifications.filter((n) => !n.read).length;

  return (
    <PlatformDataContext.Provider
      value={{
        innovations,
        creators,
        studentProfiles,
        networkMembers,
        teamProjects,
        teamApplications,
        opportunities,
        trackedOpportunities,
        collaborations,
        requests,
        evaluations,
        mentorThreads,
        safetyReports,
        complaints,
        verificationRequests,
        auditLogs,
        notifications,
        activities,
        savedInnovationIds,
        savedOpportunityIds,
        appliedOpportunityIds,
        unreadNotificationCount,
        toggleSaveInnovation,
        toggleSaveOpportunity,
        upsertTrackedOpportunity,
        removeTrackedOpportunity,
        applyToOpportunity,
        addTeamProject,
        applyToTeamProject,
        updateTeamApplicationStatus,
        addInnovation,
        updateInnovation,
        updateInnovationProtection,
        deleteInnovation,
        addRequest,
        updateRequestStatus,
        addEvaluation,
        saveMentorThreads,
        addSafetyReport,
        updateSafetyReportStatus,
        submitComplaint,
        addComplaintReporterReply,
        updateComplaintAdmin,
        addInvestigationNote,
        submitVerificationRequest,
        updateVerificationStatus,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </PlatformDataContext.Provider>
  );
}

export function usePlatformData() {
  const ctx = useContext(PlatformDataContext);
  if (!ctx) throw new Error('usePlatformData must be used within PlatformDataProvider');
  return ctx;
}
