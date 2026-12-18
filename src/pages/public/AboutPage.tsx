import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Cpu, Layers, Scale, ShieldCheck, Users } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Button } from '../../components/ui/Button';
import { InputField, TextareaField } from '../../components/ui/FormControls';
import { useToast } from '../../context/ToastContext';

const BENEFICIARIES = [
  {
    title: 'Students & First-Time Innovators',
    detail: 'Gain structured project feedback, team formation tools, and clear opportunity deadlines without insider networks.',
  },
  {
    title: 'Independent Creators & Makers',
    detail: 'Protect early concepts privately, document co-author attribution, and showcase prototypes directly to buyers.',
  },
  {
    title: 'Developers, Designers & Researchers',
    detail: 'Join mission-driven multidisciplinary teams and contribute technical expertise with transparent role tracking.',
  },
  {
    title: 'Companies, Buyers & Impact Investors',
    detail: 'Source clearly staged innovations with honest risk notes, structured dossiers, and accountable inquiry records.',
  },
];

const ROADMAP = [
  {
    phase: 'Completed Prototype',
    title: 'Unified Multi-Role Platform & Live AI Routes',
    detail:
      'Marketplace, Publish Innovation, AI Evaluator & Mentor (server-side AI API with fallback), Student Hub, Team Finder, Collaboration Network, Opportunity Tracker, Idea Protection, Grievance Management, RBAC Admin Moderation, and Transparency Dashboard.',
  },
  {
    phase: 'Next Phase',
    title: 'Production Database & Verified Auth',
    detail:
      'Swap the local browser persistence facade for hosted relational/document storage with OAuth/SSO authentication, server-side file scanning, and immutable append-only audit tables.',
  },
  {
    phase: 'Long-Term',
    title: 'University Chapters & Institutional Pilots',
    detail:
      'Partner with accredited campus incubators, municipal procurement desks, and legal-aid clinics to support verified institutional badges and real-world grant matching.',
  },
];

export function AboutPage() {
  const { addToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes('@') || !message.trim()) return;
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
    addToast({
      type: 'success',
      title: 'Inquiry noted',
      description: 'Recorded locally in this prototype contact form.',
    });
  };

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="bg-[#102A43] text-white py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs font-medium text-[#20B486]">
            About INNOVARA · Inclusive Innovation & Opportunity Network
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.02em] max-w-3xl">
            Every Idea Deserves a Fair Opportunity.
          </h1>
          <p className="text-[15px] text-white/75 leading-relaxed max-w-2xl">
            INNOVARA is a transparent, AI-assisted innovation ecosystem connecting students,
            independent creators, developers, mentors, buyers, companies, and investors across every
            field of study and industry.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/login">
              <Button variant="primary">Launch Interactive Demo</Button>
            </Link>
            <Link to="/trust-safety">
              <Button variant="outline" className="bg-transparent text-white border-white/30 hover:bg-white/10">
                Explore Trust &amp; Safety
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Problem / Human Impact / Solution */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <article className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-2.5">
              <p className="font-mono text-xs text-[#15966B]">01. The Problem</p>
              <h2 className="text-lg font-bold text-[#102A43]">Talent Is Everywhere; Fair Access Is Not</h2>
              <p className="text-sm text-[#64748B] leading-relaxed">
                Promising ideas from students and independent innovators stall due to fragmented
                resources, opaque funding portals, missing co-author attribution, and fear of sharing
                unprotected work publicly.
              </p>
            </article>
            <article className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-2.5">
              <p className="font-mono text-xs text-[#15966B]">02. Human Impact</p>
              <h2 className="text-lg font-bold text-[#102A43]">Lost Solutions & Unequal Participation</h2>
              <p className="text-sm text-[#64748B] leading-relaxed">
                When community builders lack mentorship, safe reporting channels, or discovery
                without pay-to-rank barriers, local health, accessibility, climate, and civic tools
                never reach the people who need them most.
              </p>
            </article>
            <article className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-2.5">
              <p className="font-mono text-xs text-[#15966B]">03. Proposed Solution</p>
              <h2 className="text-lg font-bold text-[#102A43]">One Transparent Innovation Pipeline</h2>
              <p className="text-sm text-[#64748B] leading-relaxed">
                INNOVARA unifies idea drafting, advisory AI evaluation, team formation, opportunity
                tracking, collaborator discovery, privacy controls, and auditable grievance
                resolution inside a single cohesive workspace.
              </p>
            </article>
          </div>

          {/* Technology Architecture & Governance */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-2.5">
                <Layers className="h-5 w-5 text-[#15966B]" aria-hidden="true" />
                <h2 className="text-xl font-bold text-[#102A43]">Technology Architecture</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="rounded-lg bg-[#F6F8FA] border border-[#E2E8F0] p-4 space-y-1">
                  <p className="font-semibold text-[#102A43] flex items-center gap-1.5">
                    <Cpu className="h-3.5 w-3.5 text-[#15966B]" aria-hidden="true" />
                    Frontend Application
                  </p>
                  <p className="text-[#64748B] leading-relaxed">
                    React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide Icons, and
                    Recharts visualizations with modular accessible UI primitives.
                  </p>
                </div>
                <div className="rounded-lg bg-[#F6F8FA] border border-[#E2E8F0] p-4 space-y-1">
                  <p className="font-semibold text-[#102A43] flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#15966B]" aria-hidden="true" />
                    Server-Side AI Proxy
                  </p>
                  <p className="text-[#64748B] leading-relaxed">
                    Express backend exposing <code>/api/ai/evaluate</code> and{' '}
                    <code>/api/ai/mentor</code> via <code>@google/genai</code> with schema validation,
                    API key isolation, and deterministic local fallback mode.
                  </p>
                </div>
                <div className="rounded-lg bg-[#F6F8FA] border border-[#E2E8F0] p-4 space-y-1 sm:col-span-2">
                  <p className="font-semibold text-[#102A43]">Prototype Persistence vs. Production</p>
                  <p className="text-[#64748B] leading-relaxed">
                    This prototype stores profiles, dossiers, evaluations, team applications,
                    complaints, verification requests, and audit logs in browser{' '}
                    <code>localStorage</code> behind clean React context adapters so every workflow
                    survives page refreshes with zero external database setup required.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2 text-xs font-medium text-[#102A43]">
                <Scale className="h-4 w-4 text-[#EAB308]" aria-hidden="true" />
                <span>Trust &amp; Fair Governance</span>
              </div>
              <h2 className="text-xl font-bold text-[#102A43]">Accountable, Transparent Workflows</h2>
              <p className="text-sm text-[#64748B] leading-relaxed">
                Every core trust workflow runs on live interactive screens: grievance tracking and
                audit logs, inclusive student and team participation, privacy controls, and clear
                opportunity guidance across any project domain.
              </p>
              <Link
                to="/trust-safety"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15966B] hover:underline"
              >
                Open Trust &amp; Safety Centre
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Beneficiaries */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-[#15966B]" aria-hidden="true" />
              <h2 className="text-xl font-bold text-[#102A43]">Intended Beneficiaries</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {BENEFICIARIES.map((b) => (
                <div key={b.title} className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-1.5">
                  <h3 className="text-sm font-semibold text-[#102A43]">{b.title}</h3>
                  <p className="text-xs text-[#64748B] leading-relaxed">{b.detail}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Roadmap + Contact */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-5">
              <h2 className="text-xl font-bold text-[#102A43]">Future Development Roadmap</h2>
              <div className="divide-y divide-[#E2E8F0]">
                {ROADMAP.map((item) => (
                  <div key={item.phase} className="py-4 first:pt-0 last:pb-0">
                    <p className="font-mono text-xs text-[#15966B]">{item.phase}</p>
                    <h3 className="text-sm font-semibold text-[#102A43] mt-0.5">{item.title}</h3>
                    <p className="text-xs text-[#64748B] mt-1 leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleContact}
              className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4"
            >
              <h2 className="text-lg font-semibold text-[#102A43]">Demo Feedback & Inquiries</h2>
              <p className="text-xs text-[#64748B]">
                Share feedback or campus pilot interest. Stored locally inside this demonstration.
              </p>
              {sent && (
                <div className="flex items-start gap-2 rounded-lg bg-[#15966B]/10 border border-[#15966B]/25 px-3.5 py-2.5 text-xs text-[#102A43]">
                  <CheckCircle2 className="h-4 w-4 text-[#15966B] shrink-0 mt-0.5" />
                  <span>Inquiry received in the local demo environment.</span>
                </div>
              )}
              <InputField id="contact-name" label="Full name" required value={name} onChange={(e) => setName(e.target.value)} />
              <InputField
                id="contact-email"
                label="Email address"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <TextareaField
                id="contact-msg"
                label="Message"
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <Button variant="navy" fullWidth type="submit">
                Send Demo Inquiry
              </Button>
            </form>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
