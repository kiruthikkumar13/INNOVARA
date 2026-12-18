import React, { useState } from 'react';
import {
  ArrowRight,
  Cpu,
  Globe2,
  Handshake,
  Lightbulb,
  TrendingUp,
} from 'lucide-react';

interface StageItem {
  id: string;
  step: string;
  title: string;
  shortDesc: string;
  detail: string;
  icon: React.ComponentType<{ className?: string }>;
}

const STAGES: StageItem[] = [
  {
    id: 'creators',
    step: '01',
    title: 'Creators',
    shortDesc: 'Students, researchers & independent builders',
    detail:
      'Every participant publishes ideas with clear authorship, institutional context, and a timestamped reference so credit remains protected from day one.',
    icon: Lightbulb,
  },
  {
    id: 'ai',
    step: '02',
    title: 'AI Intelligence',
    shortDesc: 'Structured review & opportunity matching',
    detail:
      'The AI Innovation Lab structures problem clarity, feasibility notes, risk checks, and practical next steps — helping early teams refine dossiers before outreach.',
    icon: Cpu,
  },
  {
    id: 'collaborators',
    step: '03',
    title: 'Collaborators',
    shortDesc: 'Developers, mentors & field researchers',
    detail:
      'Builders, educators, and specialists connect through transparent role requests to turn solo concepts into validated, repairable prototypes.',
    icon: Handshake,
  },
  {
    id: 'buyers',
    step: '04',
    title: 'Buyers & Investors',
    shortDesc: 'Municipalities, companies & grantmakers',
    detail:
      'Institutional buyers and impact funders discover vetted projects with verifiable provenance and initiate direct procurement or pilot inquiries.',
    icon: TrendingUp,
  },
  {
    id: 'impact',
    step: '05',
    title: 'Real-World Impact',
    shortDesc: 'Measured deployment & platform trust',
    detail:
      'Ideas reach classrooms, water stations, farms, and local councils while keeping accountability records visible to every stakeholder.',
    icon: Globe2,
  },
];

export function PipelineDiagram() {
  const [activeId, setActiveId] = useState<string>('creators');
  const active = STAGES.find((s) => s.id === activeId) ?? STAGES[0];

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 border-b border-[#E2E8F0]">
        <p className="text-sm font-semibold text-[#102A43]">
          The INNOVARA Pathway
        </p>
        <p className="text-xs text-[#64748B]">
          Select any stage to inspect how ideas progress
        </p>
      </div>

      <div className="mt-5 grid grid-cols-1 md:grid-cols-5 gap-3">
        {STAGES.map((stage, idx) => {
          const Icon = stage.icon;
          const isActive = stage.id === activeId;
          return (
            <div key={stage.id} className="relative flex items-stretch">
              <button
                type="button"
                onClick={() => setActiveId(stage.id)}
                className={`w-full text-left rounded-lg p-3.5 transition-colors cursor-pointer border ${
                  isActive
                    ? 'bg-[#102A43] text-white border-[#102A43]'
                    : 'bg-[#F6F8FA] text-[#172B3A] border-[#E2E8F0] hover:border-[#15966B]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isActive ? 'text-[#20B486]' : 'text-[#64748B]'
                    }`}
                  >
                    {stage.step}
                  </span>
                  <Icon
                    className={`h-4 w-4 ${
                      isActive ? 'text-[#EAB308]' : 'text-[#15966B]'
                    }`}
                  />
                </div>
                <p className="mt-2.5 text-sm font-semibold leading-snug">
                  {stage.title}
                </p>
                <p
                  className={`mt-1 text-xs leading-relaxed ${
                    isActive ? 'text-white/75' : 'text-[#64748B]'
                  }`}
                >
                  {stage.shortDesc}
                </p>
              </button>
              {idx < STAGES.length - 1 && (
                <ArrowRight
                  className="hidden md:block absolute -right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#94A3B8] z-10 pointer-events-none"
                  aria-hidden="true"
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-[#15966B] tabular-nums">
            Stage {active.step} · {active.title}
          </p>
          <p className="mt-1 text-sm text-[#172B3A] leading-relaxed">
            {active.detail}
          </p>
        </div>
      </div>
    </div>
  );
}
