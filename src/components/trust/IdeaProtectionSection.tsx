import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, BookOpen, CheckCircle2, Clock, Eye, History, Lock, Plus, Trash2, Users } from 'lucide-react';
import { Button } from '../ui/Button';
import { InputField, TextareaField } from '../ui/FormControls';
import { Modal } from '../ui/Modal';
import { EmptyState } from '../ui/EmptyState';
import { IP_AWARENESS_RESOURCES } from '../../data/stage4Data';
import { useAuth } from '../../context/AuthContext';
import { usePlatformData } from '../../context/PlatformDataContext';
import { useToast } from '../../context/ToastContext';
import { Innovation, InnovationVisibility } from '../../types';

export function IdeaProtectionSection() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { innovations, updateInnovationProtection } = usePlatformData();
  const { addToast } = useToast();

  const [selectedId, setSelectedId] = useState<string>('');
  const [collabInput, setCollabInput] = useState('');
  const [ownershipDraft, setOwnershipDraft] = useState('');
  const [publicWarningTarget, setPublicWarningTarget] = useState<Innovation | null>(null);
  const [ackRisk, setAckRisk] = useState(false);

  const manageable = useMemo(() => {
    if (!user) return innovations.slice(0, 4);
    const mine = innovations.filter((i) => i.authorId === user.id || i.authorName === user.name);
    return mine.length > 0 ? mine : innovations.slice(0, 3);
  }, [innovations, user]);

  const activeIdea = useMemo(
    () => manageable.find((i) => i.id === selectedId) ?? manageable[0] ?? null,
    [manageable, selectedId],
  );

  const actorName = user?.name ?? 'Demo Innovator';
  const actorRole = user?.role ?? 'student';

  const handleVisibilityRequest = (idea: Innovation, nextVis: InnovationVisibility) => {
    if (nextVis === idea.visibility) return;
    if (nextVis === 'Public') {
      setAckRisk(false);
      setPublicWarningTarget(idea);
      return;
    }
    updateInnovationProtection(idea.id, {
      visibility: nextVis,
      changeSummary: `Changed visibility from ${idea.visibility} to ${nextVis}.`,
      actorName,
      actorRole,
    });
    addToast({
      type: 'success',
      title: `Visibility set to ${nextVis}`,
      description: idea.title,
    });
  };

  const confirmPublicDisclosure = () => {
    if (!publicWarningTarget || !ackRisk) return;
    updateInnovationProtection(publicWarningTarget.id, {
      visibility: 'Public',
      changeSummary: 'Published publicly after acknowledging pre-disclosure risk warning.',
      actorName,
      actorRole,
    });
    addToast({
      type: 'info',
      title: 'Visibility updated to Public',
      description: publicWarningTarget.title,
    });
    setPublicWarningTarget(null);
  };

  const handleAddCollaborator = (idea: Innovation) => {
    const val = collabInput.trim();
    if (!val || val.length < 3) return;
    const current = idea.selectedCollaborators ?? [];
    if (current.includes(val)) return;
    updateInnovationProtection(idea.id, {
      visibility: 'Selected collaborators',
      selectedCollaborators: [...current, val],
      changeSummary: `Granted collaborator access to ${val}.`,
      actorName,
      actorRole,
    });
    setCollabInput('');
    addToast({ type: 'success', title: 'Collaborator permission added', description: val });
  };

  const handleRemoveCollaborator = (idea: Innovation, collab: string) => {
    const current = idea.selectedCollaborators ?? [];
    updateInnovationProtection(idea.id, {
      selectedCollaborators: current.filter((c) => c !== collab),
      changeSummary: `Revoked collaborator access from ${collab}.`,
      actorName,
      actorRole,
    });
    addToast({ type: 'info', title: 'Collaborator access revoked', description: collab });
  };

  const handleSaveOwnership = (idea: Innovation) => {
    const statement =
      ownershipDraft.trim() ||
      `I declare that I am the original contributor or authorized representative submitting "${idea.title}" and have credited all co-creators.`;
    updateInnovationProtection(idea.id, {
      ownershipDeclared: true,
      ownershipStatement: statement,
      changeSummary: 'Recorded creator ownership and attribution declaration.',
      actorName,
      actorRole,
    });
    setOwnershipDraft('');
    addToast({ type: 'success', title: 'Ownership declaration saved', description: idea.timestampRef });
  };

  return (
    <div className="space-y-8">
      {/* Legal limitation banner */}
      <div className="flex items-start gap-3 rounded-xl bg-[#102A43] text-white p-5 sm:p-6">
        <AlertTriangle className="h-5 w-5 text-[#EAB308] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <h2 className="text-sm font-semibold">Important Notice: Timestamps Are Not Legal IP Protection</h2>
          <p className="text-xs text-white/80 leading-relaxed max-w-3xl">
            Submission timestamps, version logs, and ownership declarations inside INNOVARA help you
            organize drafts and credit contributors. They are <strong>not</strong> patents, copyright
            registrations, legal ownership certificates, or guaranteed proof of intellectual property
            ownership. Consult a qualified IP attorney or university tech-transfer office before
            publicly disclosing novel technical inventions.
          </p>
        </div>
      </div>

      {/* Vault selector + controls */}
      {!activeIdea ? (
        <EmptyState
          icon={Lock}
          title="No dossiers available"
          description="Save a private draft or publish an innovation to manage sharing permissions and version history."
          actionLabel="Create Draft"
          onAction={() => navigate('/publish')}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Idea list */}
          <aside className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
              <h3 className="text-sm font-semibold text-[#102A43]">Idea Vault ({manageable.length})</h3>
              <Link to="/publish" className="text-xs font-semibold text-[#15966B] hover:underline whitespace-nowrap">
                New draft
              </Link>
            </div>
            <div className="divide-y divide-[#E2E8F0]">
              {manageable.map((idea) => {
                const selected = idea.id === activeIdea.id;
                return (
                  <button
                    key={idea.id}
                    type="button"
                    onClick={() => setSelectedId(idea.id)}
                    className={`w-full text-left py-3 px-2 rounded-lg transition-colors cursor-pointer ${
                      selected ? 'bg-[#F6F8FA]' : 'hover:bg-[#F6F8FA]/60'
                    }`}
                  >
                    <p className={`text-sm ${selected ? 'font-semibold text-[#102A43]' : 'font-medium text-[#172B3A]'}`}>
                      {idea.title}
                    </p>
                    <p className="mt-1 text-xs text-[#64748B]">
                      {idea.visibility} · {idea.publicationStatus} ·{' '}
                      <span className="font-mono tabular-nums">{idea.timestampRef}</span>
                    </p>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right: Protection workspace */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
                <div>
                  <h3 className="text-lg font-semibold text-[#102A43]">{activeIdea.title}</h3>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-[#64748B]">
                    <span className="inline-flex items-center gap-1 font-mono text-[#102A43] tabular-nums">
                      <Clock className="h-3.5 w-3.5 text-[#15966B]" aria-hidden="true" />
                      {activeIdea.timestampRef}
                    </span>
                    <span>· Created {activeIdea.createdAt}</span>
                    <span>· Updated {activeIdea.updatedAt}</span>
                  </p>
                </div>
                <span className="text-xs font-medium text-[#15966B] shrink-0">
                  {activeIdea.visibility}
                </span>
              </div>

              {/* Visibility controls */}
              <div className="space-y-2.5">
                <p className="text-sm font-semibold text-[#102A43]">Sharing & Visibility Controls</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {([
                    { id: 'Private', icon: Lock, desc: 'Stored privately. Hidden from public marketplace.' },
                    { id: 'Selected collaborators', icon: Users, desc: 'Accessible only to listed collaborators.' },
                    { id: 'Public', icon: Eye, desc: 'Discoverable publicly. Triggers disclosure warning.' },
                  ] as const).map((opt) => {
                    const Icon = opt.icon;
                    const active = activeIdea.visibility === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleVisibilityRequest(activeIdea, opt.id)}
                        className={`text-left rounded-lg p-3.5 border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#102A43] text-white border-[#102A43]'
                            : 'bg-[#F6F8FA] text-[#172B3A] border-[#E2E8F0] hover:border-[#15966B]'
                        }`}
                      >
                        <div className="flex items-center gap-2 text-xs font-semibold">
                          <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#20B486]' : 'text-[#15966B]'}`} />
                          {opt.id}
                        </div>
                        <p className={`mt-1 text-[11px] leading-relaxed ${active ? 'text-white/75' : 'text-[#64748B]'}`}>
                          {opt.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected collaborator permissions */}
              <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#102A43]">Selected Collaborator Permissions</p>
                  <span className="text-xs text-[#64748B] tabular-nums">
                    {(activeIdea.selectedCollaborators ?? []).length} authorized
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <InputField
                    id="ip-collab-input"
                    label="Collaborator email or name"
                    placeholder="e.g., mentor.demo@innovara.example"
                    value={collabInput}
                    onChange={(e) => setCollabInput(e.target.value)}
                    className="flex-1"
                  />
                  <div className="flex items-end">
                    <Button
                      variant="outline"
                      size="md"
                      onClick={() => handleAddCollaborator(activeIdea)}
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Add Access
                    </Button>
                  </div>
                </div>
                {(activeIdea.selectedCollaborators ?? []).length === 0 ? (
                  <p className="text-xs text-[#64748B]">
                    No individual collaborators added yet. Switch to Private or add specific reviewers above.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-lg px-3">
                    {(activeIdea.selectedCollaborators ?? []).map((collab) => (
                      <li key={collab} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                        <span className="text-[#172B3A] truncate">{collab}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveCollaborator(activeIdea, collab)}
                          aria-label={`Revoke access for ${collab}`}
                          className="text-xs text-[#64748B] hover:text-red-600 inline-flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Revoke
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Ownership declaration */}
              <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#102A43]">Ownership & Attribution Declaration</p>
                  {activeIdea.ownershipDeclared ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#15966B]">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Recorded
                    </span>
                  ) : (
                    <span className="text-xs text-[#64748B]">Not recorded yet</span>
                  )}
                </div>
                {activeIdea.ownershipDeclared && activeIdea.ownershipStatement && (
                  <p className="text-xs text-[#172B3A] bg-[#F6F8FA] border border-[#E2E8F0] rounded-lg p-3 leading-relaxed">
                    {activeIdea.ownershipStatement}
                  </p>
                )}
                <TextareaField
                  id="ip-ownership-stmt"
                  label="Update ownership / co-author statement"
                  rows={2}
                  placeholder="List all contributors and confirm authorization to store or share this dossier..."
                  value={ownershipDraft}
                  onChange={(e) => setOwnershipDraft(e.target.value)}
                />
                <Button variant="navy" size="sm" onClick={() => handleSaveOwnership(activeIdea)}>
                  Record Declaration
                </Button>
              </div>

              {/* Version history */}
              <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
                <div className="flex items-center gap-2">
                  <History className="h-4 w-4 text-[#102A43]" aria-hidden="true" />
                  <p className="text-sm font-semibold text-[#102A43]">Version History</p>
                </div>
                <div className="divide-y divide-[#E2E8F0]">
                  {(
                    activeIdea.versionHistory ?? [
                      {
                        version: 'v1.0',
                        summary: 'Initial dossier recorded',
                        visibility: activeIdea.visibility,
                        updatedAt: activeIdea.createdAt,
                        updatedBy: activeIdea.authorName,
                      },
                    ]
                  ).map((ver) => (
                    <div key={`${ver.version}-${ver.updatedAt}-${ver.summary}`} className="py-2.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 text-xs">
                      <div>
                        <span className="font-mono font-semibold text-[#102A43] mr-2">{ver.version}</span>
                        <span className="text-[#172B3A]">{ver.summary}</span>
                      </div>
                      <span className="text-[#64748B] shrink-0 tabular-nums">
                        {ver.visibility} · {ver.updatedAt} · {ver.updatedBy}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* IP Awareness Resources */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-[#15966B]" aria-hidden="true" />
          <h3 className="text-lg font-semibold text-[#102A43]">IP Awareness & Confidentiality Resources</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {IP_AWARENESS_RESOURCES.map((res) => (
            <article key={res.id} className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-2">
              <p className="text-[11px] font-medium text-[#15966B]">{res.tag}</p>
              <h4 className="text-sm font-semibold text-[#102A43]">{res.title}</h4>
              <p className="text-xs text-[#64748B] leading-relaxed">{res.summary}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Public disclosure warning modal */}
      <Modal
        open={Boolean(publicWarningTarget)}
        onClose={() => setPublicWarningTarget(null)}
        title="Public Disclosure Risk Warning"
        subtitle={publicWarningTarget?.title}
        size="md"
      >
        <div className="space-y-4 text-sm">
          <div className="flex items-start gap-2.5 rounded-lg bg-[#EAB308]/12 border border-[#EAB308]/35 p-3.5 text-xs text-[#102A43] leading-relaxed">
            <AlertTriangle className="h-4 w-4 text-[#B45309] shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              Publishing publicly makes your description visible to all visitors. Public disclosure
              can affect future patent eligibility in many jurisdictions. Platform timestamps are
              <strong> not</strong> patents or legal ownership certificates.
            </p>
          </div>
          <label className="flex items-start gap-2.5 text-xs text-[#172B3A] cursor-pointer">
            <input
              type="checkbox"
              checked={ackRisk}
              onChange={(e) => setAckRisk(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#15966B]"
            />
            <span>
              I understand the risks of public disclosure and confirm no confidential trade secrets
              or unapproved third-party materials are exposed.
            </span>
          </label>
          <div className="flex justify-end gap-2.5 pt-2 border-t border-[#E2E8F0]">
            <Button variant="outline" size="sm" onClick={() => setPublicWarningTarget(null)}>
              Keep Private
            </Button>
            <Button variant="primary" size="sm" disabled={!ackRisk} onClick={confirmPublicDisclosure}>
              Confirm & Make Public
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
