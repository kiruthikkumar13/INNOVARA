import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  ExternalLink,
  FileText,
  GraduationCap,
  MessageSquare,
  Plus,
  Send,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';
import { PartnerPortalShell } from '../../components/portal/PartnerPortalShell';
import { Button } from '../../components/ui/Button';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormControls';
import { Modal } from '../../components/ui/Modal';
import { SearchBar } from '../../components/ui/SearchBar';
import { EmptyState } from '../../components/ui/EmptyState';
import { usePortal } from '../../context/PortalContext';
import { useToast } from '../../context/ToastContext';
import {
  ConnectionKind,
  PARTNER_ORG_TYPES,
  PartnerOrgType,
  PortalOpportunity,
  PortalStudentProfile,
} from '../../types/portal';

const splitList = (raw: string) =>
  raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

// 1. Overview
export function PartnerOverviewPage() {
  const { state, currentPartner, unreadNotifications } = usePortal();
  const navigate = useNavigate();

  const myOpps = state.opportunities.filter((o) => o.partnerId === currentPartner?.id);
  const myApps = state.applications.filter((a) => a.partnerId === currentPartner?.id);
  const myBriefs = state.briefs.filter((b) => b.partnerId === currentPartner?.id);
  const myBriefInterests = state.briefInterests.filter((i) => i.partnerId === currentPartner?.id);
  const shortlisted = currentPartner
    ? state.shortlistedStudentIdsByPartner[currentPartner.id] ?? []
    : [];
  const visibleStudents = state.students.filter((s) => s.visibility !== 'Private');

  return (
    <PartnerPortalShell
      title="Partner Overview"
      subtitle={currentPartner?.organizationName}
      action={
        <Button variant="primary" size="sm" onClick={() => navigate('/partner/post-internship')}>
          <Plus className="h-3.5 w-3.5" /> Post Internship
        </Button>
      }
    >
      <div className="space-y-6">
        <div className="rounded-xl bg-[#0B1F33] text-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-mono text-[11px] text-[#EAB308] uppercase tracking-wide">
              {currentPartner?.orgType} · Verification: {currentPartner?.verificationStatus}
            </p>
            <h2 className="text-xl font-bold">Welcome, {currentPartner?.organizationName}</h2>
            <p className="text-sm text-white/75 max-w-2xl">
              Discover {visibleStudents.length} student profiles, manage {myApps.length} incoming applications, and publish project briefs for student teams. All records are local demo data.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Button variant="primary" size="sm" onClick={() => navigate('/partner/discover')}>
              Discover Students
            </Button>
            <Button variant="outline" size="sm" className="!border-white/30 !text-white hover:!bg-white/10" onClick={() => navigate('/partner/teams')}>
              Find Project Teams
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Open Listings', value: myOpps.length, sub: 'Internships & jobs', to: '/partner/post-internship' },
            { label: 'Applications', value: myApps.length, sub: `${myBriefInterests.length} team brief interests`, to: '/partner/applications' },
            { label: 'Shortlisted', value: shortlisted.length, sub: 'Saved candidates', to: '/partner/shortlisted' },
            { label: 'Unread Alerts', value: unreadNotifications, sub: `${myBriefs.length} project briefs`, to: '/partner/notifications' },
          ].map((kpi) => (
            <Link key={kpi.label} to={kpi.to} className="bg-white border border-[#E2E8F0] rounded-xl p-5 hover:border-[#102A43] transition-colors">
              <p className="text-xs font-medium text-[#64748B]">{kpi.label}</p>
              <p className="mt-2 font-mono text-2xl font-bold text-[#102A43] tabular-nums">{kpi.value}</p>
              <p className="mt-1 text-xs text-[#15966B]">{kpi.sub}</p>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#102A43]">Recent Candidate Applications</h3>
              <Link to="/partner/applications" className="text-xs font-semibold text-[#15966B] hover:underline">Manage all</Link>
            </div>
            {myApps.length === 0 ? (
              <p className="text-xs text-[#64748B]">No applications received for your listings yet. Post an internship or job to attract students.</p>
            ) : (
              <div className="divide-y divide-[#E2E8F0]">
                {myApps.slice(0, 4).map((a) => (
                  <div key={a.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#102A43] truncate">{a.studentName}</p>
                      <p className="text-xs text-[#64748B] truncate">{a.opportunityTitle} · {a.studentInstitution}</p>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-[#15966B] shrink-0">{a.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#102A43]">Partner Project Brief Activity</h3>
              <Link to="/partner/teams" className="text-xs font-semibold text-[#15966B] hover:underline">Open briefs</Link>
            </div>
            {myBriefs.length === 0 ? (
              <div className="space-y-2">
                <p className="text-xs text-[#64748B]">No active project briefs published yet.</p>
                <Button variant="outline" size="sm" onClick={() => navigate('/partner/teams')}>
                  Publish First Brief <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            ) : (
              <div className="divide-y divide-[#E2E8F0]">
                {myBriefs.map((b) => {
                  const count = myBriefInterests.filter((i) => i.briefId === b.id).length;
                  return (
                    <div key={b.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#102A43] truncate">{b.title}</p>
                        <p className="text-xs text-[#64748B] truncate">{b.duration} · {b.studentsRequired} student(s)</p>
                      </div>
                      <span className="font-mono text-[11px] text-[#102A43] shrink-0">{count} interest(s)</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </PartnerPortalShell>
  );
}

// 2. Organization Profile
export function PartnerOrgProfilePage() {
  const { currentPartner, updatePartnerProfile } = usePortal();
  const { addToast } = useToast();

  const [form, setForm] = useState({
    organizationName: currentPartner?.organizationName ?? '',
    contactName: currentPartner?.contactName ?? '',
    orgType: (currentPartner?.orgType ?? 'Companies') as PartnerOrgType,
    industry: currentPartner?.industry ?? '',
    website: currentPartner?.website ?? '',
    location: currentPartner?.location ?? '',
    description: currentPartner?.description ?? '',
    areasOfInterest: currentPartner?.areasOfInterest.join(', ') ?? '',
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = updatePartnerProfile({
      organizationName: form.organizationName.trim(),
      contactName: form.contactName.trim(),
      orgType: form.orgType,
      industry: form.industry.trim(),
      website: form.website.trim() || undefined,
      location: form.location.trim(),
      description: form.description.trim(),
      areasOfInterest: splitList(form.areasOfInterest),
    });
    if (ok) {
      addToast({
        type: 'success',
        title: 'Organization profile saved',
        description: 'Verification status remains governed by Trust & Safety.',
      });
    }
  };

  return (
    <PartnerPortalShell title="Organization Profile" subtitle="Public business & recruiter identity">
      <div className="space-y-5 max-w-4xl">
        <div className="rounded-xl bg-white border border-[#E2E8F0] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-[#15966B] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#102A43]">
                Simulated Verification Status:{' '}
                <span className="text-[#15966B]">{currentPartner?.verificationStatus}</span>
              </p>
              <p className="text-xs text-[#64748B] mt-0.5">
                Organizations cannot self-verify. Submit a simulated verification request through the Trust &amp; Safety Centre.
              </p>
            </div>
          </div>
          <Link to="/trust-safety" className="text-xs font-semibold text-[#102A43] border border-[#E2E8F0] rounded-lg px-3 py-2 hover:bg-[#F6F8FA] shrink-0">
            Open Trust &amp; Safety
          </Link>
        </div>

        <form onSubmit={handleSave} className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField id="po-name" label="Organization name" required value={form.organizationName} onChange={(e) => setForm({ ...form, organizationName: e.target.value })} />
            <InputField id="po-contact" label="Primary contact name" required value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} />
            <SelectField
              id="po-type"
              label="Organization category"
              value={form.orgType}
              onChange={(e) => setForm({ ...form, orgType: e.target.value as PartnerOrgType })}
              options={PARTNER_ORG_TYPES.map((t) => ({ value: t, label: t }))}
            />
            <InputField id="po-industry" label="Industry" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} />
            <InputField id="po-site" label="Website URL" placeholder="https://..." value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
            <InputField id="po-loc" label="Location / mode" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </div>
          <TextareaField id="po-desc" label="Organization description" rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <InputField id="po-areas" label="Areas of interest (comma-separated)" value={form.areasOfInterest} onChange={(e) => setForm({ ...form, areasOfInterest: e.target.value })} />
          <Button variant="navy" type="submit">Save Organization Profile</Button>
        </form>
      </div>
    </PartnerPortalShell>
  );
}

// 3. Discover Students (respects privacy: hides visibility === 'Private')
export function PartnerDiscoverStudentsPage() {
  const {
    state,
    currentPartner,
    toggleSaveCandidate,
    toggleShortlistCandidate,
    sendConnection,
    startOrGetDirectConversation,
  } = usePortal();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [skillFilter, setSkillFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [yearFilter, setYearFilter] = useState('All');
  const [viewing, setViewing] = useState<PortalStudentProfile | null>(null);
  const [inviteTarget, setInviteTarget] = useState<PortalStudentProfile | null>(null);
  const [inviteKind, setInviteKind] = useState<ConnectionKind>('Partner Connection');
  const [inviteNote, setInviteNote] = useState('');
  const [inviteOpp, setInviteOpp] = useState('');

  const discoverable = useMemo(
    () => state.students.filter((s) => s.visibility !== 'Private'),
    [state.students],
  );

  const skillOptions = useMemo(() => {
    const set = new Set<string>();
    discoverable.forEach((s) => s.skills.forEach((sk) => set.add(sk)));
    return ['All', ...Array.from(set).sort()];
  }, [discoverable]);

  const deptOptions = useMemo(
    () => ['All', ...Array.from(new Set(discoverable.map((s) => s.department))).sort()],
    [discoverable],
  );

  const yearOptions = useMemo(
    () => ['All', ...Array.from(new Set(discoverable.map((s) => s.yearOfStudy))).sort()],
    [discoverable],
  );

  const savedIds = currentPartner ? state.savedStudentIdsByPartner[currentPartner.id] ?? [] : [];
  const shortlistedIds = currentPartner ? state.shortlistedStudentIdsByPartner[currentPartner.id] ?? [] : [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return discoverable.filter((s) => {
      if (skillFilter !== 'All' && !s.skills.includes(skillFilter)) return false;
      if (deptFilter !== 'All' && s.department !== deptFilter) return false;
      if (yearFilter !== 'All' && s.yearOfStudy !== yearFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.headline.toLowerCase().includes(q) ||
        s.institution.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q) ||
        s.skills.some((sk) => sk.toLowerCase().includes(q)) ||
        s.languages.some((l) => l.toLowerCase().includes(q))
      );
    });
  }, [discoverable, query, skillFilter, deptFilter, yearFilter]);

  const handleMessage = (s: PortalStudentProfile) => {
    startOrGetDirectConversation(s.id, s.name);
    navigate('/partner/messages');
  };

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteTarget || !inviteNote.trim()) return;
    sendConnection({
      toId: inviteTarget.id,
      toName: inviteTarget.name,
      toPortal: 'STUDENT',
      kind: inviteKind,
      note: inviteNote,
      opportunityTitle: inviteOpp.trim() || undefined,
    });
    addToast({ type: 'success', title: `${inviteKind} sent`, description: `Notification delivered to ${inviteTarget.name}.` });
    setInviteTarget(null);
    setInviteNote('');
    setInviteOpp('');
  };

  return (
    <PartnerPortalShell title="Discover Students" subtitle="Search skills, departments, and portfolios (private profiles hidden)">
      <div className="space-y-6">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <SearchBar value={query} onChange={setQuery} placeholder="Search name, skill (e.g. AI/ML), university..." />
          <select value={skillFilter} onChange={(e) => setSkillFilter(e.target.value)} className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm bg-white min-h-[42px]">
            {skillOptions.map((sk) => <option key={sk} value={sk}>{sk === 'All' ? 'All skills' : sk}</option>)}
          </select>
          <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm bg-white min-h-[42px]">
            {deptOptions.map((d) => <option key={d} value={d}>{d === 'All' ? 'All departments' : d}</option>)}
          </select>
          <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm bg-white min-h-[42px]">
            {yearOptions.map((y) => <option key={y} value={y}>{y === 'All' ? 'All years' : y}</option>)}
          </select>
        </div>

        <p className="text-xs text-[#64748B]">
          Showing {filtered.length} discoverable student{filtered.length === 1 ? '' : 's'} with Public or Partners Only visibility.
        </p>

        {filtered.length === 0 ? (
          <EmptyState icon={Users} title="No matching students" description="Adjust your skill, department, or search filters." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map((s) => {
              const portfolioCount = state.portfolios.filter((p) => p.studentId === s.id).length;
              const isSaved = savedIds.includes(s.id);
              const isShortlisted = shortlistedIds.includes(s.id);
              return (
                <div key={s.id} className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold text-[#102A43] truncate">{s.name}</h3>
                        <p className="text-xs text-[#15966B] font-medium truncate">{s.headline}</p>
                        <p className="text-xs text-[#64748B] truncate mt-0.5">{s.institution} · {s.department} ({s.yearOfStudy})</p>
                      </div>
                      <span className="font-mono text-[10px] text-[#64748B] shrink-0">{s.visibility}</span>
                    </div>
                    <p className="text-xs text-[#172B3A] leading-relaxed line-clamp-2">{s.bio}</p>
                    <p className="text-xs text-[#64748B]"><strong className="text-[#102A43]">Skills:</strong> {s.skills.join(', ')}</p>
                    <p className="text-xs text-[#64748B]"><strong className="text-[#102A43]">Availability:</strong> {s.availability} · {portfolioCount} portfolio project(s)</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#E2E8F0]">
                    <Button variant="outline" size="sm" onClick={() => setViewing(s)}>View Profile</Button>
                    <Button variant="navy" size="sm" onClick={() => { setInviteTarget(s); setInviteKind('Job Invitation'); }}>
                      <Send className="h-3.5 w-3.5" /> Invite
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleMessage(s)}>
                      <MessageSquare className="h-3.5 w-3.5" /> Message
                    </Button>
                    <button
                      type="button"
                      onClick={() => {
                        toggleSaveCandidate(s.id);
                        addToast({ type: 'success', title: isSaved ? 'Removed from saved' : 'Candidate saved', description: s.name });
                      }}
                      className={`p-2 rounded-lg border cursor-pointer ${isSaved ? 'border-[#15966B] text-[#15966B] bg-[#15966B]/5' : 'border-[#E2E8F0] text-[#64748B] hover:text-[#102A43]'}`}
                      title={isSaved ? 'Remove saved' : 'Save candidate'}
                    >
                      <Bookmark className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        toggleShortlistCandidate(s.id);
                        addToast({ type: 'success', title: isShortlisted ? 'Removed from shortlist' : 'Added to shortlist', description: s.name });
                      }}
                      className={`p-2 rounded-lg border cursor-pointer ${isShortlisted ? 'border-[#EAB308] text-[#B45309] bg-[#EAB308]/10' : 'border-[#E2E8F0] text-[#64748B] hover:text-[#102A43]'}`}
                      title={isShortlisted ? 'Remove shortlist' : 'Shortlist candidate'}
                    >
                      <Star className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Student profile & portfolio modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing?.name ?? ''}
        subtitle={viewing ? `${viewing.institution} · ${viewing.department} · ${viewing.yearOfStudy}` : ''}
        size="lg"
      >
        {viewing && (
          <div className="space-y-5 text-sm">
            <p className="text-xs text-[#172B3A] leading-relaxed">{viewing.bio}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#F6F8FA] border border-[#E2E8F0] rounded-lg p-4 text-xs">
              <div><strong>Skills:</strong> {viewing.skills.join(', ')}</div>
              <div><strong>Languages:</strong> {viewing.languages.join(', ') || '—'}</div>
              <div><strong>Availability:</strong> {viewing.availability}</div>
              <div><strong>Visibility:</strong> {viewing.visibility}</div>
              {viewing.resumeMeta && (
                <div className="sm:col-span-2 flex items-center gap-1.5 text-[#102A43]">
                  <FileText className="h-3.5 w-3.5 text-[#15966B]" />
                  <span>Resume metadata: {viewing.resumeMeta.fileName} ({viewing.resumeMeta.sizeLabel})</span>
                </div>
              )}
            </div>
            {(viewing.githubUrl || viewing.linkedinUrl || viewing.portfolioUrl) && (
              <div className="flex flex-wrap gap-3 text-xs">
                {viewing.githubUrl && <a href={viewing.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-[#102A43] hover:underline"><ExternalLink className="h-3 w-3" /> GitHub</a>}
                {viewing.linkedinUrl && <a href={viewing.linkedinUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-[#102A43] hover:underline"><ExternalLink className="h-3 w-3" /> LinkedIn</a>}
                {viewing.portfolioUrl && <a href={viewing.portfolioUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-[#15966B] hover:underline"><ExternalLink className="h-3 w-3" /> Portfolio</a>}
              </div>
            )}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">Portfolio Projects</h4>
              {state.portfolios.filter((p) => p.studentId === viewing.id).length === 0 ? (
                <p className="text-xs text-[#64748B]">No public portfolio entries uploaded yet.</p>
              ) : (
                state.portfolios
                  .filter((p) => p.studentId === viewing.id)
                  .map((p) => (
                    <div key={p.id} className="border border-[#E2E8F0] rounded-lg p-3.5 space-y-1 text-xs">
                      <p className="font-semibold text-[#102A43]">{p.title} <span className="font-normal text-[#15966B]">· {p.stage}</span></p>
                      <p className="text-[#64748B]">{p.description}</p>
                      <p className="font-mono text-[11px] text-[#64748B]">{p.technologies.join(' · ')}</p>
                    </div>
                  ))
              )}
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
              <Button variant="outline" size="sm" onClick={() => handleMessage(viewing)}>Message Student</Button>
              <Button variant="navy" size="sm" onClick={() => { setInviteTarget(viewing); setViewing(null); }}>Send Invitation</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Send Invitation Modal */}
      <Modal
        open={Boolean(inviteTarget)}
        onClose={() => setInviteTarget(null)}
        title={`Invite ${inviteTarget?.name ?? ''}`}
        subtitle="Creates a connection request and notifies the student"
        size="md"
      >
        <form onSubmit={handleSendInvite} className="space-y-4">
          <SelectField
            id="inv-kind"
            label="Invitation type"
            value={inviteKind}
            onChange={(e) => setInviteKind(e.target.value as ConnectionKind)}
            options={[
              { value: 'Partner Connection', label: 'Partner Connection' },
              { value: 'Job Invitation', label: 'Job Invitation' },
              { value: 'Interview Invitation', label: 'Interview Invitation' },
              { value: 'Collaboration Invitation', label: 'Collaboration Invitation' },
              { value: 'Hiring Interest', label: 'Hiring Interest' },
            ]}
          />
          <InputField id="inv-opp" label="Related role or project (optional)" placeholder="e.g. Applied AI Research Intern" value={inviteOpp} onChange={(e) => setInviteOpp(e.target.value)} />
          <TextareaField id="inv-note" label="Message" required rows={4} placeholder="Share why you'd like to connect and proposed next steps..." value={inviteNote} onChange={(e) => setInviteNote(e.target.value)} />
          <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
            <Button variant="outline" size="sm" type="button" onClick={() => setInviteTarget(null)}>Cancel</Button>
            <Button variant="navy" size="sm" type="submit">Send Invitation</Button>
          </div>
        </form>
      </Modal>
    </PartnerPortalShell>
  );
}

// 4. Student Portfolios Browser
export function PartnerPortfoliosPage() {
  const { state, startOrGetDirectConversation } = usePortal();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [techFilter, setTechFilter] = useState('All');

  const publicStudentIds = useMemo(
    () => new Set(state.students.filter((s) => s.visibility !== 'Private').map((s) => s.id)),
    [state.students],
  );

  const visiblePortfolios = useMemo(
    () => state.portfolios.filter((p) => publicStudentIds.has(p.studentId)),
    [publicStudentIds, state.portfolios],
  );

  const techs = useMemo(() => {
    const set = new Set<string>();
    visiblePortfolios.forEach((p) => p.technologies.forEach((t) => set.add(t)));
    return ['All', ...Array.from(set).sort()];
  }, [visiblePortfolios]);

  const filtered = visiblePortfolios.filter((p) => {
    if (techFilter !== 'All' && !p.technologies.includes(techFilter)) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.studentName.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.technologies.some((t) => t.toLowerCase().includes(q))
    );
  });

  return (
    <PartnerPortalShell title="Student Portfolios" subtitle="Explore verified-visibility builds, demos, and technical repos">
      <div className="space-y-6">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <SearchBar value={query} onChange={setQuery} placeholder="Search projects, students, or tech stack..." />
          <select value={techFilter} onChange={(e) => setTechFilter(e.target.value)} className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm bg-white min-h-[42px]">
            {techs.map((t) => <option key={t} value={t}>{t === 'All' ? 'All technologies' : t}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((p) => (
            <div key={p.id} className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-[#102A43]">{p.title}</h3>
                    <p className="text-xs text-[#64748B]">{p.studentName} · {p.institution}</p>
                  </div>
                  <span className="font-mono text-[11px] text-[#15966B] shrink-0">{p.stage}</span>
                </div>
                <p className="text-xs text-[#172B3A] leading-relaxed">{p.description}</p>
                <p className="text-xs text-[#64748B]"><strong className="text-[#102A43]">Stack:</strong> {p.technologies.join(', ')} · {p.contributionType}</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E2E8F0]">
                <div className="flex items-center gap-3 text-xs">
                  {p.githubUrl && <a href={p.githubUrl} target="_blank" rel="noreferrer" className="font-semibold text-[#102A43] hover:underline">GitHub</a>}
                  {p.liveDemoUrl && <a href={p.liveDemoUrl} target="_blank" rel="noreferrer" className="font-semibold text-[#15966B] hover:underline">Live Demo</a>}
                </div>
                <Button variant="outline" size="sm" onClick={() => { startOrGetDirectConversation(p.studentId, p.studentName); navigate('/partner/messages'); }}>
                  Contact Student
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </PartnerPortalShell>
  );
}

// 5 & 6. Post Internship / Post Jobs
export function PartnerPostOpportunityPage({ kind }: { kind: 'Internship' | 'Job' }) {
  const { state, currentPartner, postPortalOpportunity } = usePortal();
  const { addToast } = useToast();

  const myOpps = state.opportunities.filter((o) => o.partnerId === currentPartner?.id && o.kind === kind);

  const [form, setForm] = useState({
    title: '',
    industry: currentPartner?.industry ?? 'Software',
    description: '',
    responsibilities: '',
    requiredSkills: '',
    eligibility: kind === 'Internship' ? 'Undergraduate / Master’s students' : 'Graduating seniors or recent graduates',
    preferredDepartments: 'Computer Science, Data Science',
    duration: '12 weeks',
    isPaid: true,
    compensation: '',
    employmentType: (kind === 'Internship' ? 'Internship' : 'Full-time') as PortalOpportunity['employmentType'],
    workMode: 'Remote' as PortalOpportunity['workMode'],
    location: 'Remote / Hybrid',
    experienceLevel: (kind === 'Internship' ? 'Student / Fresher' : 'Entry Level') as PortalOpportunity['experienceLevel'],
    openings: 1,
    deadline: '2027-03-31',
    selectionProcess: 'Portfolio review → technical conversation → final offer',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) return;
    const ok = postPortalOpportunity({
      kind,
      title: form.title.trim(),
      industry: form.industry.trim(),
      description: form.description.trim(),
      responsibilities: form.responsibilities.trim() || 'Collaborate closely with mentor team.',
      requiredSkills: splitList(form.requiredSkills),
      eligibility: form.eligibility.trim(),
      preferredDepartments: splitList(form.preferredDepartments),
      duration: kind === 'Internship' ? form.duration.trim() : undefined,
      isPaid: form.isPaid,
      compensation: form.compensation.trim() || (form.isPaid ? 'Competitive (sample)' : 'Unpaid / Credit'),
      employmentType: form.employmentType,
      workMode: form.workMode,
      location: form.location.trim(),
      experienceLevel: form.experienceLevel,
      openings: Math.max(1, Number(form.openings) || 1),
      deadline: form.deadline,
      selectionProcess: form.selectionProcess.trim(),
    });
    if (ok) {
      addToast({ type: 'success', title: `${kind} published`, description: 'Students in the Student Portal have been notified.' });
      setForm({ ...form, title: '', description: '', responsibilities: '', requiredSkills: '', compensation: '' });
    }
  };

  return (
    <PartnerPortalShell title={kind === 'Internship' ? 'Post Internship' : 'Post Jobs'} subtitle={`Publish a clearly labelled sample ${kind.toLowerCase()} to the Student Portal`}>
      <div className="space-y-8">
        <form onSubmit={handleSubmit} className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField id="op-title" label={`${kind} title`} required placeholder={kind === 'Internship' ? 'Applied AI Research Intern' : 'Junior Full-Stack Developer'} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <InputField id="op-ind" label="Industry" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} />
            <SelectField
              id="op-mode"
              label="Work mode"
              value={form.workMode}
              onChange={(e) => setForm({ ...form, workMode: e.target.value as PortalOpportunity['workMode'] })}
              options={[
                { value: 'Remote', label: 'Remote' },
                { value: 'Hybrid', label: 'Hybrid' },
                { value: 'On-site', label: 'On-site' },
              ]}
            />
            <InputField id="op-loc" label="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            <SelectField
              id="op-emp"
              label="Employment type"
              value={form.employmentType}
              onChange={(e) => setForm({ ...form, employmentType: e.target.value as PortalOpportunity['employmentType'] })}
              options={[
                { value: 'Internship', label: 'Internship' },
                { value: 'Full-time', label: 'Full-time' },
                { value: 'Part-time', label: 'Part-time' },
                { value: 'Contract', label: 'Contract' },
                { value: 'Project-based', label: 'Project-based' },
              ]}
            />
            <SelectField
              id="op-exp"
              label="Experience level"
              value={form.experienceLevel}
              onChange={(e) => setForm({ ...form, experienceLevel: e.target.value as PortalOpportunity['experienceLevel'] })}
              options={[
                { value: 'Student / Fresher', label: 'Student / Fresher' },
                { value: 'Entry Level', label: 'Entry Level' },
                { value: '1-2 Years', label: '1-2 Years' },
              ]}
            />
            {kind === 'Internship' && (
              <InputField id="op-dur" label="Duration" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
            )}
            <InputField id="op-comp" label="Compensation / stipend" placeholder="e.g. $1,800/month (sample)" value={form.compensation} onChange={(e) => setForm({ ...form, compensation: e.target.value })} />
            <InputField id="op-open" label="Openings" type="number" min={1} value={String(form.openings)} onChange={(e) => setForm({ ...form, openings: Number(e.target.value) })} />
            <InputField id="op-dead" label="Application deadline" type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-[#172B3A] cursor-pointer">
            <input type="checkbox" checked={form.isPaid} onChange={(e) => setForm({ ...form, isPaid: e.target.checked })} className="h-4 w-4 accent-[#15966B]" />
            Paid opportunity
          </label>
          <TextareaField id="op-desc" label="Role description" required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <TextareaField id="op-resp" label="Responsibilities" rows={2} value={form.responsibilities} onChange={(e) => setForm({ ...form, responsibilities: e.target.value })} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField id="op-skills" label="Required skills (comma-separated)" required placeholder="Python, React, SQL" value={form.requiredSkills} onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })} />
            <InputField id="op-depts" label="Preferred departments (comma-separated)" value={form.preferredDepartments} onChange={(e) => setForm({ ...form, preferredDepartments: e.target.value })} />
            <InputField id="op-elig" label="Eligibility criteria" value={form.eligibility} onChange={(e) => setForm({ ...form, eligibility: e.target.value })} />
            <InputField id="op-proc" label="Selection process" value={form.selectionProcess} onChange={(e) => setForm({ ...form, selectionProcess: e.target.value })} />
          </div>
          <Button variant="primary" type="submit">Publish {kind}</Button>
        </form>

        <div className="space-y-4">
          <h2 className="text-base font-semibold text-[#102A43]">Your Published {kind}s ({myOpps.length})</h2>
          {myOpps.length === 0 ? (
            <EmptyState icon={GraduationCap} title={`No ${kind.toLowerCase()}s posted yet`} description={`Publish your first ${kind.toLowerCase()} above to receive applications from students.`} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myOpps.map((o) => {
                const count = state.applications.filter((a) => a.opportunityId === o.id).length;
                return (
                  <div key={o.id} className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#102A43]">{o.title}</h3>
                      <span className="font-mono text-[11px] text-[#15966B] shrink-0">{count} applicant(s)</span>
                    </div>
                    <p className="text-xs text-[#64748B]">{o.workMode} · {o.compensation} · Due {o.deadline}</p>
                    <p className="text-xs text-[#172B3A] line-clamp-2">{o.description}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </PartnerPortalShell>
  );
}

// 7. Find Project Teams & Project Briefs (Demo 5)
export function PartnerTeamsPage() {
  const { state, currentPartner, publishProjectBrief, reviewBriefInterest, startOrGetDirectConversation } = usePortal();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const myBriefs = state.briefs.filter((b) => b.partnerId === currentPartner?.id);
  const myInterests = state.briefInterests.filter((i) => i.partnerId === currentPartner?.id);

  const [form, setForm] = useState({
    title: '',
    description: '',
    technologies: '',
    skills: '',
    deliverables: '',
    duration: '8 weeks',
    collaborationType: 'Guided Industry Capstone',
    compensation: 'Mentorship & stipend (sample)',
    studentsRequired: 3,
  });

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) return;
    publishProjectBrief({
      title: form.title.trim(),
      description: form.description.trim(),
      technologies: splitList(form.technologies),
      skills: splitList(form.skills),
      deliverables: form.deliverables.trim() || 'Working prototype + demo walkthrough',
      duration: form.duration.trim(),
      collaborationType: form.collaborationType.trim(),
      compensation: form.compensation.trim(),
      studentsRequired: Math.max(1, Number(form.studentsRequired) || 1),
    });
    addToast({ type: 'success', title: 'Project brief published', description: 'Student teams can now submit collaboration interest.' });
    setForm({ ...form, title: '', description: '', technologies: '', skills: '', deliverables: '' });
  };

  return (
    <PartnerPortalShell title="Find Project Teams" subtitle="Publish project briefs and invite student teams to collaborate">
      <div className="space-y-8">
        <form onSubmit={handlePublish} className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#102A43]">Publish Partner Project Requirement Brief</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField id="pb-title" label="Project title" required placeholder="e.g. Clinic Appointment SMS Prototype" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <InputField id="pb-dur" label="Duration" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
            <InputField id="pb-tech" label="Technologies (comma-separated)" placeholder="React, Node.js, PostgreSQL" value={form.technologies} onChange={(e) => setForm({ ...form, technologies: e.target.value })} />
            <InputField id="pb-skills" label="Skills needed (comma-separated)" placeholder="UI/UX, Backend API, QA" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} />
            <InputField id="pb-type" label="Collaboration type" value={form.collaborationType} onChange={(e) => setForm({ ...form, collaborationType: e.target.value })} />
            <InputField id="pb-comp" label="Compensation / recognition" value={form.compensation} onChange={(e) => setForm({ ...form, compensation: e.target.value })} />
            <InputField id="pb-req" label="Students required" type="number" min={1} value={String(form.studentsRequired)} onChange={(e) => setForm({ ...form, studentsRequired: Number(e.target.value) })} />
            <InputField id="pb-del" label="Expected deliverables" value={form.deliverables} onChange={(e) => setForm({ ...form, deliverables: e.target.value })} />
          </div>
          <TextareaField id="pb-desc" label="Project scope & context" required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Button variant="primary" type="submit">Publish Brief</Button>
        </form>

        {/* Incoming team interests */}
        <div className="space-y-4">
          <h2 className="text-base font-semibold text-[#102A43]">Student Team Interests ({myInterests.length})</h2>
          {myInterests.length === 0 ? (
            <p className="text-xs text-[#64748B]">No student teams have expressed interest in your briefs yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myInterests.map((item) => {
                const student = state.students.find((s) => s.id === item.studentId);
                return (
                  <div key={item.id} className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#102A43]">{item.teamName}</p>
                        <p className="text-xs text-[#64748B]">Brief: {item.briefTitle} · {item.createdAt}</p>
                      </div>
                      <span className="font-mono text-[11px] font-semibold text-[#15966B]">{item.status}</span>
                    </div>
                    <p className="text-xs text-[#172B3A] leading-relaxed">{item.message}</p>
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E2E8F0]">
                      {item.status === 'Pending' && (
                        <>
                          <Button variant="primary" size="sm" onClick={() => { reviewBriefInterest(item.id, 'Invited'); addToast({ type: 'success', title: 'Collaboration invite sent' }); }}>
                            Invite to Collaborate
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => { reviewBriefInterest(item.id, 'Declined'); addToast({ type: 'info', title: 'Interest declined' }); }}>
                            Decline
                          </Button>
                        </>
                      )}
                      {student && (
                        <Button variant="ghost" size="sm" onClick={() => { startOrGetDirectConversation(student.id, student.name); navigate('/partner/messages'); }}>
                          <MessageSquare className="h-3.5 w-3.5" /> Message Team
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* All published partner briefs */}
        <div className="space-y-4">
          <h2 className="text-base font-semibold text-[#102A43]">Your Published Briefs ({myBriefs.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myBriefs.map((b) => (
              <div key={b.id} className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-2">
                <h3 className="text-sm font-semibold text-[#102A43]">{b.title}</h3>
                <p className="text-xs text-[#64748B]">{b.duration} · {b.studentsRequired} student(s) · {b.compensation}</p>
                <p className="text-xs text-[#172B3A]">{b.description}</p>
                <p className="font-mono text-[11px] text-[#64748B]">{b.technologies.join(' · ')}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PartnerPortalShell>
  );
}
