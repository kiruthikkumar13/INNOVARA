import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production' || process.argv.includes('--prod');

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function clampText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

interface EvaluatorPayload {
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

function buildLocalEvaluationFallback(input: EvaluatorPayload, reason: string) {
  const techTerms = input.technology
    ? input.technology.split(',').map((s) => s.trim()).filter(Boolean)
    : ['Web Application', 'Open APIs'];

  const hasDetailProblem = input.problem.length >= 60;
  const hasDetailSolution = input.solution.length >= 60;
  const hasResources = input.resources.length >= 15;
  const stageBonus =
    input.stage === 'Ready to Scale'
      ? 14
      : input.stage === 'Pilot Testing'
      ? 10
      : input.stage === 'Prototype'
      ? 6
      : 2;

  const scores = {
    problemClarity: Math.min(90, 56 + (hasDetailProblem ? 18 : 8) + (input.targetAudience.length > 10 ? 8 : 0)),
    solutionRelevance: Math.min(88, 52 + (hasDetailSolution ? 20 : 9) + (techTerms.length > 0 ? 6 : 0)),
    technicalFeasibility: Math.min(86, 50 + stageBonus + (hasResources ? 12 : 4)),
    audienceFit: Math.min(87, 54 + (input.targetAudience.length > 12 ? 20 : 8)),
    resourceReadiness: Math.min(85, 42 + stageBonus + (hasResources ? 20 : 6)),
  };

  return {
    source: 'demo-fallback' as const,
    notice: reason,
    report: {
      id: `eval-${Date.now()}`,
      innovationTitle: input.title,
      category: input.category,
      createdAt: new Date().toISOString().slice(0, 10),
      status: 'Local Fallback Analysis',
      source: 'demo-fallback' as const,
      scores,
      executiveSummary: `Structured planning review for "${input.title}" (${input.category}, ${input.stage} stage). This report highlights strengths to preserve, assumptions to verify early, and realistic validation steps for ${input.targetAudience || 'your target community'}.`,
      problemClarity: hasDetailProblem
        ? `The problem description explains the core friction for ${input.targetAudience || 'users'} with helpful context. Strengthening it with one measurable baseline (time lost, cost, or frequency) will improve grant and partner clarity.`
        : `The problem statement is brief. Spell out who faces the problem, how often it occurs, and what workaround they currently use.`,
      solutionRelevance: hasDetailSolution
        ? `Your proposed solution maps directly to the stated need using ${techTerms.join(', ')}. Verify that maintenance, onboarding, and local infrastructure constraints remain manageable.`
        : `Expand the solution description to clarify how a first-time user interacts with it from start to finish and why it improves on current alternatives.`,
      technicalFeasibility: `At the ${input.stage} stage, focus on proving the single riskiest technical assumption before building extra features. Current resource context: ${input.resources || 'not yet specified'}.`,
      targetAudienceAnalysis: `Primary users identified: ${input.targetAudience || 'General community stakeholders'}. Separate the person who uses the solution daily from the person or institution paying for or approving it.`,
      marketResearchSuggestions: [
        `Interview 8–10 people inside ${input.targetAudience || 'your target group'} about their current workaround and frustration level.`,
        `Catalog 3–5 existing tools or research efforts addressing ${input.category} and record one clear gap they leave open.`,
        `Estimate recurring operating and support costs per deployed user or pilot site.`,
      ],
      strengths: [
        `Clear alignment with ${input.category} real-world needs.`,
        `Defined focus technology direction (${techTerms.slice(0, 3).join(', ')}).`,
        `Actionable starting posture for ${input.stage} validation.`,
      ],
      weaknesses: [
        'Quantitative baseline metrics and field validation evidence are not yet attached.',
        input.challenges
          ? `Known obstacle requiring early planning: ${input.challenges}.`
          : 'Operational and adoption obstacles have not yet been documented.',
      ],
      risks: [
        'Over-engineering the first prototype before confirming real user demand.',
        'Cost or maintenance barriers limiting adoption beyond an initial pilot.',
        'Unclear attribution or licensing boundaries when onboarding new contributors.',
      ],
      suggestedTechnologies: [
        ...techTerms.slice(0, 3),
        'Low-cost analytics & feedback forms',
        'Open documentation & version control (Git)',
        'Accessible mobile-first web interface',
      ].filter((v, idx, arr) => arr.indexOf(v) === idx),
      improvementRecommendations: [
        'Publish a concise one-page problem/solution brief with transparent resource needs.',
        'Break the next milestone into a 2-week testable slice rather than a full build.',
        'Recruit one domain mentor or peer reviewer before pitching funding partners.',
      ],
      validationExperiments: [
        'Run a 5-day concept walkthrough with clickable wireframes or paper sketches.',
        'Measure whether at least 3 pilot contacts commit time, data, or a testing site.',
        'Track time-to-first-value during an unassisted usability test.',
      ],
      developmentRoadmap: [
        { phase: 'Phase 1 · Weeks 1–2', milestone: 'Problem interviews & requirements lock', deliverable: 'Interview summary and prioritized scope' },
        { phase: 'Phase 2 · Weeks 3–5', milestone: 'Core prototype slice', deliverable: 'Working demonstration solving the primary bottleneck' },
        { phase: 'Phase 3 · Weeks 6–8', milestone: 'Controlled field test', deliverable: 'User feedback log, bug list, and cost baseline' },
        { phase: 'Phase 4 · Weeks 9–12', milestone: 'Pilot readiness & outreach', deliverable: 'Updated INNOVARA dossier and partner brief' },
      ],
      nextSteps: [
        'Save or update this innovation inside Publish Innovation with clear collaboration needs.',
        'Request peer feedback via Collaboration or the Student Hub.',
        'Match against open grants or pilot briefs inside Opportunities.',
      ],
    },
  };
}

function buildLocalMentorFallback(message: string) {
  const q = message.toLowerCase();

  let headline = 'Practical Next Steps for Your Innovation Journey';
  let explanation =
    'Every strong innovation begins as a small, verifiable experiment rather than a finished company. Start by writing down one specific problem, talking to a handful of people who experience it, and testing the simplest possible version of your idea.';
  let roadmap = [
    'Week 1: Write a 5-sentence problem brief naming who is affected and how they cope today.',
    'Week 2: Have 5 short conversations with potential users and record exact pain points.',
    'Week 3: Build a paper sketch, simple prototype, or clickable demo.',
    'Week 4: Gather feedback and update your public INNOVARA dossier.',
  ];
  let technicalRecommendations = [
    'Favor simple, widely supported tools before adding complex infrastructure.',
    'Keep a clean changelog and README so collaborators can contribute quickly.',
  ];
  let learningSuggestions = [
    'Customer Discovery basics (asking non-leading interview questions).',
    'Rapid prototyping and version control fundamentals.',
  ];
  let milestones = [
    'Clear one-page problem and solution dossier.',
    'Five documented user feedback notes.',
    'First testable demo shared with a mentor.',
  ];
  let nextSteps = [
    'Run your idea through the AI Innovation Evaluator to map risks and gaps.',
    'Publish a Draft dossier in Publish Innovation so you can iterate safely.',
  ];

  if (q.includes('start') || q.includes("don't know") || q.includes('begin')) {
    headline = 'How to Go From Idea to First Concrete Step';
    explanation =
      'You do not need funding, a full team, or finished code to start. Focus on understanding one real user problem so clearly that your first prototype only solves the essential task.';
    roadmap = [
      'Step 1: Define the problem in one plain sentence without mentioning your solution.',
      'Step 2: Identify 5 real people who experience this issue weekly.',
      'Step 3: Sketch the simplest possible workflow on paper or slides.',
      'Step 4: Ask those 5 people where they get confused or hesitate.',
    ];
    milestones = ['Problem statement finalized', '5 user conversations logged', 'First sketch tested'];
  } else if (q.includes('startup') || q.includes('business') || q.includes('revenue')) {
    headline = 'Turning a Project Into a Sustainable Startup';
    explanation =
      'A project becomes a venture when people repeatedly rely on it and someone is willing to pay for the outcome—whether a customer, institution, municipality, or sponsor. Prove repeat value before incorporating or raising capital.';
    roadmap = [
      'Validate demand: secure 3 pilot users actively testing your prototype.',
      'Define the buyer: clarify who benefits vs. who controls the budget.',
      'Estimate unit cost: list hosting, hardware, delivery, and support time per user.',
      'Run a small paid pilot or grant-backed deployment before scaling.',
    ];
    technicalRecommendations = [
      'Track basic usage and reliability metrics rather than vanity downloads.',
      'Document maintenance and support procedures clearly for institutional buyers.',
    ];
    learningSuggestions = [
      'Basic unit economics and pilot pricing models.',
      'Writing clear one-page procurement and partner proposals.',
    ];
    milestones = ['3 active pilot testers', 'Documented cost per unit', 'First pilot agreement or letter of intent'];
  } else if (q.includes('tech') || q.includes('learn') || q.includes('stack') || q.includes('language')) {
    headline = 'Choosing Practical Technology to Learn First';
    explanation =
      'Pick the smallest stack that lets you test your idea end to end. For web apps, TypeScript + React + SQLite/Postgres covers nearly every early product. For hardware, start with off-the-shelf dev boards (ESP32 or Raspberry Pi) before custom PCBs.';
    technicalRecommendations = [
      'Web / Software: TypeScript, React, Tailwind CSS, Node.js/Express, and a hosted SQL database.',
      'AI / Data: Python, pandas, structured prompting APIs, and clear evaluation test sets.',
      'Hardware / IoT: ESP32, MicroPython or Arduino C++, basic CAD (Fusion/FreeCAD), and 3D-printed enclosures.',
    ];
    learningSuggestions = [
      'Git & GitHub for tracking changes and collaborating cleanly.',
      'REST API fundamentals and basic input validation.',
      'Accessible UI design and mobile-first responsive layouts.',
    ];
    milestones = ['Local "hello world" prototype running', 'Core user flow interactive', 'Code shared in a clean repository'];
  } else if (q.includes('team') || q.includes('collaborat') || q.includes('co-founder') || q.includes('find')) {
    headline = 'Finding Reliable Teammates & Collaborators';
    explanation =
      'People join projects that feel clear, fair, and realistic. Publish a concise brief showing what you have built, the exact weekly commitment needed, and how credit will be shared before recruiting.';
    roadmap = [
      'Write a focused role brief (e.g., "Firmware contributor · 5 hrs/week · 6 weeks").',
      'Start with a small 2-week trial task together before committing to long-term roles.',
      'Agree in writing on authorship credit, decision rights, and code ownership.',
      'Post your opening inside INNOVARA Collaboration and university clubs.',
    ];
    milestones = ['Role brief published', '2–3 candidate conversations', 'Small trial milestone completed'];
    nextSteps = [
      'Open your innovation dossier and fill out Collaboration Requirements clearly.',
      'Browse active contributors inside the Collaboration page.',
    ];
  } else if (q.includes('validate') || q.includes('test') || q.includes('feedback') || q.includes('market')) {
    headline = 'Validating Your Idea With Honest Evidence';
    explanation =
      'Avoid asking "Would you use this?"—most people say yes out of politeness. Instead, ask about the last time they faced the problem, how much time or money it cost them, and whether they will test a simple draft next week.';
    roadmap = [
      'Draft 5 open-ended interview questions focused on past behavior.',
      'Test a low-effort version (mock page, spreadsheet, or physical mockup).',
      'Watch users try it without giving hints and write down every stumble.',
      'Adjust your scope based on what solved their urgent bottleneck.',
    ];
    learningSuggestions = [
      'Usability testing without leading the participant.',
      'Turning qualitative interview notes into clear requirements.',
    ];
    milestones = ['5 unbiased interviews completed', '1 rough prototype tested', 'Clear pivot or proceed decision'];
  } else if (q.includes('protect') || q.includes('ip') || q.includes('patent') || q.includes('copy') || q.includes('attribute')) {
    headline = 'Protecting Your Innovation & Authorship';
    explanation =
      'Strong attribution combines clear documentation, staged sharing, and informed legal advice. Never post proprietary secret formulas publicly before checking with your university tech-transfer office or an IP advisor; share problem context and high-level capabilities first.';
    roadmap = [
      'Keep dated design notebooks, prototypes, and commit histories showing original work.',
      'Use INNOVARA visibility controls (Private or Selected collaborators) for sensitive drafts.',
      'Record timestamp references and contributor agreements before sharing schematics.',
      'Consult university IP clinics or local patent offices before public disclosure of patentable inventions.',
    ];
    technicalRecommendations = [
      'Separate public summary descriptions from private technical implementation details.',
      'Maintain signed contributor/co-author acknowledgements as teams grow.',
    ];
    learningSuggestions = [
      'Difference between copyright, open-source licenses, trademarks, and patents.',
      'What counts as public disclosure before a provisional patent filing.',
    ];
    milestones = ['Timestamped draft logged', 'Visibility set intentionally', 'Contributor credit written down'];
    nextSteps = [
      'Review INNOVARA Trust & Safety standards for attribution and dispute procedures.',
      'Save sensitive works as Private or Selected collaborators until advised otherwise.',
    ];
  }

  return {
    source: 'demo-fallback' as const,
    notice:
      'Showing structured beginner guidance from the local INNOVARA Mentor knowledge engine. Connect a Gemini API key in Settings → Secrets to enable live conversational replies.',
    reply: {
      headline,
      explanation,
      roadmap,
      technicalRecommendations,
      learningSuggestions,
      milestones,
      nextSteps,
    },
  };
}

const evaluatorSchema = {
  type: 'object',
  properties: {
    executiveSummary: { type: 'string' },
    problemClarity: { type: 'string' },
    solutionRelevance: { type: 'string' },
    technicalFeasibility: { type: 'string' },
    targetAudienceAnalysis: { type: 'string' },
    marketResearchSuggestions: { type: 'array', items: { type: 'string' } },
    strengths: { type: 'array', items: { type: 'string' } },
    weaknesses: { type: 'array', items: { type: 'string' } },
    risks: { type: 'array', items: { type: 'string' } },
    suggestedTechnologies: { type: 'array', items: { type: 'string' } },
    improvementRecommendations: { type: 'array', items: { type: 'string' } },
    validationExperiments: { type: 'array', items: { type: 'string' } },
    developmentRoadmap: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          phase: { type: 'string' },
          milestone: { type: 'string' },
          deliverable: { type: 'string' },
        },
        required: ['phase', 'milestone', 'deliverable'],
      },
    },
    nextSteps: { type: 'array', items: { type: 'string' } },
    scores: {
      type: 'object',
      properties: {
        problemClarity: { type: 'integer' },
        solutionRelevance: { type: 'integer' },
        technicalFeasibility: { type: 'integer' },
        audienceFit: { type: 'integer' },
        resourceReadiness: { type: 'integer' },
      },
      required: [
        'problemClarity',
        'solutionRelevance',
        'technicalFeasibility',
        'audienceFit',
        'resourceReadiness',
      ],
    },
  },
  required: [
    'executiveSummary',
    'problemClarity',
    'solutionRelevance',
    'technicalFeasibility',
    'targetAudienceAnalysis',
    'marketResearchSuggestions',
    'strengths',
    'weaknesses',
    'risks',
    'suggestedTechnologies',
    'improvementRecommendations',
    'validationExperiments',
    'developmentRoadmap',
    'nextSteps',
    'scores',
  ],
};

const mentorSchema = {
  type: 'object',
  properties: {
    headline: { type: 'string' },
    explanation: { type: 'string' },
    roadmap: { type: 'array', items: { type: 'string' } },
    technicalRecommendations: { type: 'array', items: { type: 'string' } },
    learningSuggestions: { type: 'array', items: { type: 'string' } },
    milestones: { type: 'array', items: { type: 'string' } },
    nextSteps: { type: 'array', items: { type: 'string' } },
  },
  required: [
    'headline',
    'explanation',
    'roadmap',
    'technicalRecommendations',
    'learningSuggestions',
    'milestones',
    'nextSteps',
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(getGeminiClient()),
    });
  });

  app.post('/api/ai/evaluate', async (req: Request, res: Response) => {
    const payload: EvaluatorPayload = {
      title: clampText(req.body?.title, 180),
      problem: clampText(req.body?.problem, 2000),
      solution: clampText(req.body?.solution, 2000),
      targetAudience: clampText(req.body?.targetAudience, 400),
      category: clampText(req.body?.category, 120) || 'Social Innovation',
      technology: clampText(req.body?.technology, 400),
      stage: clampText(req.body?.stage, 80) || 'Concept',
      resources: clampText(req.body?.resources, 1000),
      challenges: clampText(req.body?.challenges, 1000),
    };

    if (payload.title.length < 3 || payload.problem.length < 10 || payload.solution.length < 10) {
      res.status(400).json({
        error: 'Provide an idea title, problem statement, and proposed solution.',
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.json(
        buildLocalEvaluationFallback(
          payload,
          'Generated using INNOVARA local demonstration analysis because no Gemini API credential is currently configured on the server.',
        ),
      );
      return;
    }

    try {
      const prompt = [
        'Analyze this early-stage innovation submission honestly and practically for a student, creator, or partner review.',
        'Do not claim verified market data or guaranteed success. Scores are illustrative 0-100 planning estimates only.',
        `Title: ${payload.title}`,
        `Category: ${payload.category}`,
        `Development Stage: ${payload.stage}`,
        `Target Audience: ${payload.targetAudience || 'Not specified'}`,
        `Technologies: ${payload.technology || 'Not specified'}`,
        `Problem: ${payload.problem}`,
        `Solution: ${payload.solution}`,
        `Available Resources: ${payload.resources || 'Not specified'}`,
        `Stated Challenges: ${payload.challenges || 'Not specified'}`,
      ].join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction:
          'You are an experienced, candid innovation evaluator for INNOVARA. Return structured JSON with concrete, grounded, beginner-accessible feedback.',
        input: prompt,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: evaluatorSchema,
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        throw new Error('Empty model response');
      }
      const parsed = JSON.parse(raw);

      res.json({
        source: 'gemini-live',
        notice: 'Generated via Gemini server-side analysis. Scores are illustrative planning estimates, not verified market data.',
        report: {
          id: `eval-${Date.now()}`,
          innovationTitle: payload.title,
          category: payload.category,
          createdAt: new Date().toISOString().slice(0, 10),
          status: 'Gemini Analysis',
          source: 'gemini-live',
          ...parsed,
        },
      });
    } catch (err) {
      console.error('Gemini evaluator fallback triggered:', err instanceof Error ? err.message : 'unknown error');
      res.json(
        buildLocalEvaluationFallback(
          payload,
          'Live Gemini request could not be completed, so a local structured demonstration report was produced instead.',
        ),
      );
    }
  });

  app.post('/api/ai/mentor', async (req: Request, res: Response) => {
    const message = clampText(req.body?.message, 1500);
    const history = Array.isArray(req.body?.history)
      ? req.body.history
          .slice(-6)
          .map((item: { role?: string; text?: string }) => ({
            role: item?.role === 'assistant' ? 'Mentor' : 'User',
            text: clampText(item?.text, 600),
          }))
          .filter((h: { role: string; text: string }) => h.text.length > 0)
      : [];

    if (message.length < 2) {
      res.status(400).json({ error: 'Enter a question for the AI Innovation Mentor.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.json(buildLocalMentorFallback(message));
      return;
    }

    try {
      const contextLines = history.map((h: { role: string; text: string }) => `${h.role}: ${h.text}`).join('\n');
      const input = contextLines
        ? `Recent conversation:\n${contextLines}\n\nLatest question:\n${message}`
        : message;

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction:
          'You are the INNOVARA AI Innovation Mentor for students, beginners, and independent creators. Give plain-language, encouraging, realistic answers with concrete roadmaps, technical recommendations, learning suggestions, project milestones, and next steps.',
        input,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: mentorSchema,
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) throw new Error('Empty mentor response');
      const parsed = JSON.parse(raw);

      res.json({
        source: 'gemini-live',
        notice: 'Powered by Gemini server-side guidance.',
        reply: parsed,
      });
    } catch (err) {
      console.error('Gemini mentor fallback triggered:', err instanceof Error ? err.message : 'unknown error');
      res.json(buildLocalMentorFallback(message));
    }
  });

  app.post('/api/ai/startup-plan', async (req: Request, res: Response) => {
    const name = clampText(req.body?.name, 140);
    const problem = clampText(req.body?.problem, 600);
    const solution = clampText(req.body?.solution, 600);
    const targetAudience = clampText(req.body?.targetAudience, 300);
    const businessConcept = clampText(req.body?.businessConcept, 500);

    if (name.length < 2 || problem.length < 10) {
      res.status(400).json({ error: 'Provide a startup name and brief problem statement.' });
      return;
    }

    const fallback = (notice: string) => ({
      source: 'demo-fallback' as const,
      notice,
      plan: {
        valueProposition: `${name} helps ${targetAudience || 'its target users'} overcome "${problem.slice(0, 90)}" through ${solution || 'a focused, lightweight workflow'}.`,
        targetCustomers: [
          targetAudience || 'Early adopters facing the core workflow bottleneck',
          'Student clubs, clinics, or small organizations willing to pilot a simple MVP',
        ],
        mvpFeatures: [
          'Single core onboarding and problem-solving workflow',
          'Simple feedback capture form for early pilot users',
          'Clean mobile-friendly status view requiring minimal setup',
        ],
        techStack: [
          'React + TypeScript frontend',
          'Node.js / Express REST API',
          'Managed PostgreSQL database (when moving beyond demo)',
        ],
        validationPlan: [
          'Interview 8–10 prospective users about how they handle the problem today.',
          'Test a clickable wireframe before writing complex backend automation.',
          'Run a 2-week supervised pilot measuring task completion time.',
        ],
        roadmap: [
          'Weeks 1–2: User discovery & problem framing',
          'Weeks 3–5: Core MVP build with minimal scope',
          'Weeks 6–8: Small pilot, usability feedback, and iteration',
        ],
        challenges: [
          'Assuming demand before confirming users will adopt a new habit.',
          'Limited student team bandwidth alongside academic schedules.',
          'Data privacy, regulatory review, and ongoing maintenance costs.',
        ],
      },
    });

    const ai = getGeminiClient();
    if (!ai) {
      res.json(fallback('Local planning template (server Gemini API key not configured). Advisory only — does not guarantee funding or business success.'));
      return;
    }

    try {
      const startupSchema = {
        type: 'object',
        properties: {
          valueProposition: { type: 'string' },
          targetCustomers: { type: 'array', items: { type: 'string' } },
          mvpFeatures: { type: 'array', items: { type: 'string' } },
          techStack: { type: 'array', items: { type: 'string' } },
          validationPlan: { type: 'array', items: { type: 'string' } },
          roadmap: { type: 'array', items: { type: 'string' } },
          challenges: { type: 'array', items: { type: 'string' } },
        },
        required: [
          'valueProposition',
          'targetCustomers',
          'mvpFeatures',
          'techStack',
          'validationPlan',
          'roadmap',
          'challenges',
        ],
      };

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction:
          'You are an honest, practical startup planning advisor for student founders. Never promise funding, guaranteed revenue, or business success. Return realistic, concise planning items tailored to the student concept.',
        input: `Startup Name: ${name}\nProblem: ${problem}\nSolution: ${solution}\nTarget Audience: ${targetAudience}\nBusiness Concept: ${businessConcept}`,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: startupSchema,
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) throw new Error('Empty startup plan');
      res.json({
        source: 'gemini-live',
        notice: 'AI-assisted planning draft powered by Gemini. Advisory only — does not guarantee success or funding.',
        plan: JSON.parse(raw),
      });
    } catch (err) {
      console.error('Gemini startup-plan fallback:', err instanceof Error ? err.message : 'unknown error');
      res.json(fallback('Generated local fallback startup plan. Advisory only — does not guarantee success or funding.'));
    }
  });

  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`INNOVARA server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
