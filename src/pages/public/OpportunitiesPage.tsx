import React, { useMemo, useState } from 'react';
import { Bell, Bookmark, Calendar, CheckCircle2, Info, Trash2 } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Button } from '../../components/ui/Button';
import { SearchBar } from '../../components/ui/SearchBar';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { TextareaField } from '../../components/ui/FormControls';
import { useAuth } from '../../context/AuthContext';
import { usePlatformData } from '../../context/PlatformDataContext';
import { useToast } from '../../context/ToastContext';
import {
  OPPORTUNITY_CATEGORIES,
  Opportunity,
  OpportunityCategory,
  TRACKED_STATUSES,
  TrackedApplicationStatus,
} from '../../types';

export function OpportunitiesPage() {
  const { user } = useAuth();
  const {
    opportunities,
    trackedOpportunities,
    toggleSaveOpportunity,
    upsertTrackedOpportunity,
    removeTrackedOpportunity,
    applyToOpportunity,
  } = usePlatformData();
  const { addToast } = useToast();

  const [tab, setTab] = useState<'discover' | 'tracker'>('discover');
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | OpportunityCategory>('All');
  const [selectedOpp, setSelectedOpp] = useState<Opportunity | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return opportunities
      .filter((opp) => {
        if (typeFilter !== 'All' && opp.type !== typeFilter) return false;
        if (!q) return true;
        return (
          opp.title.toLowerCase().includes(q) ||
          opp.organization.toLowerCase().includes(q) ||
          opp.description.toLowerCase().includes(q) ||
          opp.type.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.deadline.localeCompare(b.deadline));
  }, [opportunities, query, typeFilter]);

  const trackedRows = useMemo(
    () =>
      trackedOpportunities
        .map((t) => ({
          tracked: t,
          opportunity: opportunities.find((o) => o.id === t.opportunityId),
        }))
        .filter((row): row is { tracked: typeof row.tracked; opportunity: Opportunity } => Boolean(row.opportunity))
        .sort((a, b) => a.opportunity.deadline.localeCompare(b.opportunity.deadline)),
    [trackedOpportunities, opportunities],
  );

  return (
    <PublicLayout>
      <section className="bg-white border-b border-[#E2E8F0] py-10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#15966B]">
                Opportunity Discovery Centre · 10 Categories · Sample Listings
              </p>
              <h1 className="mt-2 text-3xl font-bold text-[#102A43] tracking-[-0.02em]">
                Opportunities & Application Tracker
              </h1>
              <p className="mt-2 max-w-2xl text-[15px] text-[#64748B] leading-relaxed">
                Explore hackathons, grants, funding cohorts, research programmes, internships,
                mentorship, incubators, competitions, government schemes, and industry challenges.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Opportunity portal views"
              className="flex items-center gap-1 p-1 bg-[#F6F8FA] border border-[#E2E8F0] rounded-lg self-start"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'discover'}
                onClick={() => setTab('discover')}
                className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === 'discover' ? 'bg-white text-[#102A43] shadow-sm' : 'text-[#64748B] hover:text-[#102A43]'
                }`}
              >
                Discover ({opportunities.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'tracker'}
                onClick={() => setTab('tracker')}
                className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === 'tracker' ? 'bg-white text-[#102A43] shadow-sm' : 'text-[#64748B] hover:text-[#102A43]'
                }`}
              >
                My Tracker ({trackedRows.length})
              </button>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-lg bg-[#F6F8FA] border border-[#E2E8F0] px-4 py-3 text-xs text-[#64748B] max-w-4xl">
            <Info className="h-4 w-4 text-[#102A43] mt-0.5 shrink-0" aria-hidden="true" />
            <p>
              All 12 entries below are clearly labelled sample and illustrative opportunities for
              demonstration purposes. Always confirm real funding announcements and deadlines on
              official organizer websites.
            </p>
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-6">
          {tab === 'discover' ? (
            <>
              <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                <SearchBar
                  value={query}
                  onChange={setQuery}
                  placeholder="Search title, publisher, or eligibility..."
                  className="md:col-span-7"
                />
                <div className="md:col-span-5">
                  <label htmlFor="opp-cat" className="sr-only">Opportunity category</label>
                  <select
                    id="opp-cat"
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value as 'All' | OpportunityCategory)}
                    className="w-full rounded-lg bg-white border border-[#E2E8F0] px-3 py-2.5 text-sm text-[#172B3A] min-h-[42px]"
                  >
                    <option value="All">All categories (10)</option>
                    {OPPORTUNITY_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {filtered.length === 0 ? (
                <EmptyState
                  icon={Bookmark}
                  title="No matching opportunities"
                  description="Try clearing your search or selecting another category."
                  actionLabel="Reset Filters"
                  onAction={() => {
                    setQuery('');
                    setTypeFilter('All');
                  }}
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filtered.map((opp) => {
                    const tracked = trackedOpportunities.find((t) => t.opportunityId === opp.id);
                    const isSaved = Boolean(tracked);
                    return (
                      <article
                        key={opp.id}
                        className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-xs text-[#64748B]">
                              {opp.type} · Due <span className="font-mono tabular-nums">{opp.deadline}</span> ·{' '}
                              {opp.verificationStatus}
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                const saved = toggleSaveOpportunity(opp.id);
                                addToast({
                                  type: 'success',
                                  title: saved ? 'Saved to tracker' : 'Removed from tracker',
                                  description: opp.title,
                                });
                              }}
                              aria-label={isSaved ? 'Remove bookmark' : 'Bookmark opportunity'}
                              className={`p-1 rounded cursor-pointer shrink-0 ${
                                isSaved ? 'text-[#15966B]' : 'text-[#64748B] hover:text-[#102A43]'
                              }`}
                            >
                              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-[#15966B]' : ''}`} />
                            </button>
                          </div>
                          <h2 className="mt-2 text-lg font-semibold text-[#102A43]">{opp.title}</h2>
                          <p className="mt-0.5 text-sm font-medium text-[#15966B]">{opp.organization}</p>
                          <p className="mt-2 text-sm text-[#64748B] leading-relaxed">{opp.description}</p>
                          <div className="mt-3 pt-3 border-t border-[#E2E8F0] space-y-1 text-xs text-[#64748B]">
                            <p><span className="font-medium text-[#172B3A]">Benefits: </span>{opp.benefits}</p>
                            <p><span className="font-medium text-[#172B3A]">Eligibility: </span>{opp.eligibility}</p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                          <span className="text-xs text-[#64748B]">{opp.location}</span>
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" onClick={() => setSelectedOpp(opp)}>
                              Details
                            </Button>
                            <Button
                              variant={tracked?.status === 'Submitted' ? 'secondary' : 'navy'}
                              size="sm"
                              onClick={() => {
                                applyToOpportunity(opp, user?.name ?? 'Demo Applicant');
                                addToast({
                                  type: 'success',
                                  title: 'Tracked & reminder enabled',
                                  description: `${opp.title} marked Submitted.`,
                                });
                              }}
                            >
                              {tracked?.status === 'Submitted' ? (
                                <>
                                  <CheckCircle2 className="h-3.5 w-3.5 text-[#15966B]" />
                                  Submitted
                                </>
                              ) : tracked ? (
                                tracked.status
                              ) : (
                                'Track / Apply'
                              )}
                            </Button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <div className="space-y-4">
              {trackedRows.length === 0 ? (
                <EmptyState
                  icon={Calendar}
                  title="Your opportunity tracker is empty"
                  description="Bookmark opportunities from Discover to track deadlines, notes, reminders, and application progress."
                  actionLabel="Browse Opportunities"
                  onAction={() => setTab('discover')}
                />
              ) : (
                <div className="space-y-4">
                  {trackedRows.map(({ tracked, opportunity }) => (
                    <div
                      key={opportunity.id}
                      className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                        <div className="space-y-1 max-w-2xl">
                          <p className="text-xs text-[#64748B]">
                            {opportunity.type} · Due{' '}
                            <span className="font-mono font-medium text-[#102A43] tabular-nums">
                              {opportunity.deadline}
                            </span>{' '}
                            · {opportunity.verificationStatus}
                          </p>
                          <h2 className="text-base font-semibold text-[#102A43]">{opportunity.title}</h2>
                          <p className="text-xs text-[#15966B]">{opportunity.organization}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                          <label htmlFor={`status-${opportunity.id}`} className="sr-only">Application status</label>
                          <select
                            id={`status-${opportunity.id}`}
                            value={tracked.status}
                            onChange={(e) => {
                              upsertTrackedOpportunity(opportunity, {
                                status: e.target.value as TrackedApplicationStatus,
                              });
                              addToast({
                                type: 'success',
                                title: 'Status updated',
                                description: `${opportunity.title} → ${e.target.value}`,
                              });
                            }}
                            className="rounded-lg bg-white border border-[#E2E8F0] px-3 py-2 text-xs font-medium text-[#102A43] min-h-[36px]"
                          >
                            {TRACKED_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>

                          <Button
                            variant={tracked.reminderEnabled ? 'primary' : 'outline'}
                            size="sm"
                            onClick={() => {
                              const nextVal = !tracked.reminderEnabled;
                              upsertTrackedOpportunity(opportunity, { reminderEnabled: nextVal });
                              addToast({
                                type: 'info',
                                title: nextVal ? 'In-platform reminder set' : 'Reminder turned off',
                                description: opportunity.title,
                              });
                            }}
                          >
                            <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                            {tracked.reminderEnabled ? 'Reminder On' : 'Set Reminder'}
                          </Button>

                          <button
                            type="button"
                            aria-label="Remove from tracker"
                            onClick={() => {
                              removeTrackedOpportunity(opportunity.id);
                              addToast({ type: 'info', title: 'Removed from tracker' });
                            }}
                            className="p-2 rounded-lg border border-[#E2E8F0] text-[#64748B] hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-3 border-t border-[#E2E8F0] items-end">
                        <div className="lg:col-span-9">
                          <TextareaField
                            id={`notes-${opportunity.id}`}
                            label="Preparation notes"
                            rows={2}
                            value={tracked.notes}
                            placeholder="Track documents needed, collaborator contacts, or submission links..."
                            onChange={(e) =>
                              upsertTrackedOpportunity(opportunity, { notes: e.target.value })
                            }
                          />
                        </div>
                        <div className="lg:col-span-3 flex lg:justify-end">
                          <Button variant="outline" size="sm" onClick={() => setSelectedOpp(opportunity)}>
                            Open Full Instructions
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Opportunity Full Details Modal */}
      <Modal
        open={Boolean(selectedOpp)}
        onClose={() => setSelectedOpp(null)}
        title={selectedOpp?.title ?? 'Opportunity Details'}
        subtitle={selectedOpp ? `${selectedOpp.organization} · ${selectedOpp.type}` : undefined}
        size="lg"
      >
        {selectedOpp && (
          <div className="space-y-5 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0] text-xs text-[#64748B]">
              <span>
                Deadline: <strong className="font-mono text-[#102A43] tabular-nums">{selectedOpp.deadline}</strong> · {selectedOpp.location}
              </span>
              <span className="font-medium text-[#15966B]">{selectedOpp.verificationStatus}</span>
            </div>
            <div>
              <h3 className="font-semibold text-[#102A43]">Description</h3>
              <p className="mt-1 text-[#172B3A] leading-relaxed">{selectedOpp.description}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <h3 className="font-semibold text-[#102A43]">Eligibility</h3>
                <p className="mt-1 text-[#64748B] leading-relaxed">{selectedOpp.eligibility}</p>
              </div>
              <div>
                <h3 className="font-semibold text-[#102A43]">Benefits / Scope</h3>
                <p className="mt-1 text-[#64748B] leading-relaxed">{selectedOpp.benefits}</p>
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-[#102A43]">Required Documents</h3>
              <ul className="mt-1.5 space-y-1 text-[#172B3A] list-disc pl-5">
                {selectedOpp.requiredDocuments.map((doc) => (
                  <li key={doc}>{doc}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-[#102A43]">Application Instructions</h3>
              <p className="mt-1 text-[#64748B] leading-relaxed">{selectedOpp.applicationInstructions}</p>
            </div>
            <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap justify-end gap-2.5">
              <Button variant="outline" onClick={() => setSelectedOpp(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  upsertTrackedOpportunity(selectedOpp, {
                    status: 'Planning to Apply',
                    reminderEnabled: true,
                  });
                  addToast({
                    type: 'success',
                    title: 'Added to Opportunity Tracker',
                    description: `Reminder enabled for ${selectedOpp.deadline}.`,
                  });
                  setSelectedOpp(null);
                  setTab('tracker');
                }}
              >
                Save & Set Reminder
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </PublicLayout>
  );
}
