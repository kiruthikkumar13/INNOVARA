import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Scale, ShieldCheck } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { IdeaProtectionSection } from '../../components/trust/IdeaProtectionSection';
import { GrievanceSection } from '../../components/trust/GrievanceSection';
import { VerificationSection } from '../../components/trust/VerificationSection';
import { TransparencyDashboardSection } from '../../components/trust/TransparencyDashboardSection';
import { COMMUNITY_GUIDELINES } from '../../data/stage4Data';
import { useAuth } from '../../context/AuthContext';
import { usePlatformData } from '../../context/PlatformDataContext';

export type TrustTab =
  | 'overview'
  | 'protection'
  | 'submit'
  | 'track'
  | 'verification'
  | 'transparency';

const TABS: Array<{ id: TrustTab; label: string }> = [
  { id: 'overview', label: 'Guidelines & Overview' },
  { id: 'protection', label: 'Idea Protection' },
  { id: 'submit', label: 'Submit Complaint' },
  { id: 'track', label: 'Track Complaints' },
  { id: 'verification', label: 'Verification' },
  { id: 'transparency', label: 'Transparency' },
];

export function TrustSafetyPage({ defaultTab = 'overview' }: { defaultTab?: TrustTab }) {
  const [tab, setTab] = useState<TrustTab>(defaultTab);
  const { user } = useAuth();
  const { complaints, verificationRequests, auditLogs } = usePlatformData();

  useEffect(() => {
    setTab(defaultTab);
  }, [defaultTab]);

  const openComplaints = complaints.filter((c) => c.status !== 'Resolved' && c.status !== 'Closed').length;
  const pendingVerifications = verificationRequests.filter(
    (v) => v.status === 'Verification Requested' || v.status === 'Under Review',
  ).length;

  return (
    <PublicLayout>
      <section className="bg-white border-b border-[#E2E8F0] pt-10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#15966B]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Trust, Transparency &amp; Accountability Centre</span>
              </div>
              <h1 className="mt-2 text-3xl font-bold text-[#102A43] tracking-[-0.02em]">
                Trust & Safety Centre
              </h1>
              <p className="mt-2 max-w-2xl text-[15px] text-[#64748B] leading-relaxed">
                Protect private drafts, file and track grievances, request simulated demo
                verification, and inspect transparent moderation activity.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {user?.role === 'admin' && (
                <Link
                  to="/admin/moderation"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#102A43] text-white px-3.5 py-2 text-xs font-medium hover:bg-[#0B1F33] whitespace-nowrap"
                >
                  Open Moderation Console
                </Link>
              )}
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Trust and safety sections"
            className="flex items-center gap-1 overflow-x-auto pb-px"
          >
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`px-4 py-3 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === t.id
                    ? 'border-[#15966B] text-[#102A43]'
                    : 'border-transparent text-[#64748B] hover:text-[#102A43]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          {tab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { label: 'Active Grievances (Demo)', value: openComplaints, action: 'Track Complaints', next: 'track' as TrustTab },
                  { label: 'Pending Verifications (Demo)', value: pendingVerifications, action: 'View Verification', next: 'verification' as TrustTab },
                  { label: 'Logged Audit Events', value: auditLogs.length, action: 'View Transparency', next: 'transparency' as TrustTab },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#64748B]">{stat.label}</p>
                      <p className="mt-1.5 text-2xl font-bold text-[#102A43] tabular-nums">{stat.value}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTab(stat.next)}
                      className="text-left text-xs font-semibold text-[#15966B] hover:underline cursor-pointer"
                    >
                      {stat.action}
                    </button>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-6">
                  <div className="flex items-center gap-2.5">
                    <Scale className="h-5 w-5 text-[#EAB308]" aria-hidden="true" />
                    <h2 className="text-xl font-bold text-[#102A43]">Community Guidelines</h2>
                  </div>
                  <div className="divide-y divide-[#E2E8F0]">
                    {COMMUNITY_GUIDELINES.map((item) => (
                      <div key={item.id} className="py-4 first:pt-0 last:pb-0">
                        <h3 className="text-sm font-semibold text-[#102A43]">{item.title}</h3>
                        <p className="mt-1 text-sm text-[#64748B] leading-relaxed">{item.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-4">
                  {[
                    {
                      title: 'Protect Your Ideas Before Disclosure',
                      desc: 'Manage Private vs. Selected collaborators visibility, record ownership declarations, inspect version logs, and read IP awareness guides.',
                      cta: 'Open Idea Protection',
                      onClick: () => setTab('protection'),
                    },
                    {
                      title: 'Report Fraud, Suspicious Listings, or Impersonation',
                      desc: 'Submit a structured grievance with safe demo evidence metadata and receive a unique tracking reference code.',
                      cta: 'Submit a Complaint',
                      onClick: () => setTab('submit'),
                    },
                    {
                      title: 'Dispute Resolution & Verification Appeals',
                      desc: 'Track moderator progress, respond when extra context is requested, or apply for simulated demo verification.',
                      cta: 'Track Complaints',
                      onClick: () => setTab('track'),
                    },
                  ].map((card) => (
                    <div key={card.title} className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-3">
                      <h3 className="text-base font-semibold text-[#102A43]">{card.title}</h3>
                      <p className="text-xs text-[#64748B] leading-relaxed">{card.desc}</p>
                      <button
                        type="button"
                        onClick={card.onClick}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15966B] hover:underline cursor-pointer"
                      >
                        {card.cta}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'protection' && <IdeaProtectionSection />}
          {tab === 'submit' && <GrievanceSection mode="submit" />}
          {tab === 'track' && <GrievanceSection mode="track" />}
          {tab === 'verification' && <VerificationSection />}
          {tab === 'transparency' && <TransparencyDashboardSection />}
        </div>
      </section>
    </PublicLayout>
  );
}
