import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  SEED_APPLICATIONS,
  SEED_BRIEF_INTERESTS,
  SEED_COMMUNITY_POSTS,
  SEED_CONNECTIONS,
  SEED_CONVERSATIONS,
  SEED_JOIN_REQUESTS,
  SEED_MESSAGES,
  SEED_OPPORTUNITIES,
  SEED_PARTNER_BRIEFS,
  SEED_PARTNERS,
  SEED_PORTAL_NOTIFICATIONS,
  SEED_PORTFOLIOS,
  SEED_PROJECTS,
  SEED_STARTUPS,
  SEED_STUDENTS,
} from '../data/portalSeedData';
import { readStorage, STORAGE_KEYS, writeStorage } from '../services/storage';
import {
  CommunityPost,
  ConnectionKind,
  ConnectionRequest,
  OpportunityApplication,
  OpportunityApplicationStatus,
  PartnerProjectBrief,
  PortalAccount,
  PortalConversation,
  PortalMessage,
  PortalNotification,
  PortalOpportunity,
  PortalPartnerProfile,
  PortalStudentProfile,
  PortalType,
  PortfolioProject,
  ProjectJoinRequest,
  ProjectStage,
  SafeFileMeta,
  StartupAIPlan,
  StartupWorkspace,
  StudentProjectWorkspace,
  TeamBriefInterest,
} from '../types/portal';

interface PersistedPortalState {
  currentAccountId: string | null;
  students: PortalStudentProfile[];
  partners: PortalPartnerProfile[];
  portfolios: PortfolioProject[];
  projects: StudentProjectWorkspace[];
  joinRequests: ProjectJoinRequest[];
  communityPosts: CommunityPost[];
  startups: StartupWorkspace[];
  opportunities: PortalOpportunity[];
  applications: OpportunityApplication[];
  briefs: PartnerProjectBrief[];
  briefInterests: TeamBriefInterest[];
  connections: ConnectionRequest[];
  savedStudentIdsByPartner: Record<string, string[]>;
  shortlistedStudentIdsByPartner: Record<string, string[]>;
  conversations: PortalConversation[];
  messages: PortalMessage[];
  notifications: PortalNotification[];
}

function getInitialState(): PersistedPortalState {
  const defaults: PersistedPortalState = {
    currentAccountId: null,
    students: SEED_STUDENTS,
    partners: SEED_PARTNERS,
    portfolios: SEED_PORTFOLIOS,
    projects: SEED_PROJECTS,
    joinRequests: SEED_JOIN_REQUESTS,
    communityPosts: SEED_COMMUNITY_POSTS,
    startups: SEED_STARTUPS,
    opportunities: SEED_OPPORTUNITIES,
    applications: SEED_APPLICATIONS,
    briefs: SEED_PARTNER_BRIEFS,
    briefInterests: SEED_BRIEF_INTERESTS,
    connections: SEED_CONNECTIONS,
    savedStudentIdsByPartner: { 'par-startup': ['stu-uiux', 'stu-aiml'] },
    shortlistedStudentIdsByPartner: { 'par-ai': ['stu-aiml'] },
    conversations: SEED_CONVERSATIONS,
    messages: SEED_MESSAGES,
    notifications: SEED_PORTAL_NOTIFICATIONS,
  };
  const saved = readStorage<Partial<PersistedPortalState> | null>(STORAGE_KEYS.portalState, null);
  if (!saved) return defaults;
  return { ...defaults, ...saved };
}

interface PortalContextValue {
  state: PersistedPortalState;
  currentAccount: PortalAccount | null;
  currentStudent: PortalStudentProfile | null;
  currentPartner: PortalPartnerProfile | null;
  portalNotifications: PortalNotification[];
  unreadNotifications: number;
  // Auth
  loginPortalAccount: (accountId: string) => PortalAccount | null;
  loginPortalByEmail: (portal: PortalType, email: string, password: string) => { ok: boolean; error?: string; account?: PortalAccount };
  registerStudent: (input: Omit<PortalStudentProfile, 'id' | 'portal' | 'isDemo' | 'createdAt' | 'languages' | 'technicalInterests' | 'certifications' | 'achievements' | 'availability' | 'visibility' | 'bio' | 'headline' | 'location'>) => PortalStudentProfile;
  registerPartner: (input: Omit<PortalPartnerProfile, 'id' | 'portal' | 'isDemo' | 'createdAt' | 'areasOfInterest' | 'verificationStatus' | 'location'>) => PortalPartnerProfile;
  logoutPortal: () => void;
  // Profiles
  updateStudentProfile: (patch: Partial<PortalStudentProfile>) => boolean;
  updatePartnerProfile: (patch: Partial<PortalPartnerProfile>) => boolean;
  // Portfolios
  addPortfolioProject: (input: Omit<PortfolioProject, 'id' | 'studentId' | 'studentName' | 'institution' | 'createdAt' | 'isDemo'>) => boolean;
  // Projects & Team Formation
  createStudentProject: (input: Omit<StudentProjectWorkspace, 'id' | 'ownerId' | 'ownerName' | 'institution' | 'members' | 'tasks' | 'updates' | 'createdAt' | 'isDemo'>) => StudentProjectWorkspace | null;
  updateProjectStage: (projectId: string, stage: ProjectStage) => void;
  addProjectTask: (projectId: string, title: string, assignee: string) => void;
  toggleProjectTask: (projectId: string, taskId: string) => void;
  addProjectUpdate: (projectId: string, text: string) => void;
  requestToJoinProject: (project: StudentProjectWorkspace, roleRequested: string, message: string) => boolean;
  reviewJoinRequest: (requestId: string, decision: 'Accepted' | 'Rejected') => boolean;
  // Community
  createCommunityPost: (input: Pick<CommunityPost, 'category' | 'title' | 'body'>) => boolean;
  toggleLikePost: (postId: string) => void;
  addPostComment: (postId: string, text: string) => void;
  reportPost: (postId: string) => void;
  // Startup Builder
  createStartupFromProject: (project: StudentProjectWorkspace, businessConcept: string, targetAudience: string) => StartupWorkspace | null;
  createStartupWorkspace: (input: Pick<StartupWorkspace, 'name' | 'problem' | 'solution' | 'targetAudience' | 'businessConcept' | 'requiredSkills'>) => StartupWorkspace | null;
  addStartupMilestone: (startupId: string, title: string, due: string) => void;
  toggleStartupMilestone: (startupId: string, milestoneId: string) => void;
  saveStartupAIPlan: (startupId: string, plan: StartupAIPlan) => void;
  // Opportunities & Applications
  postPortalOpportunity: (input: Omit<PortalOpportunity, 'id' | 'partnerId' | 'organization' | 'createdAt' | 'isDemo'>) => boolean;
  applyPortalOpportunity: (opp: PortalOpportunity, payload: { coverLetter: string; questionAnswer: string; resumeMeta?: SafeFileMeta }) => boolean;
  withdrawApplication: (appId: string) => void;
  updateApplicationStatusByPartner: (appId: string, status: OpportunityApplicationStatus, note?: string) => boolean;
  // Partner Project Briefs
  publishProjectBrief: (input: Omit<PartnerProjectBrief, 'id' | 'partnerId' | 'organization' | 'createdAt' | 'isDemo'>) => boolean;
  submitBriefInterest: (brief: PartnerProjectBrief, teamName: string, message: string) => boolean;
  reviewBriefInterest: (interestId: string, status: 'Invited' | 'Declined') => boolean;
  // Discovery, Shortlists & Connections
  toggleSaveCandidate: (studentId: string) => void;
  toggleShortlistCandidate: (studentId: string) => void;
  sendConnection: (payload: { toId: string; toName: string; toPortal: PortalType; kind: ConnectionKind; note: string; opportunityTitle?: string }) => boolean;
  respondConnection: (connectionId: string, decision: 'Accepted' | 'Declined') => boolean;
  // Messaging
  startOrGetDirectConversation: (otherId: string, otherName: string) => PortalConversation | null;
  sendMessage: (conversationId: string, text: string, attachmentMeta?: SafeFileMeta) => boolean;
  markConversationRead: (conversationId: string) => void;
  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  resetPortalData: () => void;
}

const PortalContext = createContext<PortalContextValue | undefined>(undefined);

export const DEMO_CREDENTIALS = {
  STUDENT: {
    accountId: 'stu-aiml',
    email: 'student@innovara.demo',
    password: 'Student@123',
    label: 'Login as Demo Student',
    displayName: 'Ananya Deshmukh (Demo Student)',
  },
  PARTNER: {
    accountId: 'par-ai',
    email: 'partner@innovara.demo',
    password: 'Partner@123',
    label: 'Login as Demo Business and Partners',
    displayName: 'Veritas Applied AI Labs (Demo Partner)',
  },
} as const;

function nowDate() {
  return new Date().toISOString().slice(0, 10);
}
function nowTimestamp() {
  return new Date().toISOString().replace('T', ' ').slice(0, 16);
}

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedPortalState>(getInitialState);

  const commit = useCallback((updater: (prev: PersistedPortalState) => PersistedPortalState) => {
    setState((prev) => {
      const next = updater(prev);
      writeStorage(STORAGE_KEYS.portalState, next);
      return next;
    });
  }, []);

  const currentAccount = useMemo<PortalAccount | null>(() => {
    if (!state.currentAccountId) return null;
    return (
      state.students.find((s) => s.id === state.currentAccountId) ??
      state.partners.find((p) => p.id === state.currentAccountId) ??
      null
    );
  }, [state.currentAccountId, state.students, state.partners]);

  const currentStudent = currentAccount?.portal === 'STUDENT' ? currentAccount : null;
  const currentPartner = currentAccount?.portal === 'PARTNER' ? currentAccount : null;

  const portalNotifications = useMemo(() => {
    if (!currentAccount) return [];
    const groupKey = currentAccount.portal === 'STUDENT' ? 'ALL_STUDENTS' : 'ALL_PARTNERS';
    return state.notifications.filter(
      (n) => n.recipientId === currentAccount.id || n.recipientId === groupKey,
    );
  }, [currentAccount, state.notifications]);

  const unreadNotifications = portalNotifications.filter((n) => !n.read).length;

  const pushNotif = (prev: PersistedPortalState, recipientId: string, title: string, description: string, linkTo: string): PortalNotification[] => [
    {
      id: `pn-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      recipientId,
      title,
      description,
      linkTo,
      read: false,
      timestamp: nowDate(),
    },
    ...prev.notifications,
  ].slice(0, 60);

  const loginPortalAccount = useCallback((accountId: string): PortalAccount | null => {
    const found =
      state.students.find((s) => s.id === accountId) ??
      state.partners.find((p) => p.id === accountId) ??
      null;
    if (!found) return null;
    commit((prev) => ({ ...prev, currentAccountId: found.id }));
    return found;
  }, [commit, state.partners, state.students]);

  const loginPortalByEmail = useCallback(
    (portal: PortalType, email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      if (!normalized.includes('@')) return { ok: false, error: 'Enter a valid email address.' };
      if (password.trim().length < 4) return { ok: false, error: 'Enter at least 4 characters for the demo password.' };

      const demoCred = DEMO_CREDENTIALS[portal];
      if (normalized === demoCred.email) {
        if (password.trim() !== demoCred.password) {
          return {
            ok: false,
            error: `Demo password mismatch. Use "${demoCred.password}" for ${demoCred.email}.`,
          };
        }
        const list = portal === 'STUDENT' ? state.students : state.partners;
        const demoAccount = list.find((a) => a.id === demoCred.accountId) ?? list[0];
        if (!demoAccount) return { ok: false, error: 'Demo account not found. Try resetting demo data.' };
        commit((prev) => ({ ...prev, currentAccountId: demoAccount.id }));
        return { ok: true, account: demoAccount };
      }

      const list = portal === 'STUDENT' ? state.students : state.partners;
      const found = list.find((a) => a.email.toLowerCase() === normalized);
      if (!found) {
        return {
          ok: false,
          error: `No ${portal === 'STUDENT' ? 'student' : 'business/partner'} account matches that email. Use ${demoCred.email} (password: ${demoCred.password}) or create an account below.`,
        };
      }
      commit((prev) => ({ ...prev, currentAccountId: found.id }));
      return { ok: true, account: found };
    },
    [commit, state.partners, state.students],
  );

  const registerStudent: PortalContextValue['registerStudent'] = useCallback((input) => {
    const created: PortalStudentProfile = {
      ...input,
      id: `stu-${Date.now()}`,
      portal: 'STUDENT',
      email: input.email.trim().toLowerCase(),
      headline: `${input.degree} · ${input.department}`,
      location: 'Remote / Global',
      bio: `Student in ${input.department} at ${input.institution}.`,
      languages: input.skills.slice(0, 2),
      technicalInterests: input.careerInterests,
      certifications: [],
      achievements: [],
      availability: 'Available for Internships',
      visibility: 'Public',
      isDemo: true,
      createdAt: nowDate(),
    };
    commit((prev) => ({
      ...prev,
      students: [created, ...prev.students],
      currentAccountId: created.id,
    }));
    return created;
  }, [commit]);

  const registerPartner: PortalContextValue['registerPartner'] = useCallback((input) => {
    const created: PortalPartnerProfile = {
      ...input,
      id: `par-${Date.now()}`,
      portal: 'PARTNER',
      email: input.email.trim().toLowerCase(),
      location: 'Hybrid / Remote',
      areasOfInterest: [input.industry || 'Software'],
      verificationStatus: 'Unverified',
      isDemo: true,
      createdAt: nowDate(),
    };
    commit((prev) => ({
      ...prev,
      partners: [created, ...prev.partners],
      currentAccountId: created.id,
    }));
    return created;
  }, [commit]);

  const logoutPortal = useCallback(() => {
    commit((prev) => ({ ...prev, currentAccountId: null }));
  }, [commit]);

  const updateStudentProfile = useCallback((patch: Partial<PortalStudentProfile>) => {
    if (!currentStudent) return false;
    commit((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === currentStudent.id ? { ...s, ...patch, id: s.id, portal: 'STUDENT' } : s,
      ),
    }));
    return true;
  }, [commit, currentStudent]);

  const updatePartnerProfile = useCallback((patch: Partial<PortalPartnerProfile>) => {
    if (!currentPartner) return false;
    commit((prev) => ({
      ...prev,
      partners: prev.partners.map((p) =>
        p.id === currentPartner.id ? { ...p, ...patch, id: p.id, portal: 'PARTNER', verificationStatus: p.verificationStatus } : p,
      ),
    }));
    return true;
  }, [commit, currentPartner]);

  const addPortfolioProject: PortalContextValue['addPortfolioProject'] = useCallback((input) => {
    if (!currentStudent) return false;
    const item: PortfolioProject = {
      ...input,
      id: `pf-${Date.now()}`,
      studentId: currentStudent.id,
      studentName: currentStudent.name,
      institution: currentStudent.institution,
      createdAt: nowDate(),
      isDemo: false,
    };
    commit((prev) => ({ ...prev, portfolios: [item, ...prev.portfolios] }));
    return true;
  }, [commit, currentStudent]);

  const createStudentProject: PortalContextValue['createStudentProject'] = useCallback((input) => {
    if (!currentStudent) return null;
    const convId = `conv-proj-${Date.now()}`;
    const created: StudentProjectWorkspace = {
      ...input,
      id: `proj-${Date.now()}`,
      ownerId: currentStudent.id,
      ownerName: currentStudent.name,
      institution: currentStudent.institution,
      members: [{ studentId: currentStudent.id, name: currentStudent.name, role: 'Project Owner', joinedAt: nowDate() }],
      tasks: [{ id: `t-${Date.now()}`, title: 'Scope core MVP requirements with teammates', assignee: currentStudent.name, done: false }],
      updates: [{ id: `u-${Date.now()}`, authorName: currentStudent.name, text: 'Project workspace published and open for teammates.', timestamp: nowDate() }],
      groupConversationId: convId,
      createdAt: nowDate(),
      isDemo: false,
    };
    const conv: PortalConversation = {
      id: convId,
      title: `Project Group · ${input.title}`,
      type: 'group',
      participantIds: [currentStudent.id],
      participantNames: [currentStudent.name],
      unreadBy: [],
      updatedAt: nowTimestamp(),
    };
    commit((prev) => ({
      ...prev,
      projects: [created, ...prev.projects],
      conversations: [conv, ...prev.conversations],
    }));
    return created;
  }, [commit, currentStudent]);

  const updateProjectStage = useCallback((projectId: string, stage: ProjectStage) => {
    if (!currentStudent) return;
    commit((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === projectId ? { ...p, stage } : p)),
    }));
  }, [commit, currentStudent]);

  const addProjectTask = useCallback((projectId: string, title: string, assignee: string) => {
    if (!currentStudent || !title.trim()) return;
    commit((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? { ...p, tasks: [...p.tasks, { id: `t-${Date.now()}`, title: title.trim(), assignee: assignee || currentStudent.name, done: false }] }
          : p,
      ),
    }));
  }, [commit, currentStudent]);

  const toggleProjectTask = useCallback((projectId: string, taskId: string) => {
    commit((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? { ...p, tasks: p.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)) }
          : p,
      ),
    }));
  }, [commit]);

  const addProjectUpdate = useCallback((projectId: string, text: string) => {
    if (!currentStudent || !text.trim()) return;
    commit((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              updates: [
                { id: `u-${Date.now()}`, authorName: currentStudent.name, text: text.trim(), timestamp: nowDate() },
                ...p.updates,
              ],
            }
          : p,
      ),
    }));
  }, [commit, currentStudent]);

  const requestToJoinProject = useCallback((project: StudentProjectWorkspace, roleRequested: string, message: string) => {
    if (!currentStudent) return false;
    const req: ProjectJoinRequest = {
      id: `jr-${Date.now()}`,
      projectId: project.id,
      projectTitle: project.title,
      ownerId: project.ownerId,
      applicantId: currentStudent.id,
      applicantName: currentStudent.name,
      applicantSkills: currentStudent.skills.slice(0, 4),
      roleRequested: roleRequested.trim() || 'Collaborator',
      message: message.trim(),
      status: 'Pending',
      createdAt: nowDate(),
    };
    commit((prev) => ({
      ...prev,
      joinRequests: [req, ...prev.joinRequests],
      notifications: pushNotif(prev, project.ownerId, 'Team join request', `${currentStudent.name} requested to join "${project.title}".`, '/student/teammates'),
    }));
    return true;
  }, [commit, currentStudent]);

  const reviewJoinRequest = useCallback((requestId: string, decision: 'Accepted' | 'Rejected') => {
    if (!currentStudent) return false;
    commit((prev) => {
      const target = prev.joinRequests.find((r) => r.id === requestId);
      if (!target || target.ownerId !== currentStudent.id) return prev;
      const nextRequests = prev.joinRequests.map((r) => (r.id === requestId ? { ...r, status: decision } : r));
      let nextProjects = prev.projects;
      let nextConvs = prev.conversations;
      let nextMsgs = prev.messages;
      if (decision === 'Accepted') {
        const proj = prev.projects.find((p) => p.id === target.projectId);
        const convId = proj?.groupConversationId ?? `conv-proj-${target.projectId}`;
        nextProjects = prev.projects.map((p) => {
          if (p.id !== target.projectId) return p;
          const already = p.members.some((m) => m.studentId === target.applicantId);
          return {
            ...p,
            groupConversationId: convId,
            members: already
              ? p.members
              : [...p.members, { studentId: target.applicantId, name: target.applicantName, role: target.roleRequested, joinedAt: nowDate() }],
            updates: [
              { id: `u-${Date.now()}`, authorName: currentStudent.name, text: `${target.applicantName} joined the team as ${target.roleRequested}.`, timestamp: nowDate() },
              ...p.updates,
            ],
          };
        });
        const convExists = prev.conversations.some((c) => c.id === convId);
        if (convExists) {
          nextConvs = prev.conversations.map((c) =>
            c.id === convId && !c.participantIds.includes(target.applicantId)
              ? {
                  ...c,
                  participantIds: [...c.participantIds, target.applicantId],
                  participantNames: [...c.participantNames, target.applicantName],
                  unreadBy: [...new Set([...c.unreadBy, target.applicantId])],
                  updatedAt: nowTimestamp(),
                }
              : c,
          );
        } else {
          nextConvs = [
            {
              id: convId,
              title: `Project Group · ${target.projectTitle}`,
              type: 'group',
              participantIds: [currentStudent.id, target.applicantId],
              participantNames: [currentStudent.name, target.applicantName],
              unreadBy: [target.applicantId],
              updatedAt: nowTimestamp(),
            },
            ...prev.conversations,
          ];
        }
        nextMsgs = [
          ...prev.messages,
          {
            id: `msg-${Date.now()}`,
            conversationId: convId,
            senderId: currentStudent.id,
            senderName: currentStudent.name,
            senderPortal: 'STUDENT',
            text: `Welcome to the team, ${target.applicantName}! Glad to have you as ${target.roleRequested}.`,
            timestamp: nowTimestamp(),
          },
        ];
      }
      return {
        ...prev,
        joinRequests: nextRequests,
        projects: nextProjects,
        conversations: nextConvs,
        messages: nextMsgs,
        notifications: pushNotif(
          prev,
          target.applicantId,
          `Team request ${decision.toLowerCase()}`,
          `${currentStudent.name} marked your request for "${target.projectTitle}" as ${decision}.`,
          decision === 'Accepted' ? '/student/projects' : '/student/teammates',
        ),
      };
    });
    return true;
  }, [commit, currentStudent]);

  const createCommunityPost: PortalContextValue['createCommunityPost'] = useCallback((input) => {
    if (!currentStudent) return false;
    const post: CommunityPost = {
      id: `post-${Date.now()}`,
      authorId: currentStudent.id,
      authorName: currentStudent.name,
      authorInstitution: currentStudent.institution,
      category: input.category,
      title: input.title.trim(),
      body: input.body.trim(),
      likes: [],
      comments: [],
      reported: false,
      createdAt: nowDate(),
      isDemo: false,
    };
    commit((prev) => ({ ...prev, communityPosts: [post, ...prev.communityPosts] }));
    return true;
  }, [commit, currentStudent]);

  const toggleLikePost = useCallback((postId: string) => {
    if (!currentAccount) return;
    commit((prev) => ({
      ...prev,
      communityPosts: prev.communityPosts.map((p) => {
        if (p.id !== postId) return p;
        const has = p.likes.includes(currentAccount.id);
        return { ...p, likes: has ? p.likes.filter((id) => id !== currentAccount.id) : [...p.likes, currentAccount.id] };
      }),
    }));
  }, [commit, currentAccount]);

  const addPostComment = useCallback((postId: string, text: string) => {
    if (!currentAccount || !text.trim()) return;
    const name = currentAccount.portal === 'STUDENT' ? currentAccount.name : currentAccount.organizationName;
    commit((prev) => ({
      ...prev,
      communityPosts: prev.communityPosts.map((p) =>
        p.id === postId
          ? { ...p, comments: [...p.comments, { id: `cm-${Date.now()}`, authorName: name, text: text.trim(), timestamp: nowDate() }] }
          : p,
      ),
    }));
  }, [commit, currentAccount]);

  const reportPost = useCallback((postId: string) => {
    commit((prev) => ({
      ...prev,
      communityPosts: prev.communityPosts.map((p) => (p.id === postId ? { ...p, reported: true } : p)),
    }));
  }, [commit]);

  const createStartupFromProject = useCallback((project: StudentProjectWorkspace, businessConcept: string, targetAudience: string) => {
    if (!currentStudent) return null;
    const created: StartupWorkspace = {
      id: `st-${Date.now()}`,
      projectId: project.id,
      ownerId: currentStudent.id,
      name: `${project.title} Venture`,
      problem: project.problem,
      solution: project.description,
      targetAudience: targetAudience.trim() || 'Early adopter communities and pilot partners',
      businessConcept: businessConcept.trim() || 'Freemium prototype validated through supervised pilots.',
      requiredSkills: project.requiredSkills,
      stage: project.stage,
      members: project.members,
      milestones: [
        { id: `ms-${Date.now()}-1`, title: 'Validate problem with 8 target user interviews', due: '2027-02-01', done: false },
        { id: `ms-${Date.now()}-2`, title: 'Ship testable MVP with core workflow', due: '2027-03-01', done: false },
      ],
      createdAt: nowDate(),
      isDemo: false,
    };
    commit((prev) => ({
      ...prev,
      startups: [created, ...prev.startups],
      projects: prev.projects.map((p) => (p.id === project.id ? { ...p, convertedToStartupId: created.id } : p)),
    }));
    return created;
  }, [commit, currentStudent]);

  const createStartupWorkspace: PortalContextValue['createStartupWorkspace'] = useCallback((input) => {
    if (!currentStudent) return null;
    const created: StartupWorkspace = {
      ...input,
      id: `st-${Date.now()}`,
      ownerId: currentStudent.id,
      stage: 'Idea',
      members: [{ studentId: currentStudent.id, name: currentStudent.name, role: 'Founder / Lead', joinedAt: nowDate() }],
      milestones: [{ id: `ms-${Date.now()}`, title: 'Define initial user discovery interviews', due: '2027-02-15', done: false }],
      createdAt: nowDate(),
      isDemo: false,
    };
    commit((prev) => ({ ...prev, startups: [created, ...prev.startups] }));
    return created;
  }, [commit, currentStudent]);

  const addStartupMilestone = useCallback((startupId: string, title: string, due: string) => {
    if (!title.trim()) return;
    commit((prev) => ({
      ...prev,
      startups: prev.startups.map((s) =>
        s.id === startupId
          ? { ...s, milestones: [...s.milestones, { id: `ms-${Date.now()}`, title: title.trim(), due: due || '2027-03-15', done: false }] }
          : s,
      ),
    }));
  }, [commit]);

  const toggleStartupMilestone = useCallback((startupId: string, milestoneId: string) => {
    commit((prev) => ({
      ...prev,
      startups: prev.startups.map((s) =>
        s.id === startupId
          ? { ...s, milestones: s.milestones.map((m) => (m.id === milestoneId ? { ...m, done: !m.done } : m)) }
          : s,
      ),
    }));
  }, [commit]);

  const saveStartupAIPlan = useCallback((startupId: string, plan: StartupAIPlan) => {
    commit((prev) => ({
      ...prev,
      startups: prev.startups.map((s) => (s.id === startupId ? { ...s, aiPlan: plan } : s)),
    }));
  }, [commit]);

  const postPortalOpportunity: PortalContextValue['postPortalOpportunity'] = useCallback((input) => {
    if (!currentPartner) return false;
    const created: PortalOpportunity = {
      ...input,
      id: `opp-${Date.now()}`,
      partnerId: currentPartner.id,
      organization: currentPartner.organizationName,
      createdAt: nowDate(),
      isDemo: false,
    };
    commit((prev) => ({
      ...prev,
      opportunities: [created, ...prev.opportunities],
      notifications: pushNotif(
        prev,
        'ALL_STUDENTS',
        `New ${created.kind}: ${created.title}`,
        `${created.organization} · ${created.workMode} · Due ${created.deadline}`,
        created.kind === 'Internship' ? '/student/internships' : '/student/jobs',
      ),
    }));
    return true;
  }, [commit, currentPartner]);

  const applyPortalOpportunity: PortalContextValue['applyPortalOpportunity'] = useCallback((opp, payload) => {
    if (!currentStudent) return false;
    const app: OpportunityApplication = {
      id: `app-${Date.now()}`,
      opportunityId: opp.id,
      opportunityTitle: opp.title,
      organization: opp.organization,
      partnerId: opp.partnerId,
      kind: opp.kind,
      studentId: currentStudent.id,
      studentName: currentStudent.name,
      studentInstitution: currentStudent.institution,
      coverLetter: payload.coverLetter.trim(),
      questionAnswer: payload.questionAnswer.trim(),
      resumeMeta: payload.resumeMeta ?? currentStudent.resumeMeta,
      status: 'Submitted',
      createdAt: nowDate(),
      updatedAt: nowDate(),
    };
    commit((prev) => ({
      ...prev,
      applications: [app, ...prev.applications],
      notifications: pushNotif(
        prev,
        opp.partnerId,
        `New application: ${opp.title}`,
        `${currentStudent.name} (${currentStudent.institution}) applied.`,
        '/partner/applications',
      ),
    }));
    return true;
  }, [commit, currentStudent]);

  const withdrawApplication = useCallback((appId: string) => {
    if (!currentStudent) return;
    commit((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === appId && a.studentId === currentStudent.id ? { ...a, status: 'Withdrawn', updatedAt: nowDate() } : a,
      ),
    }));
  }, [commit, currentStudent]);

  const updateApplicationStatusByPartner = useCallback((appId: string, status: OpportunityApplicationStatus, note?: string) => {
    if (!currentPartner) return false;
    commit((prev) => {
      const target = prev.applications.find((a) => a.id === appId);
      if (!target) return prev;
      return {
        ...prev,
        applications: prev.applications.map((a) =>
          a.id === appId ? { ...a, status, partnerNote: note ?? a.partnerNote, updatedAt: nowDate() } : a,
        ),
        notifications: pushNotif(
          prev,
          target.studentId,
          `Application ${status}: ${target.opportunityTitle}`,
          `${target.organization} updated your status to ${status}.`,
          '/student/applications',
        ),
      };
    });
    return true;
  }, [commit, currentPartner]);

  const publishProjectBrief: PortalContextValue['publishProjectBrief'] = useCallback((input) => {
    if (!currentPartner) return false;
    const brief: PartnerProjectBrief = {
      ...input,
      id: `brief-${Date.now()}`,
      partnerId: currentPartner.id,
      organization: currentPartner.organizationName,
      createdAt: nowDate(),
      isDemo: false,
    };
    commit((prev) => ({
      ...prev,
      briefs: [brief, ...prev.briefs],
      notifications: pushNotif(
        prev,
        'ALL_STUDENTS',
        `New partner project brief: ${brief.title}`,
        `${brief.organization} is seeking ${brief.studentsRequired} student(s).`,
        '/student/connections',
      ),
    }));
    return true;
  }, [commit, currentPartner]);

  const submitBriefInterest = useCallback((brief: PartnerProjectBrief, teamName: string, message: string) => {
    if (!currentStudent) return false;
    const item: TeamBriefInterest = {
      id: `bi-${Date.now()}`,
      briefId: brief.id,
      briefTitle: brief.title,
      partnerId: brief.partnerId,
      studentId: currentStudent.id,
      teamName: teamName.trim() || `${currentStudent.name}'s Team`,
      message: message.trim(),
      status: 'Pending',
      createdAt: nowDate(),
    };
    commit((prev) => ({
      ...prev,
      briefInterests: [item, ...prev.briefInterests],
      notifications: pushNotif(
        prev,
        brief.partnerId,
        `Team interest: ${brief.title}`,
        `${item.teamName} expressed interest in collaborating.`,
        '/partner/teams',
      ),
    }));
    return true;
  }, [commit, currentStudent]);

  const reviewBriefInterest = useCallback((interestId: string, status: 'Invited' | 'Declined') => {
    if (!currentPartner) return false;
    commit((prev) => {
      const target = prev.briefInterests.find((i) => i.id === interestId);
      if (!target) return prev;
      return {
        ...prev,
        briefInterests: prev.briefInterests.map((i) => (i.id === interestId ? { ...i, status } : i)),
        notifications: pushNotif(
          prev,
          target.studentId,
          `Project brief update: ${status}`,
          `${currentPartner.organizationName} marked "${target.briefTitle}" interest as ${status}.`,
          '/student/connections',
        ),
      };
    });
    return true;
  }, [commit, currentPartner]);

  const toggleSaveCandidate = useCallback((studentId: string) => {
    if (!currentPartner) return;
    commit((prev) => {
      const curr = prev.savedStudentIdsByPartner[currentPartner.id] ?? [];
      const next = curr.includes(studentId) ? curr.filter((id) => id !== studentId) : [studentId, ...curr];
      return { ...prev, savedStudentIdsByPartner: { ...prev.savedStudentIdsByPartner, [currentPartner.id]: next } };
    });
  }, [commit, currentPartner]);

  const toggleShortlistCandidate = useCallback((studentId: string) => {
    if (!currentPartner) return;
    commit((prev) => {
      const curr = prev.shortlistedStudentIdsByPartner[currentPartner.id] ?? [];
      const next = curr.includes(studentId) ? curr.filter((id) => id !== studentId) : [studentId, ...curr];
      return { ...prev, shortlistedStudentIdsByPartner: { ...prev.shortlistedStudentIdsByPartner, [currentPartner.id]: next } };
    });
  }, [commit, currentPartner]);

  const sendConnection: PortalContextValue['sendConnection'] = useCallback((payload) => {
    if (!currentAccount) return false;
    const fromName = currentAccount.portal === 'STUDENT' ? currentAccount.name : currentAccount.organizationName;
    const req: ConnectionRequest = {
      id: `conn-${Date.now()}`,
      fromId: currentAccount.id,
      fromName,
      fromPortal: currentAccount.portal,
      toId: payload.toId,
      toName: payload.toName,
      toPortal: payload.toPortal,
      kind: payload.kind,
      note: payload.note.trim(),
      opportunityTitle: payload.opportunityTitle,
      status: 'Pending',
      createdAt: nowDate(),
    };
    commit((prev) => ({
      ...prev,
      connections: [req, ...prev.connections],
      notifications: pushNotif(
        prev,
        payload.toId,
        `${payload.kind} from ${fromName}`,
        payload.note.trim().slice(0, 90),
        payload.toPortal === 'STUDENT' ? '/student/connections' : '/partner/requests',
      ),
    }));
    return true;
  }, [commit, currentAccount]);

  const respondConnection = useCallback((connectionId: string, decision: 'Accepted' | 'Declined') => {
    if (!currentAccount) return false;
    commit((prev) => {
      const target = prev.connections.find((c) => c.id === connectionId);
      if (!target) return prev;
      return {
        ...prev,
        connections: prev.connections.map((c) => (c.id === connectionId ? { ...c, status: decision } : c)),
        notifications: pushNotif(
          prev,
          target.fromId,
          `${target.kind} ${decision.toLowerCase()}`,
          `${target.toName} ${decision.toLowerCase()} your request.`,
          target.fromPortal === 'STUDENT' ? '/student/connections' : '/partner/requests',
        ),
      };
    });
    return true;
  }, [commit, currentAccount]);

  const startOrGetDirectConversation = useCallback((otherId: string, otherName: string) => {
    if (!currentAccount) return null;
    const myName = currentAccount.portal === 'STUDENT' ? currentAccount.name : currentAccount.organizationName;
    const existing = state.conversations.find(
      (c) => c.type === 'direct' && c.participantIds.includes(currentAccount.id) && c.participantIds.includes(otherId),
    );
    if (existing) return existing;
    const created: PortalConversation = {
      id: `conv-${Date.now()}`,
      title: `${myName} ↔ ${otherName}`,
      type: 'direct',
      participantIds: [currentAccount.id, otherId],
      participantNames: [myName, otherName],
      unreadBy: [],
      updatedAt: nowTimestamp(),
    };
    commit((prev) => ({ ...prev, conversations: [created, ...prev.conversations] }));
    return created;
  }, [commit, currentAccount, state.conversations]);

  const sendMessage = useCallback((conversationId: string, text: string, attachmentMeta?: SafeFileMeta) => {
    if (!currentAccount || (!text.trim() && !attachmentMeta)) return false;
    const senderName = currentAccount.portal === 'STUDENT' ? currentAccount.name : currentAccount.organizationName;
    const msg: PortalMessage = {
      id: `msg-${Date.now()}`,
      conversationId,
      senderId: currentAccount.id,
      senderName,
      senderPortal: currentAccount.portal,
      text: text.trim(),
      attachmentMeta,
      timestamp: nowTimestamp(),
    };
    commit((prev) => {
      const conv = prev.conversations.find((c) => c.id === conversationId);
      const recipients = (conv?.participantIds ?? []).filter((id) => id !== currentAccount.id);
      let nextNotifs = prev.notifications;
      recipients.forEach((rid) => {
        const isPartner = prev.partners.some((p) => p.id === rid);
        nextNotifs = pushNotif(
          { ...prev, notifications: nextNotifs },
          rid,
          `New message from ${senderName}`,
          text.trim().slice(0, 80) || attachmentMeta?.fileName || 'Sent an attachment',
          isPartner ? '/partner/messages' : '/student/messages',
        );
      });
      return {
        ...prev,
        messages: [...prev.messages, msg],
        conversations: prev.conversations.map((c) =>
          c.id === conversationId
            ? { ...c, unreadBy: recipients, updatedAt: nowTimestamp() }
            : c,
        ),
        notifications: nextNotifs,
      };
    });
    return true;
  }, [commit, currentAccount]);

  const markConversationRead = useCallback((conversationId: string) => {
    if (!currentAccount) return;
    commit((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === conversationId
          ? { ...c, unreadBy: c.unreadBy.filter((id) => id !== currentAccount.id) }
          : c,
      ),
    }));
  }, [commit, currentAccount]);

  const markNotificationRead = useCallback((id: string) => {
    commit((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, [commit]);

  const markAllNotificationsRead = useCallback(() => {
    if (!currentAccount) return;
    const groupKey = currentAccount.portal === 'STUDENT' ? 'ALL_STUDENTS' : 'ALL_PARTNERS';
    commit((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.recipientId === currentAccount.id || n.recipientId === groupKey ? { ...n, read: true } : n,
      ),
    }));
  }, [commit, currentAccount]);

  const resetPortalData = useCallback(() => {
    commit(() => ({
      currentAccountId: null,
      students: SEED_STUDENTS,
      partners: SEED_PARTNERS,
      portfolios: SEED_PORTFOLIOS,
      projects: SEED_PROJECTS,
      joinRequests: SEED_JOIN_REQUESTS,
      communityPosts: SEED_COMMUNITY_POSTS,
      startups: SEED_STARTUPS,
      opportunities: SEED_OPPORTUNITIES,
      applications: SEED_APPLICATIONS,
      briefs: SEED_PARTNER_BRIEFS,
      briefInterests: SEED_BRIEF_INTERESTS,
      connections: SEED_CONNECTIONS,
      savedStudentIdsByPartner: { 'par-startup': ['stu-uiux', 'stu-aiml'] },
      shortlistedStudentIdsByPartner: { 'par-ai': ['stu-aiml'] },
      conversations: SEED_CONVERSATIONS,
      messages: SEED_MESSAGES,
      notifications: SEED_PORTAL_NOTIFICATIONS,
    }));
  }, [commit]);

  return (
    <PortalContext.Provider
      value={{
        state,
        currentAccount,
        currentStudent,
        currentPartner,
        portalNotifications,
        unreadNotifications,
        loginPortalAccount,
        loginPortalByEmail,
        registerStudent,
        registerPartner,
        logoutPortal,
        updateStudentProfile,
        updatePartnerProfile,
        addPortfolioProject,
        createStudentProject,
        updateProjectStage,
        addProjectTask,
        toggleProjectTask,
        addProjectUpdate,
        requestToJoinProject,
        reviewJoinRequest,
        createCommunityPost,
        toggleLikePost,
        addPostComment,
        reportPost,
        createStartupFromProject,
        createStartupWorkspace,
        addStartupMilestone,
        toggleStartupMilestone,
        saveStartupAIPlan,
        postPortalOpportunity,
        applyPortalOpportunity,
        withdrawApplication,
        updateApplicationStatusByPartner,
        publishProjectBrief,
        submitBriefInterest,
        reviewBriefInterest,
        toggleSaveCandidate,
        toggleShortlistCandidate,
        sendConnection,
        respondConnection,
        startOrGetDirectConversation,
        sendMessage,
        markConversationRead,
        markNotificationRead,
        markAllNotificationsRead,
        resetPortalData,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used within PortalProvider');
  return ctx;
}
