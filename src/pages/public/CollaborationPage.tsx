import React, { useMemo, useState } from 'react';
import { Handshake, Users } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Button } from '../../components/ui/Button';
import { SearchBar } from '../../components/ui/SearchBar';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { InputField, TextareaField } from '../../components/ui/FormControls';
import { useAuth } from '../../context/AuthContext';
import { usePlatformData } from '../../context/PlatformDataContext';
import { useToast } from '../../context/ToastContext';
import {
  COLLABORATOR_DISCIPLINES,
  CollaborationPosting,
  CollaboratorDiscipline,
  NetworkMember,
} from '../../types';

export function CollaborationPage() {
  const { user } = useAuth();
  const { networkMembers, collaborations, requests, addRequest, updateRequestStatus } =
    usePlatformData();
  const { addToast } = useToast();

  const [tab, setTab] = useState<'directory' | 'roles' | 'invitations'>('directory');
  const [query, setQuery] = useState('');
  const [discipline, setDiscipline] = useState<'All' | CollaboratorDiscipline>('All');
  const [modeFilter, setModeFilter] = useState<'All' | CollaborationPosting['mode']>('All');

  const [inviteMember, setInviteMember] = useState<NetworkMember | null>(null);
  const [activeRole, setActiveRole] = useState<CollaborationPosting | null>(null);
  const [senderName, setSenderName] = useState(user?.name ?? '');
  const [senderEmail, setSenderEmail] = useState(user?.email ?? '');
  const [sharedProject, setSharedProject] = useState('');
  const [message, setMessage] = useState('');

  const filteredMembers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return networkMembers.filter((m) => {
      if (discipline !== 'All' && m.discipline !== discipline) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.headline.toLowerCase().includes(q) ||
        m.discipline.toLowerCase().includes(q) ||
        m.bio.toLowerCase().includes(q) ||
        m.skills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [networkMembers, query, discipline]);

  const filteredRoles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return collaborations.filter((c) => {
      if (modeFilter !== 'All' && c.mode !== modeFilter) return false;
      if (!q) return true;
      return (
        c.roleNeeded.toLowerCase().includes(q) ||
        c.projectTitle.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.skillsRequired.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [collaborations, query, modeFilter]);

  const collabRequests = requests.filter((r) =>
    ['Collaboration', 'Team Invitation', 'Mentorship'].includes(r.type),
  );

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteMember || !message.trim()) return;
    addRequest({
      targetTitle: `Invitation for ${inviteMember.name} (${inviteMember.discipline})`,
      sharedProject: sharedProject.trim() || undefined,
      senderName: senderName.trim() || user?.name || 'Demo Collaborator',
      senderRole: user?.role ?? 'student',
      senderEmail: senderEmail.trim() || user?.email || 'collab.demo@innovara.example',
      recipientName: inviteMember.name,
      type: 'Team Invitation',
      message: message.trim(),
    });
    addToast({
      type: 'success',
      title: 'Collaboration invitation sent',
      description: `Track status inside the Invitations tab for ${inviteMember.name}.`,
    });
    setMessage('');
    setSharedProject('');
    setInviteMember(null);
    setTab('invitations');
  };

  const handleApplyRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRole || !message.trim()) return;
    addRequest({
      targetTitle: `${activeRole.roleNeeded} — ${activeRole.projectTitle}`,
      sharedProject: activeRole.projectTitle,
      senderName: senderName.trim() || user?.name || 'Demo Collaborator',
      senderRole: user?.role ?? 'developer',
      senderEmail: senderEmail.trim() || user?.email || 'collab.demo@innovara.example',
      recipientName: activeRole.postedBy,
      type: 'Collaboration',
      message: message.trim(),
    });
    addToast({
      type: 'success',
      title: 'Collaboration request sent',
      description: `Recorded for ${activeRole.projectTitle}.`,
    });
    setMessage('');
    setActiveRole(null);
    setTab('invitations');
  };

  return (
    <PublicLayout>
      <section className="bg-white border-b border-[#E2E8F0] py-10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#15966B]">
                <Handshake className="h-4 w-4" aria-hidden="true" />
                <span>Collaboration Network · Sample Directory</span>
              </div>
              <h1 className="mt-2 text-3xl font-bold text-[#102A43] tracking-[-0.02em]">
                Connect Across Eight Disciplines
              </h1>
              <p className="mt-2 max-w-2xl text-[15px] text-[#64748B] leading-relaxed">
                Find developers, designers, researchers, engineers, mentors, manufacturers,
                business consultants, and domain specialists ready to collaborate on real ideas.
              </p>
            </div>
            <div
              role="tablist"
              aria-label="Collaboration network views"
              className="flex flex-wrap items-center gap-1 p-1 bg-[#F6F8FA] border border-[#E2E8F0] rounded-lg self-start"
            >
              {[
                { id: 'directory', label: `Specialists (${networkMembers.length})` },
                { id: 'roles', label: `Open Roles (${collaborations.length})` },
                { id: 'invitations', label: `Requests (${collabRequests.length})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  onClick={() => setTab(t.id as typeof tab)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    tab === t.id ? 'bg-white text-[#102A43] shadow-sm' : 'text-[#64748B] hover:text-[#102A43]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-6">
          {tab === 'directory' && (
            <>
              <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                <SearchBar
                  value={query}
                  onChange={setQuery}
                  placeholder="Search by skill, expertise, or name..."
                  className="md:col-span-7"
                />
                <div className="md:col-span-5">
                  <label htmlFor="cn-discipline" className="sr-only">
                    Expertise
                  </label>
                  <select
                    id="cn-discipline"
                    value={discipline}
                    onChange={(e) => setDiscipline(e.target.value as 'All' | CollaboratorDiscipline)}
                    className="w-full rounded-lg bg-white border border-[#E2E8F0] px-3 py-2.5 text-sm text-[#172B3A] min-h-[42px]"
                  >
                    <option value="All">All disciplines (8)</option>
                    {COLLABORATOR_DISCIPLINES.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {filteredMembers.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No specialists match your search"
                  description="Clear the skill query or select a different expertise filter."
                  actionLabel="Reset Filters"
                  onAction={() => {
                    setQuery('');
                    setDiscipline('All');
                  }}
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredMembers.map((member) => (
                    <article
                      key={member.id}
                      className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2.5">
                        <p className="text-xs font-medium text-[#15966B]">
                          {member.discipline} · {member.location}
                        </p>
                        <div>
                          <h2 className="text-lg font-semibold text-[#102A43]">{member.name}</h2>
                          <p className="text-xs text-[#64748B]">{member.headline} · {member.organization}</p>
                        </div>
                        <p className="text-sm text-[#172B3A] leading-relaxed">{member.bio}</p>
                        <p className="text-xs text-[#64748B] pt-2 border-t border-[#E2E8F0]">
                          <span className="font-medium text-[#102A43]">Skills: </span>
                          {member.skills.join(' · ')}
                        </p>
                        {member.sharedProject && (
                          <p className="text-xs text-[#64748B]">
                            <span className="font-medium text-[#102A43]">Shared project: </span>
                            {member.sharedProject}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-2 text-xs">
                        <span className="text-[#64748B] truncate">{member.availability}</span>
                        <Button
                          variant="navy"
                          size="sm"
                          onClick={() => {
                            setSenderName(user?.name ?? '');
                            setSenderEmail(user?.email ?? '');
                            setSharedProject('');
                            setInviteMember(member);
                          }}
                        >
                          Invite
                        </Button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === 'roles' && (
            <>
              <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <SearchBar
                  value={query}
                  onChange={setQuery}
                  placeholder="Search open roles, skills, or projects..."
                  className="sm:w-96"
                />
                <div className="flex items-center gap-1 p-1 bg-[#F6F8FA] rounded-lg self-start">
                  {(['All', 'Remote', 'Hybrid', 'On-site'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setModeFilter(m)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        modeFilter === m ? 'bg-white text-[#102A43] shadow-sm' : 'text-[#64748B] hover:text-[#102A43]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {filteredRoles.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No collaboration roles matched"
                  description="Clear your search text or change the collaboration mode filter."
                  actionLabel="Reset Filters"
                  onAction={() => {
                    setQuery('');
                    setModeFilter('All');
                  }}
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredRoles.map((item) => (
                    <article
                      key={item.id}
                      className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col justify-between gap-5"
                    >
                      <div>
                        <p className="text-xs text-[#64748B]">
                          {item.mode} · {item.commitment} · Posted {item.createdAt}
                        </p>
                        <h2 className="mt-2 text-lg font-semibold text-[#102A43]">{item.roleNeeded}</h2>
                        <p className="mt-1 text-sm font-medium text-[#15966B]">{item.projectTitle}</p>
                        <p className="mt-2.5 text-sm text-[#64748B] leading-relaxed">{item.summary}</p>
                        <p className="mt-3 text-xs text-[#172B3A]">
                          <span className="font-medium text-[#64748B]">Skills: </span>
                          {item.skillsRequired.join(' · ')}
                        </p>
                      </div>
                      <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
                        <div className="min-w-0 text-xs">
                          <p className="font-medium text-[#102A43] truncate">{item.postedBy}</p>
                          <p className="text-[#64748B] truncate">{item.organization}</p>
                        </div>
                        <Button
                          variant="navy"
                          size="sm"
                          onClick={() => {
                            setSenderName(user?.name ?? '');
                            setSenderEmail(user?.email ?? '');
                            setActiveRole(item);
                          }}
                        >
                          Request to Join
                        </Button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === 'invitations' && (
            <div className="space-y-4">
              {collabRequests.length === 0 ? (
                <EmptyState
                  icon={Handshake}
                  title="No collaboration requests yet"
                  description="Invite a specialist from the directory or apply to an open role to track collaboration status here."
                  actionLabel="Browse Specialists"
                  onAction={() => setTab('directory')}
                />
              ) : (
                <div className="bg-white border border-[#E2E8F0] rounded-xl divide-y divide-[#E2E8F0]">
                  {collabRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-6 flex flex-col lg:flex-row lg:items-start justify-between gap-4"
                    >
                      <div className="space-y-1.5 max-w-3xl">
                        <p className="text-xs text-[#64748B]">
                          {req.type} · <span className="font-mono tabular-nums">{req.createdAt}</span> · From{' '}
                          <span className="font-medium text-[#102A43]">{req.senderName}</span> to{' '}
                          <span className="font-medium text-[#102A43]">{req.recipientName}</span>
                        </p>
                        <h2 className="text-base font-semibold text-[#102A43]">{req.targetTitle}</h2>
                        {req.sharedProject && (
                          <p className="text-xs font-medium text-[#15966B]">
                            Shared project: {req.sharedProject}
                          </p>
                        )}
                        <p className="text-sm text-[#64748B] leading-relaxed">{req.message}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <span className="text-xs font-semibold text-[#102A43] mr-1">{req.status}</span>
                        {req.status === 'Pending' && (
                          <>
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => {
                                updateRequestStatus(req.id, 'Accepted');
                                addToast({ type: 'success', title: 'Collaboration accepted', description: req.recipientName });
                              }}
                            >
                              Accept
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                updateRequestStatus(req.id, 'Declined');
                                addToast({ type: 'info', title: 'Collaboration declined', description: req.recipientName });
                              }}
                            >
                              Decline
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Invite Specialist Modal */}
      <Modal
        open={Boolean(inviteMember)}
        onClose={() => setInviteMember(null)}
        title={inviteMember ? `Invite ${inviteMember.name}` : 'Collaboration Invitation'}
        subtitle={inviteMember ? `${inviteMember.discipline} · ${inviteMember.organization}` : undefined}
        size="md"
      >
        <form onSubmit={handleSendInvite} className="space-y-4">
          <InputField id="inv-name" label="Your name" required value={senderName} onChange={(e) => setSenderName(e.target.value)} />
          <InputField id="inv-email" label="Email address" type="email" required value={senderEmail} onChange={(e) => setSenderEmail(e.target.value)} />
          <InputField
            id="inv-proj"
            label="Shared project name (optional)"
            placeholder="e.g., Solar Riverbank Water Quality Node"
            value={sharedProject}
            onChange={(e) => setSharedProject(e.target.value)}
          />
          <TextareaField
            id="inv-msg"
            label="Invitation message"
            required
            rows={4}
            placeholder="Explain what you are building, expected scope, and how you'd like to collaborate..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2.5">
            <Button variant="outline" onClick={() => setInviteMember(null)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Send Invitation
            </Button>
          </div>
        </form>
      </Modal>

      {/* Apply to Open Role Modal */}
      <Modal
        open={Boolean(activeRole)}
        onClose={() => setActiveRole(null)}
        title={activeRole ? `Collaborate as ${activeRole.roleNeeded}` : 'Collaboration Request'}
        subtitle={activeRole ? `${activeRole.projectTitle} · Lead: ${activeRole.postedBy}` : undefined}
        size="md"
      >
        <form onSubmit={handleApplyRole} className="space-y-4">
          <InputField id="collab-name" label="Your name" required value={senderName} onChange={(e) => setSenderName(e.target.value)} />
          <InputField id="collab-email" label="Email address" type="email" required value={senderEmail} onChange={(e) => setSenderEmail(e.target.value)} />
          <TextareaField
            id="collab-msg"
            label="How can you contribute?"
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share relevant experience, availability, and links to prior projects..."
          />
          <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2.5">
            <Button variant="outline" onClick={() => setActiveRole(null)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Submit Request
            </Button>
          </div>
        </form>
      </Modal>
    </PublicLayout>
  );
}
