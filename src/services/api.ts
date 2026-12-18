import {
  AIEvaluationReport,
  Innovation,
  InnovationCategory,
  InnovationPublicationStatus,
  InnovationVisibility,
  MentorMessage,
  MentorStructuredReply,
} from '../types';

export interface EvaluatorRequestInput {
  title: string;
  problem: string;
  solution: string;
  targetAudience: string;
  category: string;
  technology: string;
  stage: string;
  resources: string;
  challenges: string;
}

export interface EvaluatorResponse {
  source: 'gemini-live' | 'demo-fallback';
  notice: string;
  report: AIEvaluationReport;
}

export interface MentorResponse {
  source: 'gemini-live' | 'demo-fallback';
  notice: string;
  reply: MentorStructuredReply;
}

/**
 * Calls the secure backend Gemini proxy route (/api/ai/evaluate).
 * The server automatically uses Gemini when GEMINI_API_KEY is configured,
 * or returns a structured local demonstration report when unavailable.
 */
export async function runAIEvaluation(input: EvaluatorRequestInput): Promise<EvaluatorResponse> {
  const response = await fetch('/api/ai/evaluate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.report) {
    throw new Error(data?.error || 'Could not generate evaluation report. Please check your inputs and retry.');
  }
  return {
    source: data.source === 'gemini-live' ? 'gemini-live' : 'demo-fallback',
    notice: data.notice || '',
    report: {
      ...data.report,
      notice: data.notice,
      source: data.source === 'gemini-live' ? 'gemini-live' : 'demo-fallback',
    } as AIEvaluationReport,
  };
}

/**
 * Calls the secure backend Gemini proxy route (/api/ai/mentor).
 */
export async function askAIMentor(
  message: string,
  history: MentorMessage[],
): Promise<MentorResponse> {
  const compactHistory = history.slice(-6).map((m) => ({
    role: m.role,
    text: m.role === 'user' ? m.text ?? '' : m.reply?.explanation ?? '',
  }));

  const response = await fetch('/api/ai/mentor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history: compactHistory }),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.reply) {
    throw new Error(data?.error || 'Unable to reach the AI Mentor right now.');
  }
  return {
    source: data.source === 'gemini-live' ? 'gemini-live' : 'demo-fallback',
    notice: data.notice || '',
    reply: data.reply as MentorStructuredReply,
  };
}

export interface StartupPlanRequest {
  name: string;
  problem: string;
  solution: string;
  targetAudience: string;
  businessConcept: string;
}

export async function generateStartupPlan(input: StartupPlanRequest) {
  const response = await fetch('/api/ai/startup-plan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.plan) {
    throw new Error(data?.error || 'Could not generate startup plan. Please check your inputs.');
  }
  return {
    source: (data.source === 'gemini-live' ? 'gemini-live' : 'demo-fallback') as 'gemini-live' | 'demo-fallback',
    notice: String(data.notice || ''),
    plan: data.plan as {
      valueProposition: string;
      targetCustomers: string[];
      mvpFeatures: string[];
      techStack: string[];
      validationPlan: string[];
      roadmap: string[];
      challenges: string[];
    },
  };
}

export function createTimestampRef(seed: string): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const code = seed
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 3)
    .padEnd(3, 'X');
  const rand = Math.floor(10 + Math.random() * 89);
  return `INV-${datePart}-${code}${rand}`;
}

export function buildInnovationFromForm(
  form: {
    id?: string;
    title: string;
    summary: string;
    description?: string;
    problem: string;
    solution: string;
    category: InnovationCategory;
    technologies?: string;
    targetUsers?: string;
    stage: Innovation['stage'];
    fundingTarget?: string;
    requiredResources?: string;
    collaborationRequirements?: string;
    seeking?: string;
    sdg?: string;
    imageUrl?: string;
    visibility?: InnovationVisibility;
    publicationStatus?: InnovationPublicationStatus;
    existingCreatedAt?: string;
    existingTimestampRef?: string;
    ownershipDeclared?: boolean;
    ownershipStatement?: string;
    selectedCollaborators?: string[];
    existingVersionHistory?: Innovation['versionHistory'];
  },
  author: {
    id: string;
    name: string;
    role: Innovation['authorRole'];
    organization: string;
    location: string;
  },
): Innovation {
  const today = new Date().toISOString().slice(0, 10);
  const techList = (form.technologies ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const seekingList = (form.seeking ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const sdgList = (form.sdg ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const safeImageUrl =
    form.imageUrl && (form.imageUrl.startsWith('/src/') || form.imageUrl.startsWith('https://') || form.imageUrl.startsWith('http://'))
      ? form.imageUrl.trim()
      : undefined;

  return {
    id: form.id || `inn-${Date.now()}`,
    title: form.title.trim(),
    summary: form.summary.trim() || form.description?.trim().slice(0, 160) || '',
    description: form.description?.trim() || form.summary.trim(),
    problem: form.problem.trim(),
    solution: form.solution.trim(),
    category: form.category,
    technologies: techList.length > 0 ? techList : ['Open Prototyping'],
    targetUsers: form.targetUsers?.trim() || 'Community stakeholders',
    stage: form.stage,
    sdgTags: sdgList.length > 0 ? sdgList : [],
    authorId: author.id,
    authorName: author.name,
    authorRole: author.role,
    institution: author.organization || 'Independent Innovator',
    location: author.location || 'Global',
    createdAt: form.existingCreatedAt || today,
    updatedAt: today,
    fundingTarget: form.fundingTarget?.trim() || 'Not specified',
    requiredResources: form.requiredResources?.trim() || 'Not yet specified',
    collaborationRequirements: form.collaborationRequirements?.trim() || 'Open to mentors and contributors',
    seeking: seekingList.length > 0 ? seekingList : ['Collaborator', 'Mentor'],
    imageUrl: safeImageUrl,
    isStudentLed: author.role === 'student' || form.category === 'Student Projects',
    isFeatured: false,
    visibility: form.visibility ?? 'Public',
    publicationStatus: form.publicationStatus ?? 'Published',
    timestampRef: form.existingTimestampRef || createTimestampRef(form.title),
    verificationState: 'Pending Review',
    isSampleData: false,
    ownershipDeclared: form.ownershipDeclared ?? false,
    ownershipStatement: form.ownershipStatement?.trim() || '',
    selectedCollaborators: form.selectedCollaborators ?? [],
    versionHistory: [
      {
        version: `v1.${(form.existingVersionHistory ?? []).length}`,
        summary: form.existingVersionHistory?.length ? 'Updated dossier content & protection settings' : 'Initial submission recorded',
        visibility: form.visibility ?? 'Public',
        updatedAt: today,
        updatedBy: author.name,
      },
      ...(form.existingVersionHistory ?? []),
    ],
  };
}
