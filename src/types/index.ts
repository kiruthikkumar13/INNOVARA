export type UserRole =
  | 'student'
  | 'creator'
  | 'buyer'
  | 'company'
  | 'investor'
  | 'developer'
  | 'mentor'
  | 'admin';

export type DashboardGroup = 'creator' | 'buyer' | 'investor' | 'admin';

export interface RoleDefinition {
  id: UserRole;
  label: string;
  shortLabel: string;
  description: string;
  dashboardGroup: DashboardGroup;
  capabilities: string[];
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organization: string;
  location: string;
  bio: string;
  skills: string[];
  focusAreas: string[];
  profileCompletion: number;
  isDemo: boolean;
  onboardingCompleted: boolean;
  createdAt: string;
}

export type InnovationStage = 'Concept' | 'Prototype' | 'Pilot Testing' | 'Ready to Scale';

export type InnovationCategory =
  | 'AI and Machine Learning'
  | 'Software and Applications'
  | 'Hardware Inventions'
  | 'Research'
  | 'Physical Products'
  | 'Social Innovation'
  | 'Creative Designs'
  | 'Business Concepts'
  | 'Student Projects';

export const MARKETPLACE_CATEGORIES: InnovationCategory[] = [
  'AI and Machine Learning',
  'Software and Applications',
  'Hardware Inventions',
  'Research',
  'Physical Products',
  'Social Innovation',
  'Creative Designs',
  'Business Concepts',
  'Student Projects',
];

export type InnovationVisibility = 'Public' | 'Private' | 'Selected collaborators';
export type InnovationPublicationStatus = 'Published' | 'Draft';

export interface Innovation {
  id: string;
  title: string;
  summary: string;
  description: string;
  problem: string;
  solution: string;
  category: InnovationCategory;
  technologies: string[];
  targetUsers: string;
  stage: InnovationStage;
  sdgTags: string[];
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  institution: string;
  location: string;
  createdAt: string;
  updatedAt: string;
  fundingTarget: string;
  requiredResources: string;
  collaborationRequirements: string;
  seeking: string[];
  imageUrl?: string;
  isStudentLed: boolean;
  isFeatured: boolean;
  visibility: InnovationVisibility;
  publicationStatus: InnovationPublicationStatus;
  timestampRef: string;
  verificationState: 'Verified Sample' | 'Community Reviewed' | 'Pending Review';
  isSampleData: boolean;
  ownershipDeclared?: boolean;
  ownershipStatement?: string;
  selectedCollaborators?: string[];
  versionHistory?: InnovationVersion[];
}

export interface InnovationVersion {
  version: string;
  summary: string;
  visibility: InnovationVisibility;
  updatedAt: string;
  updatedBy: string;
}

export interface CreatorProfile {
  id: string;
  name: string;
  role: UserRole;
  organization: string;
  location: string;
  bio: string;
  skills: string[];
  focusAreas: string[];
  joinedAt: string;
  isSampleData: boolean;
}

export interface StudentProfile {
  id: string;
  name: string;
  institution: string;
  program: string;
  year: string;
  location: string;
  bio: string;
  technicalSkills: string[];
  academicInterests: string[];
  achievements: string[];
  availability: string;
  lookingFor: string;
  isSampleData: boolean;
}

export interface TeamProject {
  id: string;
  title: string;
  description: string;
  problem: string;
  technologies: string[];
  skillsRequired: string[];
  teammatesNeeded: number;
  stage: InnovationStage;
  commitment: string;
  deadline: string;
  expectations: string;
  ownerId: string;
  ownerName: string;
  institution: string;
  createdAt: string;
  isSampleData: boolean;
}

export type TeamApplicationStatus = 'Pending' | 'Accepted' | 'Rejected';

export interface TeamApplication {
  id: string;
  projectId: string;
  projectTitle: string;
  ownerId: string;
  applicantId: string;
  applicantName: string;
  applicantEmail: string;
  skills: string[];
  message: string;
  status: TeamApplicationStatus;
  createdAt: string;
}

export type CollaboratorDiscipline =
  | 'Developers'
  | 'Designers'
  | 'Researchers'
  | 'Engineers'
  | 'Mentors'
  | 'Manufacturers'
  | 'Business consultants'
  | 'Domain specialists';

export const COLLABORATOR_DISCIPLINES: CollaboratorDiscipline[] = [
  'Developers',
  'Designers',
  'Researchers',
  'Engineers',
  'Mentors',
  'Manufacturers',
  'Business consultants',
  'Domain specialists',
];

export interface NetworkMember {
  id: string;
  name: string;
  discipline: CollaboratorDiscipline;
  headline: string;
  organization: string;
  location: string;
  bio: string;
  skills: string[];
  availability: string;
  sharedProject?: string;
  isSampleData: boolean;
}

export type OpportunityCategory =
  | 'Hackathons'
  | 'Grants'
  | 'Startup funding'
  | 'Research programmes'
  | 'Internships'
  | 'Mentorship'
  | 'Incubation programmes'
  | 'Innovation competitions'
  | 'Government schemes'
  | 'Industry challenges';

export const OPPORTUNITY_CATEGORIES: OpportunityCategory[] = [
  'Hackathons',
  'Grants',
  'Startup funding',
  'Research programmes',
  'Internships',
  'Mentorship',
  'Incubation programmes',
  'Innovation competitions',
  'Government schemes',
  'Industry challenges',
];

export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  type: OpportunityCategory;
  amountOrScope: string;
  deadline: string;
  location: string;
  category: InnovationCategory | 'Cross-Sector';
  description: string;
  eligibility: string;
  benefits: string;
  requiredDocuments: string[];
  applicationInstructions: string;
  verificationStatus: 'Sample Listing — Unverified' | 'Illustrative Template — Demo Only';
  isSampleData: boolean;
}

export type TrackedApplicationStatus =
  | 'Saved'
  | 'Planning to Apply'
  | 'In Progress'
  | 'Submitted'
  | 'Under Review'
  | 'Awarded'
  | 'Not Selected';

export const TRACKED_STATUSES: TrackedApplicationStatus[] = [
  'Saved',
  'Planning to Apply',
  'In Progress',
  'Submitted',
  'Under Review',
  'Awarded',
  'Not Selected',
];

export interface TrackedOpportunity {
  opportunityId: string;
  status: TrackedApplicationStatus;
  reminderEnabled: boolean;
  notes: string;
  updatedAt: string;
}

export interface CollaborationPosting {
  id: string;
  projectTitle: string;
  innovationId?: string;
  roleNeeded: string;
  commitment: string;
  mode: 'Remote' | 'Hybrid' | 'On-site';
  postedBy: string;
  organization: string;
  summary: string;
  skillsRequired: string[];
  createdAt: string;
  isSampleData: boolean;
}

export type RequestType =
  | 'Collaboration'
  | 'Purchase Inquiry'
  | 'Licensing Inquiry'
  | 'Contact Creator'
  | 'Investor Interest'
  | 'Mentorship'
  | 'Team Invitation';

export interface CollaborationRequest {
  id: string;
  targetTitle: string;
  innovationId?: string;
  sharedProject?: string;
  senderName: string;
  senderRole: UserRole;
  senderEmail: string;
  recipientName: string;
  type: RequestType;
  message: string;
  status: 'Pending' | 'Accepted' | 'Under Review' | 'Declined';
  createdAt: string;
}

export interface EvaluationScores {
  problemClarity: number;
  solutionRelevance: number;
  technicalFeasibility: number;
  audienceFit: number;
  resourceReadiness: number;
}

export interface RoadmapPhase {
  phase: string;
  milestone: string;
  deliverable: string;
}

export interface AIEvaluationReport {
  id: string;
  innovationTitle: string;
  innovationId?: string;
  category: string;
  createdAt: string;
  status: 'Gemini Analysis' | 'Local Fallback Analysis' | 'Sample Analysis';
  source: 'gemini-live' | 'demo-fallback';
  notice?: string;
  scores: EvaluationScores;
  executiveSummary: string;
  problemClarity: string;
  solutionRelevance: string;
  technicalFeasibility: string;
  targetAudienceAnalysis: string;
  marketResearchSuggestions: string[];
  strengths: string[];
  weaknesses: string[];
  risks: string[];
  suggestedTechnologies: string[];
  improvementRecommendations: string[];
  validationExperiments: string[];
  developmentRoadmap: RoadmapPhase[];
  nextSteps: string[];
}

export interface MentorStructuredReply {
  headline: string;
  explanation: string;
  roadmap: string[];
  technicalRecommendations: string[];
  learningSuggestions: string[];
  milestones: string[];
  nextSteps: string[];
}

export interface MentorMessage {
  id: string;
  role: 'user' | 'assistant';
  text?: string;
  reply?: MentorStructuredReply;
  source?: 'gemini-live' | 'demo-fallback';
  timestamp: string;
}

export interface MentorThread {
  id: string;
  title: string;
  updatedAt: string;
  messages: MentorMessage[];
}

export interface SafetyReport {
  id: string;
  subject: string;
  category: 'Attribution Concern' | 'Plagiarism Review' | 'Misconduct Report' | 'Verification Appeal';
  submittedBy: string;
  referenceId: string;
  details: string;
  status: 'Awaiting Review' | 'Investigating' | 'Resolved' | 'Dismissed';
  createdAt: string;
}

export type ComplaintCategory =
  | 'Suspicious Listing'
  | 'Fraud Report'
  | 'Impersonation Report'
  | 'Inappropriate Behaviour'
  | 'Attribution Concern'
  | 'Plagiarism Review'
  | 'Organization Verification'
  | 'Dispute Resolution';

export const COMPLAINT_CATEGORIES: ComplaintCategory[] = [
  'Suspicious Listing',
  'Fraud Report',
  'Impersonation Report',
  'Inappropriate Behaviour',
  'Attribution Concern',
  'Plagiarism Review',
  'Organization Verification',
  'Dispute Resolution',
];

export type ComplaintStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Additional Information Required'
  | 'Resolved'
  | 'Closed';

export const COMPLAINT_STATUSES: ComplaintStatus[] = [
  'Submitted',
  'Under Review',
  'Additional Information Required',
  'Resolved',
  'Closed',
];

export interface EvidenceAttachment {
  id: string;
  fileName: string;
  mimeType: string;
  sizeLabel: string;
  note: string;
  uploadedAt: string;
}

export interface InvestigationNote {
  id: string;
  author: string;
  role: UserRole;
  text: string;
  timestamp: string;
}

export interface ComplaintRecord {
  id: string;
  referenceCode: string;
  title: string;
  category: ComplaintCategory;
  targetReference: string;
  description: string;
  submittedById: string;
  submittedByName: string;
  submittedByRole: UserRole;
  evidence: EvidenceAttachment[];
  status: ComplaintStatus;
  investigationNotes: InvestigationNote[];
  resolutionNote?: string;
  reporterReply?: string;
  createdAt: string;
  updatedAt: string;
  isSampleData: boolean;
}

export type VerificationStatus =
  | 'Unverified'
  | 'Verification Requested'
  | 'Under Review'
  | 'Verified'
  | 'Rejected';

export const VERIFICATION_STATUSES: VerificationStatus[] = [
  'Unverified',
  'Verification Requested',
  'Under Review',
  'Verified',
  'Rejected',
];

export interface VerificationRequest {
  id: string;
  referenceCode: string;
  subjectName: string;
  subjectType: 'Organization' | 'Creator' | 'Institution';
  applicantId: string;
  applicantName: string;
  applicantEmail: string;
  supportingDetails: string;
  evidence: EvidenceAttachment[];
  status: VerificationStatus;
  reviewerNote?: string;
  reviewedBy?: string;
  submittedAt: string;
  updatedAt: string;
  isSampleData: boolean;
}

export interface AuditLogEntry {
  id: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  targetType: 'Complaint' | 'Verification' | 'Idea Protection' | 'Moderation';
  targetRef: string;
  detail: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  linkTo: string;
  category: 'collaboration' | 'evaluation' | 'opportunity' | 'governance' | 'inquiry';
}

export interface ActivityItem {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  actor: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}
