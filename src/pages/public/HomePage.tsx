import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  GraduationCap,
  Handshake,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Button } from '../../components/ui/Button';
import { SafeImage } from '../../components/ui/SafeImage';
import { PipelineDiagram } from '../../components/home/PipelineDiagram';
import { InnovationCard } from '../../components/innovations/InnovationCard';
import { InnovationDetailModal } from '../../components/innovations/InnovationDetailModal';
import { SubmitInnovationModal } from '../../components/innovations/SubmitInnovationModal';
import { MEDIA_ASSETS } from '../../data/mockData';
import { usePlatformData } from '../../context/PlatformDataContext';
import { useToast } from '../../context/ToastContext';
import { Innovation } from '../../types';

export function HomePage() {
  const navigate = useNavigate();
  const {
    innovations,
    collaborations,
    savedInnovationIds,
    toggleSaveInnovation,
  } = usePlatformData();
  const { addToast } = useToast();
  const [selectedInnovation, setSelectedInnovation] = useState<Innovation | null>(null);
  const [submitOpen, setSubmitOpen] = useState(false);

  const featured = innovations.filter((item) => item.isFeatured).slice(0, 3);
  const studentHighlights = innovations.filter((item) => item.isStudentLed).slice(0, 3);

  const handleToggleSave = (id: string) => {
    const saved = toggleSaveInnovation(id);
    const target = innovations.find((i) => i.id === id);
    addToast({
      type: 'success',
      title: saved ? 'Saved to your shortlist' : 'Removed from shortlist',
      description: target?.title,
    });
  };

  return (
    <PublicLayout>
      {/* Dashboards & Quick Access Right at the Top */}
      <section className="bg-[#0B1F33] text-white border-b border-white/10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] font-semibold text-[#20B486] uppercase tracking-wide">
                INNOVARA Dashboards · Quick Navigation
              </p>
              <h1 className="mt-1 text-xl sm:text-2xl font-bold tracking-[-0.02em]">
                Jump Straight to Your Workspace
              </h1>
            </div>
            <p className="text-xs text-white/70">
              No scrolling needed — pick a dashboard or shared module below.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white text-[#102A43] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#15966B] text-white shrink-0">
                  <GraduationCap className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="font-mono text-[10px] font-semibold text-[#15966B] uppercase">Portal A</p>
                  <h2 className="text-base font-bold text-[#102A43]">Student Dashboard</h2>
                  <p className="text-xs text-[#64748B] truncate">Portfolio, teams, internships, jobs &amp; startup builder</p>
                </div>
              </div>
              <Button variant="primary" size="sm" onClick={() => navigate('/student/overview')} className="shrink-0">
                Open Student
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>

            <div className="bg-white/10 border border-white/15 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EAB308] text-[#0B1F33] shrink-0">
                  <Handshake className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="font-mono text-[10px] font-semibold text-[#EAB308] uppercase">Portal B</p>
                  <h2 className="text-base font-bold text-white">Business &amp; Partners Dashboard</h2>
                  <p className="text-xs text-white/75 truncate">Discover talent, post jobs, briefs &amp; applications</p>
                </div>
              </div>
              <Button variant="primary" size="sm" onClick={() => navigate('/partner/overview')} className="shrink-0">
                Open Partner
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {[
              { label: 'Innovation Marketplace', to: '/explore' },
              { label: 'AI Innovation Lab', to: '/ai-lab' },
              { label: 'Student Hub', to: '/student-hub' },
              { label: 'Opportunities', to: '/opportunities' },
              { label: 'Trust & Safety', to: '/trust-safety' },
              { label: 'Role / Admin Dashboard', to: '/dashboard' },
            ].map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/16 border border-white/15 text-xs font-medium text-white transition-colors whitespace-nowrap"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Hero Section */}
      <section className="bg-white border-b border-[#E2E8F0]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-12 lg:pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#15966B] tracking-wide">
                Inclusive Innovation &amp; Opportunity Network
              </p>
              <h2 className="mt-3 text-[clamp(2rem,3.6vw,3rem)] font-bold leading-[1.1] tracking-[-0.025em] text-[#102A43]">
                Your Ideas Deserve More Than Just a Place to Exist.
              </h2>
              <p className="mt-4 text-base sm:text-[17px] leading-[1.65] text-[#64748B] max-w-xl">
                Discover opportunities, connect with people, protect your innovations and turn
                your ideas into meaningful impact.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => navigate('/explore')}
                >
                  Explore Innovations
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => setSubmitOpen(true)}
                >
                  Launch Your Idea
                </Button>
              </div>
              <p className="mt-5 text-xs text-[#64748B]">
                Every Idea Deserves a Fair Opportunity · Demonstration environment with sample data
              </p>
            </div>

            <div className="lg:col-span-6 flex flex-col">
              <SafeImage
                src={MEDIA_ASSETS.heroLab}
                alt="Students, engineers, and researchers collaborating around hardware prototypes inside a bright innovation studio"
                title="INNOVARA Innovation Commons"
                aspectClass="aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[340px]"
                className="rounded-xl border border-[#E2E8F0]"
              />
            </div>
          </div>

          {/* Interactive Ecosystem Pathway */}
          <div className="mt-10">
            <PipelineDiagram />
          </div>
        </div>
      </section>

      {/* Problem & Solution */}
      <section className="py-16 lg:py-20 bg-[#F6F8FA]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-[#64748B]">Why INNOVARA Exists</p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#102A43] tracking-[-0.02em]">
                Strong ideas stall when access depends on geography or networks.
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-[#64748B]">
                Students, independent researchers, and grassroots creators routinely solve urgent
                community problems—yet lose visibility, attribution, or institutional pathways
                before buyers and funders ever see their work.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
                <p className="font-mono text-xs text-[#64748B] tabular-nums">The Problem</p>
                <h3 className="mt-2 text-lg font-semibold text-[#102A43]">
                  Fragmented visibility and weak attribution
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-[#172B3A] leading-relaxed">
                  <li>Promising student prototypes remain buried in campus archives.</li>
                  <li>Independent creators lack clear timestamped authorship before pitching.</li>
                  <li>Public buyers and grantmakers struggle to verify real readiness.</li>
                </ul>
              </div>

              <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
                <p className="font-mono text-xs text-[#15966B] tabular-nums">Our Solution</p>
                <h3 className="mt-2 text-lg font-semibold text-[#102A43]">
                  One transparent network built on fair rules
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-[#172B3A] leading-relaxed">
                  <li>Attributable project dossiers with open timestamp references.</li>
                  <li>Structured AI-assisted review to sharpen feasibility before outreach.</li>
                  <li>Direct pathways to collaborators, municipal pilots, and impact capital.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How the platform works */}
      <section className="py-16 lg:py-20 bg-white border-y border-[#E2E8F0]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#15966B]">How It Works</p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#102A43] tracking-[-0.02em]">
              Four clear steps from first draft to real-world adoption.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pt-6 border-t border-[#E2E8F0]">
            {[
              {
                num: '01.',
                title: 'Document & Attribute',
                text: 'Publish your concept or prototype with a timestamped dossier, institution context, and clear collaboration goals.',
              },
              {
                num: '02.',
                title: 'Refine in the AI Lab',
                text: 'Test problem clarity, deployment risks, and technical readiness using structured evaluation briefs.',
              },
              {
                num: '03.',
                title: 'Assemble Your Team',
                text: 'Invite developers, mentors, and researchers through trackable collaboration requests.',
              },
              {
                num: '04.',
                title: 'Connect to Opportunities',
                text: 'Respond to fellowships, municipal pilot briefs, purchase inquiries, and aligned investors.',
              },
            ].map((item) => (
              <div key={item.num}>
                <span className="font-mono text-xs font-medium text-[#15966B] tabular-nums">
                  {item.num}
                </span>
                <h3 className="mt-2 text-base font-semibold text-[#102A43]">{item.title}</h3>
                <p className="mt-2 text-sm text-[#64748B] leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Innovations */}
      <section className="py-16 lg:py-20 bg-[#F6F8FA]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#64748B]">Featured Directory · Sample Data</p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#102A43] tracking-[-0.02em]">
                Featured Innovations
              </h2>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#102A43] hover:text-[#15966B] whitespace-nowrap shrink-0"
            >
              Browse all innovations
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((item) => (
              <InnovationCard
                key={item.id}
                innovation={item}
                saved={savedInnovationIds.includes(item.id)}
                onToggleSave={handleToggleSave}
                onViewDetails={setSelectedInnovation}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Student Innovation Highlights */}
      <section className="py-16 lg:py-20 bg-white border-y border-[#E2E8F0]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[#15966B]">
                  <GraduationCap className="h-4 w-4" aria-hidden="true" />
                  <span>Student Hub Spotlight</span>
                </div>
                <h2 className="mt-3 text-2xl sm:text-3xl font-bold text-[#102A43] tracking-[-0.02em]">
                  Bringing university research out of the archive and into the field.
                </h2>
                <p className="mt-3 text-sm text-[#64748B] leading-relaxed">
                  Students gain equitable access to mentorship, structured feedback, and verified
                  attribution without needing prior venture connections.
                </p>
                <div className="mt-6 divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0]">
                  {studentHighlights.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedInnovation(item)}
                      className="w-full py-3.5 text-left flex items-center justify-between gap-4 hover:bg-[#F6F8FA] -mx-2 px-2 rounded-lg transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#102A43] truncate">{item.title}</p>
                        <p className="text-xs text-[#64748B] truncate">
                          {item.authorName} · {item.institution} · {item.stage}
                        </p>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-[#64748B] shrink-0" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-6">
                <Button variant="navy" onClick={() => navigate('/student-hub')}>
                  Visit Student Hub
                </Button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <SafeImage
                src={MEDIA_ASSETS.studentHub}
                alt="University students reviewing engineering plans in a bright sunlit makerspace"
                title="INNOVARA Student Hub"
                aspectClass="aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[360px]"
                className="rounded-xl border border-[#E2E8F0]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* AI Innovation Lab Intro + Collaboration */}
      <section className="py-16 lg:py-20 bg-[#F6F8FA]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 bg-[#102A43] text-white rounded-xl p-8 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#20B486]">
                <Cpu className="h-4 w-4" aria-hidden="true" />
                <span>AI Innovation Lab</span>
              </div>
              <h2 className="mt-3 text-2xl font-bold tracking-[-0.02em]">
                Turn early drafts into clear, review-ready dossiers.
              </h2>
              <p className="mt-3 text-sm text-white/75 leading-relaxed">
                Evaluate problem clarity, feasibility considerations, field risks, and next-step
                priorities before sharing with collaborators or investors through our secure
                server-side AI analysis service with built-in demo fallback.
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-white/85">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#20B486] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>Plain-language feedback grounded in equity and repairability.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#20B486] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>Actionable partner suggestions without opaque black-box scoring.</span>
                </li>
              </ul>
            </div>
            <div className="mt-8">
              <Button variant="primary" onClick={() => navigate('/ai-lab')}>
                Open AI Innovation Lab
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border border-[#E2E8F0] rounded-xl p-8 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#15966B]">
                <Handshake className="h-4 w-4" aria-hidden="true" />
                <span>Active Collaboration Openings</span>
              </div>
              <h2 className="mt-3 text-2xl font-bold text-[#102A43] tracking-[-0.02em]">
                Build alongside researchers and peers across borders.
              </h2>
              <div className="mt-5 divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0]">
                {collaborations.slice(0, 3).map((col) => (
                  <div key={col.id} className="py-3.5 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#102A43]">{col.roleNeeded}</p>
                      <p className="text-xs text-[#64748B] mt-0.5 truncate">
                        {col.projectTitle} · {col.mode} · {col.commitment}
                      </p>
                    </div>
                    <Link
                      to="/collaboration"
                      className="text-xs font-semibold text-[#15966B] hover:text-[#117d59] whitespace-nowrap shrink-0 mt-0.5"
                    >
                      View role
                    </Link>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-8">
              <Button variant="outline" onClick={() => navigate('/collaboration')}>
                Explore Collaboration Roles
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Trust, Transparency & Fair Governance */}
      <section className="py-16 lg:py-20 bg-white border-t border-[#E2E8F0]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#102A43]">
                <Scale className="h-4 w-4 text-[#EAB308]" aria-hidden="true" />
                <span>Trust &amp; Transparent Governance</span>
              </div>
              <h2 className="mt-3 text-2xl sm:text-3xl font-bold text-[#102A43] tracking-[-0.02em]">
                Trust and transparent governance built into every record.
              </h2>
              <p className="mt-3 text-sm text-[#64748B] leading-relaxed">
                INNOVARA is built for fair, accountable, and inclusive access to opportunity.
                Students can build, showcase, and find teammates for projects in any field—from
                software and AI to hardware, design, research, and startups.
              </p>
              <div className="mt-6">
                <Button variant="outline" onClick={() => navigate('/trust-safety')}>
                  <ShieldCheck className="h-4 w-4 text-[#15966B]" aria-hidden="true" />
                  Read Trust & Safety Standards
                </Button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
              {[
                {
                  title: 'Timestamped Authorship',
                  desc: 'Every submitted dossier receives a unique attribution reference so credit stays linked to its creator.',
                },
                {
                  title: 'Transparent Review Queues',
                  desc: 'Attribution disputes, plagiarism flags, and institutional verification appeals follow documented review steps.',
                },
                {
                  title: 'Inclusive Access Rules',
                  desc: 'No pay-to-rank listings. Student projects and independent ideas compete on clarity and relevance.',
                },
                {
                  title: 'Privacy & Key Safety',
                  desc: 'Architecture keeps AI credentials server-side and separates demo sample data cleanly from live records.',
                },
              ].map((item) => (
                <div key={item.title} className="pt-4 border-t border-[#E2E8F0]">
                  <h3 className="text-base font-semibold text-[#102A43]">{item.title}</h3>
                  <p className="mt-1.5 text-sm text-[#64748B] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-[#102A43] text-white py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em]">
              Ready to explore role-based workspaces or share your idea?
            </h2>
            <p className="mt-3 text-sm sm:text-base text-white/75 leading-relaxed">
              Choose your role during onboarding—Student, Creator, Developer, Mentor, Buyer,
              Company, Investor, or Administrator—or sign in with a clearly labeled demo account.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button variant="primary" size="lg" onClick={() => navigate('/get-started')}>
              Get Started
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="bg-transparent text-white border-white/30 hover:bg-white/10"
              onClick={() => navigate('/login')}
            >
              Try Demo Accounts
            </Button>
          </div>
        </div>
      </section>

      <InnovationDetailModal
        innovation={selectedInnovation}
        onClose={() => setSelectedInnovation(null)}
      />
      <SubmitInnovationModal open={submitOpen} onClose={() => setSubmitOpen(false)} />
    </PublicLayout>
  );
}
