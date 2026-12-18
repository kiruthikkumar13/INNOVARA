export type PortalType = 'STUDENT' | 'PARTNER';

export const PARTNER_ORG_TYPES = [
  'Companies',
  'Startups',
  'Entrepreneurs',
  'Recruiters',
  'Independent business owners',
  'Investors',
  'Innovation organizations',
] as const;

export type PartnerOrgType = (typeof PARTNER_ORG_TYPES)[number];

export const PROJECT_STAGES = [
  'Idea',
  'Research',
  'Planning',
  'Development',
  'Testing',
  'Completed',
] as const;

export type ProjectStage = (typeof PROJECT_STAGES)[number];

export const COMMUNITY_CATEGORIES = [
  'Artificial Intelligence',
  'Web Development',
  'App Development',
  'Hardware',
  'Startups',
  'Research',
  'Hackathons',
  'General Discussion',
] as const;

export type CommunityCategory = (typeof COMMUNITY_CATEGORIES)[number];

export const APPLICATION_STATUSES = [
  'Submitted',
  'Under Review',
  'Shortlisted',
  'Interview',
  'Selected',
  'Rejected',
  'Withdrawn',
] as const;

export type OpportunityApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export type StudentProfileVisibility = 'Public' | 'Partners Only' | 'Private';

export interface SafeFileMeta {
  fileName: string;
  sizeLabel: string;
  mimeType: string;
  uploadedAt: string;
}

export interface PortalStudentProfile {
  id: string;
  portal: 'STUDENT';
  email: string;
  name: string;
  headline: string;
  avatarUrl?: string;
  institution: string;
  degree: string;
  department: string;
  yearOfStudy: string;
  location: string;
  bio: string;
  skills: string[];
  languages: string[];
  technicalInterests: string[];
  certifications: string[];
  achievements: string[];
  careerInterests: string[];
  availability: 'Available for Internships' | 'Open to Full-Time' | 'Seeking Teammates' | 'Open to Freelance / Projects';
  githubUrl?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  resumeMeta?: SafeFileMeta;
  visibility: StudentProfileVisibility;
  isDemo: boolean;
  createdAt: string;
}

export interface PortalPartnerProfile {
  id: string;
  portal: 'PARTNER';
  email: string;
  contactName: string;
  organizationName: string;
  orgType: PartnerOrgType;
  industry: string;
  website?: string;
  location: string;
  description: string;
  areasOfInterest: string[];
  verificationStatus: 'Unverified' | 'Verification Requested' | 'Under Review' | 'Verified' | 'Rejected';
  isDemo: boolean;
  createdAt: string;
}

export type PortalAccount = PortalStudentProfile | PortalPartnerProfile;

export interface PortfolioProject {
  id: string;
  studentId: string;
  studentName: string;
  institution: string;
  title: string;
  description: string;
  problem: string;
  solution: string;
  technologies: string[];
  githubUrl?: string;
  liveDemoUrl?: string;
  screenshotUrl?: string;
  stage: ProjectStage;
  contributionType: 'Individual' | 'Team';
  createdAt: string;
  isDemo: boolean;
}

export interface ProjectMember {
  studentId: string;
  name: string;
  role: string;
  joinedAt: string;
}

export interface ProjectTask {
  id: string;
  title: string;
  assignee: string;
  done: boolean;
}

export interface ProjectUpdate {
  id: string;
  authorName: string;
  text: string;
  timestamp: string;
}

export interface StudentProjectWorkspace {
  id: string;
  ownerId: string;
  ownerName: string;
  institution: string;
  title: string;
  description: string;
  problem: string;
  technologies: string[];
  requiredSkills: string[];
  teammatesSummary: string;
  departmentFocus: string;
  stage: ProjectStage;
  members: ProjectMember[];
  tasks: ProjectTask[];
  updates: ProjectUpdate[];
  groupConversationId?: string;
  convertedToStartupId?: string;
  createdAt: string;
  isDemo: boolean;
}

export interface ProjectJoinRequest {
  id: string;
  projectId: string;
  projectTitle: string;
  ownerId: string;
  applicantId: string;
  applicantName: string;
  applicantSkills: string[];
  roleRequested: string;
  message: string;
  status: 'Pending' | 'Accepted' | 'Rejected';
  createdAt: string;
}

export interface CommunityComment {
  id: string;
  authorName: string;
  text: string;
  timestamp: string;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorInstitution: string;
  category: CommunityCategory;
  title: string;
  body: string;
  likes: string[];
  comments: CommunityComment[];
  reported: boolean;
  createdAt: string;
  isDemo: boolean;
}

export interface StartupAIPlan {
  valueProposition: string;
  targetCustomers: string[];
  mvpFeatures: string[];
  techStack: string[];
  validationPlan: string[];
  roadmap: string[];
  challenges: string[];
  source: 'gemini-live' | 'demo-fallback';
  notice: string;
}

export interface StartupMilestone {
  id: string;
  title: string;
  due: string;
  done: boolean;
}

export interface StartupWorkspace {
  id: string;
  projectId?: string;
  ownerId: string;
  name: string;
  problem: string;
  solution: string;
  targetAudience: string;
  businessConcept: string;
  requiredSkills: string[];
  stage: ProjectStage;
  members: ProjectMember[];
  milestones: StartupMilestone[];
  aiPlan?: StartupAIPlan;
  createdAt: string;
  isDemo: boolean;
}

export interface PortalOpportunity {
  id: string;
  partnerId: string;
  organization: string;
  kind: 'Internship' | 'Job';
  title: string;
  industry: string;
  description: string;
  responsibilities: string;
  requiredSkills: string[];
  eligibility: string;
  preferredDepartments: string[];
  duration?: string;
  isPaid: boolean;
  compensation: string;
  employmentType: 'Internship' | 'Full-time' | 'Part-time' | 'Contract' | 'Project-based';
  workMode: 'Remote' | 'Hybrid' | 'On-site';
  location: string;
  experienceLevel: 'Student / Fresher' | 'Entry Level' | '1-2 Years';
  openings: number;
  deadline: string;
  selectionProcess: string;
  createdAt: string;
  isDemo: boolean;
}

export interface OpportunityApplication {
  id: string;
  opportunityId: string;
  opportunityTitle: string;
  organization: string;
  partnerId: string;
  kind: 'Internship' | 'Job';
  studentId: string;
  studentName: string;
  studentInstitution: string;
  coverLetter: string;
  questionAnswer: string;
  resumeMeta?: SafeFileMeta;
  status: OpportunityApplicationStatus;
  partnerNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PartnerProjectBrief {
  id: string;
  partnerId: string;
  organization: string;
  title: string;
  description: string;
  technologies: string[];
  skills: string[];
  deliverables: string;
  duration: string;
  collaborationType: string;
  compensation: string;
  studentsRequired: number;
  createdAt: string;
  isDemo: boolean;
}

export interface TeamBriefInterest {
  id: string;
  briefId: string;
  briefTitle: string;
  partnerId: string;
  studentId: string;
  teamName: string;
  message: string;
  status: 'Pending' | 'Invited' | 'Declined';
  createdAt: string;
}

export type ConnectionKind =
  | 'Student Connection'
  | 'Partner Connection'
  | 'Job Invitation'
  | 'Interview Invitation'
  | 'Collaboration Invitation'
  | 'Hiring Interest';

export interface ConnectionRequest {
  id: string;
  fromId: string;
  fromName: string;
  fromPortal: PortalType;
  toId: string;
  toName: string;
  toPortal: PortalType;
  kind: ConnectionKind;
  note: string;
  opportunityTitle?: string;
  status: 'Pending' | 'Accepted' | 'Declined';
  createdAt: string;
}

export interface PortalConversation {
  id: string;
  title: string;
  type: 'direct' | 'group';
  participantIds: string[];
  participantNames: string[];
  unreadBy: string[];
  updatedAt: string;
}

export interface PortalMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderPortal: PortalType;
  text: string;
  attachmentMeta?: SafeFileMeta;
  timestamp: string;
}

export interface PortalNotification {
  id: string;
  recipientId: string; // account id OR 'ALL_STUDENTS' OR 'ALL_PARTNERS'
  title: string;
  description: string;
  linkTo: string;
  read: boolean;
  timestamp: string;
}
