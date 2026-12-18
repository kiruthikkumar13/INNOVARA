import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  ClipboardList,
  Compass,
  FileText,
  Handshake,
  MessageSquare,
  RotateCcw,
  Star,
} from 'lucide-react';
import { PartnerPortalShell } from '../../components/portal/PartnerPortalShell';
import { MessagingView } from '../../components/portal/MessagingView';
import { InnovationCard } from '../../components/innovations/InnovationCard';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { SearchBar } from '../../components/ui/SearchBar';
import { usePortal } from '../../context/PortalContext';
import { usePlatformData } from '../../context/PlatformDataContext';
import { useToast } from '../../context/ToastContext';
import { APPLICATION_STATUSES, OpportunityApplicationStatus } from '../../types/portal';

// 8. Innovation Marketplace (reuses existing Stage 1–5 marketplace data & card)
export function PartnerMarketplacePage() {
  const { innovations, savedInnovationIds, toggleSaveInnovation } = usePlatformData();
  const { addToast } = useToast();
  const [query, setQuery] = useState('');

  const publicItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return innovations
      .filter((i) => i.publicationStatus === 'Published' && i.visibility === 'Public')
      .filter(
        (i) =>
          !q ||
          i.title.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q) ||
          i.technologies.some((t) => t.toLowerCase().includes(q)),
      );
  }, [innovations, query]);

  return (
    <PartnerPortalShell title="Innovation Marketplace" subtitle="Browse published student & creator innovations">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <SearchBar value={query} onChange={setQuery} placeholder="Search innovations, categories, technologies..." className="sm:max-w-md w-full" />
          <Link to="/explore" className="text-xs font-semibold text-[#15966B] hover:underline shrink-0">
            Open full public marketplace filters →
          </Link>
        </div>

        {publicItems.length === 0 ? (
          <EmptyState icon={Compass} title="No matching innovations" description="Try another search query." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {publicItems.slice(0, 9).map((item) => (
              <InnovationCard
                key={item.id}
                innovation={item}
                saved={savedInnovationIds.includes(item.id)}
                onToggleSave={(id) => {
                  const saved = toggleSaveInnovation(id);
                  addToast({
                    type: 'success',
                    title: saved ? 'Saved to favourites' : 'Removed from favourites',
                    description: item.title,
                  });
                }}
              />
            ))}
          </div>
        )}
      </div>
    </PartnerPortalShell>
  );
}

// 9. Applications Management (Demo 1 — all 7 statuses + notifications)
export function PartnerApplicationsPage() {
  const { state, currentPartner, updateApplicationStatusByPartner, startOrGetDirectConversation } = usePortal();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [statusFilter, setStatusFilter] = useState<'All' | OpportunityApplicationStatus>('All');
  const [notes, setNotes] = useState<Record<string, string>>({});

  const myApps = state.applications
    .filter((a) => a.partnerId === currentPartner?.id)
    .filter((a) => statusFilter === 'All' || a.status === statusFilter);

  const handleStatusChange = (appId: string, studentName: string, nextStatus: OpportunityApplicationStatus) => {
    const ok = updateApplicationStatusByPartner(appId, nextStatus, notes[appId]);
    if (ok) {
      addToast({
        type: 'success',
        title: `Status updated to ${nextStatus}`,
        description: `${studentName} has received an in-platform notification.`,
      });
    }
  };

  return (
    <PartnerPortalShell title="Applications" subtitle="Review candidate submissions and update status across all stages">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-2 bg-white border border-[#E2E8F0] rounded-xl p-3">
          {(['All', ...APPLICATION_STATUSES] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                statusFilter === st ? 'bg-[#0B1F33] text-white' : 'text-[#64748B] hover:bg-[#F6F8FA] hover:text-[#102A43]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {myApps.length === 0 ? (
          <EmptyState icon={ClipboardList} title="No applications in this view" description="Applications submitted from the Student Portal will appear here." />
        ) : (
          <div className="space-y-4">
            {myApps.map((app) => (
              <div key={app.id} className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-[#102A43]">{app.studentName}</h3>
                    <p className="text-xs text-[#64748B]">
                      {app.opportunityTitle} ({app.kind}) · {app.studentInstitution} · Applied {app.createdAt}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      aria-label={`Status for ${app.studentName}`}
                      value={app.status}
                      onChange={(e) => handleStatusChange(app.id, app.studentName, e.target.value as OpportunityApplicationStatus)}
                      className="rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-semibold text-[#102A43] bg-white"
                    >
                      {APPLICATION_STATUSES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs bg-[#F6F8FA] border border-[#E2E8F0] rounded-lg p-3.5">
                  <div>
                    <p className="font-semibold text-[#102A43] mb-1">Cover note</p>
                    <p className="text-[#172B3A] leading-relaxed">{app.coverLetter}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#102A43] mb-1">Screening response</p>
                    <p className="text-[#172B3A] leading-relaxed">{app.questionAnswer || '—'}</p>
                  </div>
                </div>
                {app.resumeMeta && (
                  <p className="inline-flex items-center gap-1.5 text-xs text-[#64748B]">
                    <FileText className="h-3.5 w-3.5 text-[#15966B]" />
                    Resume metadata: {app.resumeMeta.fileName} ({app.resumeMeta.sizeLabel})
                  </p>
                )}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2 border-t border-[#E2E8F0]">
                  <input
                    type="text"
                    placeholder="Optional note sent with next status update..."
                    value={notes[app.id] ?? app.partnerNote ?? ''}
                    onChange={(e) => setNotes({ ...notes, [app.id]: e.target.value })}
                    className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#172B3A]"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      startOrGetDirectConversation(app.studentId, app.studentName);
                      navigate('/partner/messages');
                    }}
                  >
                    <MessageSquare className="h-3.5 w-3.5" /> Message
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PartnerPortalShell>
  );
}

// 10. Shortlisted & Saved Candidates
export function PartnerShortlistedPage() {
  const { state, currentPartner, toggleShortlistCandidate, toggleSaveCandidate, startOrGetDirectConversation } = usePortal();
  const navigate = useNavigate();

  const shortlistedIds = currentPartner ? state.shortlistedStudentIdsByPartner[currentPartner.id] ?? [] : [];
  const savedIds = currentPartner ? state.savedStudentIdsByPartner[currentPartner.id] ?? [] : [];

  const shortlisted = state.students.filter((s) => shortlistedIds.includes(s.id) && s.visibility !== 'Private');
  const savedOnly = state.students.filter((s) => savedIds.includes(s.id) && !shortlistedIds.includes(s.id) && s.visibility !== 'Private');

  return (
    <PartnerPortalShell title="Shortlisted Candidates" subtitle="Saved and shortlisted students across discovery">
      <div className="space-y-8">
        <section className="space-y-4">
          <h2 className="text-base font-semibold text-[#102A43]">Shortlisted ({shortlisted.length})</h2>
          {shortlisted.length === 0 ? (
            <EmptyState
              icon={Star}
              title="No shortlisted candidates yet"
              description="Star students from Discover Students to build your shortlist."
              actionLabel="Discover Students"
              onAction={() => navigate('/partner/discover')}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {shortlisted.map((s) => (
                <div key={s.id} className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-[#102A43]">{s.name}</h3>
                    <p className="text-xs text-[#15966B]">{s.headline}</p>
                    <p className="text-xs text-[#64748B] mt-1">{s.institution} · {s.skills.slice(0, 4).join(', ')}</p>
                  </div>
                  <div className="flex gap-2 pt-2 border-t border-[#E2E8F0]">
                    <Button variant="primary" size="sm" onClick={() => { startOrGetDirectConversation(s.id, s.name); navigate('/partner/messages'); }}>Message</Button>
                    <Button variant="outline" size="sm" onClick={() => toggleShortlistCandidate(s.id)}>Remove</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {savedOnly.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-base font-semibold text-[#102A43]">Saved Profiles ({savedOnly.length})</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedOnly.map((s) => (
                <div key={s.id} className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-[#102A43]">{s.name}</h3>
                    <p className="text-xs text-[#64748B]">{s.institution} · {s.department}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="navy" size="sm" onClick={() => toggleShortlistCandidate(s.id)}>Shortlist</Button>
                    <Button variant="ghost" size="sm" onClick={() => toggleSaveCandidate(s.id)}>Remove</Button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </PartnerPortalShell>
  );
}

// 11. Messages
export function PartnerMessagesPage() {
  return (
    <PartnerPortalShell title="Messages" subtitle="Direct threads with students and project teams">
      <MessagingView />
    </PartnerPortalShell>
  );
}

// 12. Collaboration Requests
export function PartnerRequestsPage() {
  const { state, currentPartner, respondConnection, startOrGetDirectConversation } = usePortal();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const mine = state.connections.filter((c) => c.fromId === currentPartner?.id || c.toId === currentPartner?.id);

  return (
    <PartnerPortalShell title="Collaboration Requests" subtitle="Track sent invitations and incoming student requests">
      {mine.length === 0 ? (
        <EmptyState icon={Handshake} title="No requests yet" description="Send an invitation from Discover Students to start connecting." />
      ) : (
        <div className="space-y-3">
          {mine.map((c) => {
            const incoming = c.toId === currentPartner?.id;
            const otherId = incoming ? c.fromId : c.toId;
            const otherName = incoming ? c.fromName : c.toName;
            return (
              <div key={c.id} className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#102A43]">
                    {incoming ? `From ${c.fromName}` : `To ${c.toName}`} · <span className="font-normal text-[#15966B]">{c.kind}</span>
                  </p>
                  {c.opportunityTitle && <p className="text-xs font-medium text-[#102A43]">Role / Project: {c.opportunityTitle}</p>}
                  <p className="text-xs text-[#64748B]">{c.note}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span className="font-mono text-[11px] font-semibold text-[#102A43]">{c.status}</span>
                  {incoming && c.status === 'Pending' && (
                    <>
                      <Button variant="primary" size="sm" onClick={() => { respondConnection(c.id, 'Accepted'); addToast({ type: 'success', title: 'Request accepted' }); }}>Accept</Button>
                      <Button variant="outline" size="sm" onClick={() => respondConnection(c.id, 'Declined')}>Decline</Button>
                    </>
                  )}
                  <Button variant="ghost" size="sm" onClick={() => { startOrGetDirectConversation(otherId, otherName); navigate('/partner/messages'); }}>Message</Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </PartnerPortalShell>
  );
}

// 13. Notifications
export function PartnerNotificationsPage() {
  const { portalNotifications, markNotificationRead, markAllNotificationsRead } = usePortal();
  const navigate = useNavigate();

  return (
    <PartnerPortalShell
      title="Notifications"
      subtitle="Applications, team interests, messages, and connection responses"
      action={
        <Button variant="outline" size="sm" onClick={markAllNotificationsRead}>
          Mark all read
        </Button>
      }
    >
      {portalNotifications.length === 0 ? (
        <EmptyState icon={Bell} title="You're all caught up" description="Updates from students and teams will appear here." />
      ) : (
        <div className="bg-white border border-[#E2E8F0] rounded-xl divide-y divide-[#E2E8F0]">
          {portalNotifications.map((n) => (
            <div key={n.id} className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${n.read ? 'opacity-75' : 'bg-[#F6F8FA]/50'}`}>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#102A43] flex items-center gap-2">
                  {!n.read && <span className="h-2 w-2 rounded-full bg-[#15966B]" />}
                  {n.title}
                </p>
                <p className="text-xs text-[#64748B] mt-0.5">{n.description} · {n.timestamp}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  markNotificationRead(n.id);
                  navigate(n.linkTo);
                }}
              >
                Open
              </Button>
            </div>
          ))}
        </div>
      )}
    </PartnerPortalShell>
  );
}

// 14. Settings
export function PartnerSettingsPage() {
  const { state, currentPartner, loginPortalAccount, resetPortalData } = usePortal();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <PartnerPortalShell title="Settings" subtitle="Switch demo partner accounts and manage local storage">
      <div className="space-y-6 max-w-4xl">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#102A43]">Switch Business / Partner Demo Account</h2>
          <div className="divide-y divide-[#E2E8F0]">
            {state.partners.map((p) => (
              <div key={p.id} className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[#102A43]">{p.organizationName}</p>
                  <p className="text-xs text-[#64748B]">{p.orgType} · {p.verificationStatus}</p>
                </div>
                <Button
                  variant={p.id === currentPartner?.id ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => {
                    loginPortalAccount(p.id);
                    addToast({ type: 'success', title: `Switched to ${p.organizationName}` });
                  }}
                >
                  {p.id === currentPartner?.id ? 'Active' : 'Switch'}
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-3">
          <h2 className="text-base font-semibold text-[#102A43]">Shared Governance &amp; Safety Tools</h2>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/trust-safety" className="px-3 py-2 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-[#102A43] hover:bg-[#F6F8FA]">Trust &amp; Safety Centre</Link>
            <Link to="/idea-protection" className="px-3 py-2 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-[#102A43] hover:bg-[#F6F8FA]">Idea Protection</Link>
            <Link to="/login" className="px-3 py-2 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-[#102A43] hover:bg-[#F6F8FA]">Admin Governance Login</Link>
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[#102A43]">Reset Two-Portal Demo Data</h2>
            <p className="text-xs text-[#64748B]">Restores seeded students, partners, internships, jobs, briefs, and messages.</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setConfirmReset(true)}>
            <RotateCcw className="h-3.5 w-3.5" /> Reset Data
          </Button>
        </div>
      </div>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset Portal Demo Data?" size="md">
        <div className="space-y-4">
          <p className="text-xs text-[#64748B]">All local edits in both portals will be cleared and replaced with the original sample dataset.</p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setConfirmReset(false)}>Cancel</Button>
            <Button
              variant="navy"
              size="sm"
              onClick={() => {
                resetPortalData();
                setConfirmReset(false);
                addToast({ type: 'success', title: 'Portal demo data reset' });
                navigate('/portal/partner/auth');
              }}
            >
              Confirm Reset
            </Button>
          </div>
        </div>
      </Modal>
    </PartnerPortalShell>
  );
}
