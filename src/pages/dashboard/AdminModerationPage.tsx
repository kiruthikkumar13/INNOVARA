import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Lock, Paperclip, ShieldAlert } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Button } from '../../components/ui/Button';
import { SearchBar } from '../../components/ui/SearchBar';
import { Modal } from '../../components/ui/Modal';
import { TextareaField } from '../../components/ui/FormControls';
import { EmptyState } from '../../components/ui/EmptyState';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { useAuth } from '../../context/AuthContext';
import { usePlatformData } from '../../context/PlatformDataContext';
import { useToast } from '../../context/ToastContext';
import {
  COMPLAINT_STATUSES,
  ComplaintRecord,
  ComplaintStatus,
  VERIFICATION_STATUSES,
  VerificationStatus,
} from '../../types';

export function AdminModerationPage() {
  const { user, isAuthenticated } = useAuth();
  const {
    complaints,
    verificationRequests,
    auditLogs,
    updateComplaintAdmin,
    addInvestigationNote,
    updateVerificationStatus,
  } = usePlatformData();
  const { addToast } = useToast();

  const [tab, setTab] = useState<'complaints' | 'verifications' | 'audit'>('complaints');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ComplaintStatus>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');
  const [resolutionDraft, setResolutionDraft] = useState('');
  const [verNotes, setVerNotes] = useState<Record<string, string>>({});

  const selectedComplaint: ComplaintRecord | null = useMemo(
    () => complaints.find((c) => c.id === selectedId) ?? null,
    [complaints, selectedId],
  );

  const filteredComplaints = useMemo(() => {
    const q = query.trim().toLowerCase();
    return complaints.filter((c) => {
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.referenceCode.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.submittedByName.toLowerCase().includes(q)
      );
    });
  }, [complaints, query, statusFilter]);

  // Strict RBAC guard
  if (!isAuthenticated || !user || user.role !== 'admin') {
    const content = (
      <div className="max-w-lg mx-auto py-16 px-4 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#102A43] text-[#EAB308]">
          <Lock className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold text-[#102A43]">Administrator Access Required</h1>
        <p className="text-sm text-[#64748B] leading-relaxed">
          Ordinary accounts cannot access complaint moderation, verification approvals, or platform
          audit logs. Sign in with the Administrator demo account to inspect these workflows.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link to="/login">
            <Button variant="navy" size="sm">Switch Account</Button>
          </Link>
          <Link to="/trust-safety">
            <Button variant="outline" size="sm">Back to Trust & Safety</Button>
          </Link>
        </div>
      </div>
    );
    return isAuthenticated && user ? (
      <DashboardLayout title="Access Restricted" breadcrumb="Moderation">
        {content}
      </DashboardLayout>
    ) : (
      <PublicLayout>{content}</PublicLayout>
    );
  }

  const handleOpenComplaint = (c: ComplaintRecord) => {
    setSelectedId(c.id);
    setResolutionDraft(c.resolutionNote ?? '');
    setNoteText('');
  };

  const handleStatusChange = (status: ComplaintStatus) => {
    if (!selectedComplaint) return;
    const ok = updateComplaintAdmin({
      id: selectedComplaint.id,
      status,
      resolutionNote: resolutionDraft,
      actorName: user.name,
      actorRole: user.role,
    });
    if (ok) {
      addToast({
        type: 'success',
        title: `${selectedComplaint.referenceCode} → ${status}`,
        description: 'Recorded in the administrator audit log.',
      });
    }
  };

  const handleAddNote = () => {
    if (!selectedComplaint || noteText.trim().length < 5) return;
    const ok = addInvestigationNote({
      id: selectedComplaint.id,
      text: noteText,
      actorName: user.name,
      actorRole: user.role,
    });
    if (ok) {
      setNoteText('');
      addToast({ type: 'info', title: 'Investigation note added', description: 'Logged to audit trail.' });
    }
  };

  const handleVerificationAction = (id: string, refCode: string, status: VerificationStatus) => {
    const note = verNotes[id] ?? '';
    const ok = updateVerificationStatus({
      id,
      status,
      reviewerNote: note,
      actorName: user.name,
      actorRole: user.role,
    });
    if (ok) {
      setVerNotes((prev) => ({ ...prev, [id]: '' }));
      addToast({
        type: 'success',
        title: `${refCode} marked ${status}`,
        description: 'Simulated demo verification recorded in audit log.',
      });
    }
  };

  return (
    <DashboardLayout title="Moderation, Verification & Audit Console" breadcrumb="Administrator">
      <div className="space-y-6">
        <div
          role="tablist"
          aria-label="Moderation console views"
          className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E2E8F0] rounded-lg self-start w-fit"
        >
          {[
            { id: 'complaints', label: `Complaints (${complaints.length})` },
            { id: 'verifications', label: `Verifications (${verificationRequests.length})` },
            { id: 'audit', label: `Audit Log (${auditLogs.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === t.id ? 'bg-[#102A43] text-white' : 'text-[#64748B] hover:text-[#102A43]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'complaints' && (
          <div className="space-y-4">
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <SearchBar
                value={query}
                onChange={setQuery}
                placeholder="Search reference code, subject, category, or submitter..."
                className="md:col-span-7"
              />
              <div className="md:col-span-5">
                <label htmlFor="adm-status-filter" className="sr-only">Filter complaints by status</label>
                <select
                  id="adm-status-filter"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'All' | ComplaintStatus)}
                  className="w-full rounded-lg bg-white border border-[#E2E8F0] px-3 py-2.5 text-sm text-[#172B3A] min-h-[42px]"
                >
                  <option value="All">All statuses (5)</option>
                  {COMPLAINT_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            {filteredComplaints.length === 0 ? (
              <EmptyState
                icon={ShieldAlert}
                title="No complaints match these filters"
                description="Reset search or status filters to view all cases."
                actionLabel="Reset"
                onAction={() => {
                  setQuery('');
                  setStatusFilter('All');
                }}
              />
            ) : (
              <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-xs font-medium text-[#64748B]">
                      <th className="py-3 px-4">Reference</th>
                      <th className="py-3 px-4">Subject & Category</th>
                      <th className="py-3 px-4">Submitter</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {filteredComplaints.map((c) => (
                      <tr key={c.id} className="hover:bg-[#F6F8FA]/60">
                        <td className="py-3.5 px-4 font-mono text-xs text-[#102A43] tabular-nums whitespace-nowrap">
                          {c.referenceCode}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-medium text-[#102A43]">{c.title}</p>
                          <p className="text-xs text-[#64748B]">{c.category} · {c.evidence.length} evidence</p>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#64748B] whitespace-nowrap">
                          {c.submittedByName}
                        </td>
                        <td className="py-3.5 px-4 text-xs font-semibold text-[#15966B] whitespace-nowrap">
                          {c.status}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <Button variant="outline" size="sm" onClick={() => handleOpenComplaint(c)}>
                            Review Case
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'verifications' && (
          <div className="space-y-4">
            <div className="bg-[#F6F8FA] border border-[#E2E8F0] rounded-lg px-4 py-3 text-xs text-[#64748B]">
              Simulated demo verification only. Approving a request displays a <strong>Verified (Demo)</strong> badge and logs the action in the audit trail.
            </div>
            <div className="space-y-4">
              {verificationRequests.map((req) => (
                <div key={req.id} className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-semibold text-[#102A43]">{req.subjectName}</h3>
                        {req.status === 'Verified' && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#15966B]">
                            <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                            Verified (Demo)
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        <span className="font-mono tabular-nums">{req.referenceCode}</span> · {req.subjectType} · {req.applicantName} ({req.applicantEmail})
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#102A43]">{req.status}</span>
                  </div>
                  <p className="text-sm text-[#64748B] leading-relaxed">{req.supportingDetails}</p>
                  {req.evidence.length > 0 && (
                    <div className="flex flex-wrap gap-3 text-xs text-[#64748B]">
                      {req.evidence.map((ev) => (
                        <span key={ev.id} className="inline-flex items-center gap-1">
                          <Paperclip className="h-3.5 w-3.5 text-[#15966B]" />
                          {ev.fileName} ({ev.sizeLabel})
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="pt-3 border-t border-[#E2E8F0] space-y-3">
                    <TextareaField
                      id={`ver-note-${req.id}`}
                      label="Reviewer note (logged in audit trail)"
                      rows={2}
                      placeholder={req.reviewerNote || 'Explain decision or request clarification...'}
                      value={verNotes[req.id] ?? ''}
                      onChange={(e) => setVerNotes((prev) => ({ ...prev, [req.id]: e.target.value }))}
                    />
                    <div className="flex flex-wrap gap-2">
                      {VERIFICATION_STATUSES.filter((s) => s !== 'Unverified').map((statusOpt) => (
                        <Button
                          key={statusOpt}
                          variant={statusOpt === 'Verified' ? 'primary' : statusOpt === 'Rejected' ? 'ghost' : 'outline'}
                          size="sm"
                          onClick={() => handleVerificationAction(req.id, req.referenceCode, statusOpt)}
                        >
                          {statusOpt === 'Verified' ? 'Approve (Verified Demo)' : `Mark ${statusOpt}`}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'audit' && (
          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-xs font-medium text-[#64748B]">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Actor</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Target Ref</th>
                  <th className="py-3 px-4">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {auditLogs.map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-3 px-4 font-mono text-xs text-[#64748B] whitespace-nowrap tabular-nums">
                      {entry.timestamp}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#102A43] whitespace-nowrap">
                      {entry.actorName}
                    </td>
                    <td className="py-3 px-4 text-xs font-medium text-[#102A43]">
                      {entry.action}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-[#15966B] whitespace-nowrap tabular-nums">
                      {entry.targetRef}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#64748B] max-w-sm">
                      {entry.detail}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Complaint Review Modal */}
      <Modal
        open={Boolean(selectedComplaint)}
        onClose={() => setSelectedId(null)}
        title={selectedComplaint ? `${selectedComplaint.referenceCode} — ${selectedComplaint.title}` : 'Review Complaint'}
        subtitle={
          selectedComplaint
            ? `${selectedComplaint.category} · Filed by ${selectedComplaint.submittedByName} · ${selectedComplaint.status}`
            : undefined
        }
        size="lg"
      >
        {selectedComplaint && (
          <div className="space-y-5 text-sm">
            <div>
              <h3 className="font-semibold text-[#102A43] text-xs uppercase tracking-wider">Description</h3>
              <p className="mt-1 text-[#172B3A] leading-relaxed">{selectedComplaint.description}</p>
            </div>

            <div className="pt-3 border-t border-[#E2E8F0]">
              <h3 className="font-semibold text-[#102A43] text-xs uppercase tracking-wider">Submitted Evidence (Metadata)</h3>
              {selectedComplaint.evidence.length === 0 ? (
                <p className="mt-1 text-xs text-[#64748B]">No files attached.</p>
              ) : (
                <ul className="mt-2 space-y-1.5 text-xs text-[#172B3A]">
                  {selectedComplaint.evidence.map((ev) => (
                    <li key={ev.id} className="flex items-start gap-2 rounded-lg bg-[#F6F8FA] p-2.5">
                      <Paperclip className="h-3.5 w-3.5 text-[#15966B] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-[#102A43]">{ev.fileName} ({ev.sizeLabel} · {ev.mimeType})</p>
                        <p className="text-[#64748B]">{ev.note}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] space-y-2.5">
              <h3 className="font-semibold text-[#102A43] text-xs uppercase tracking-wider">Investigation Notes</h3>
              {selectedComplaint.investigationNotes.map((n) => (
                <div key={n.id} className="rounded-lg bg-[#F6F8FA] p-3 text-xs">
                  <p className="text-[#172B3A]">{n.text}</p>
                  <p className="mt-1 text-[#64748B] tabular-nums">{n.author} · {n.timestamp}</p>
                </div>
              ))}
              {selectedComplaint.reporterReply && (
                <div className="rounded-lg bg-[#15966B]/10 border border-[#15966B]/25 p-3 text-xs">
                  <p className="font-semibold text-[#102A43]">Reporter Follow-up</p>
                  <p className="mt-0.5 text-[#172B3A]">{selectedComplaint.reporterReply}</p>
                </div>
              )}
              <TextareaField
                id="adm-inv-note"
                label="Add investigation note"
                rows={2}
                placeholder="Record findings, review steps, or requested follow-up..."
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
              />
              <Button variant="outline" size="sm" disabled={noteText.trim().length < 5} onClick={handleAddNote}>
                Add Investigation Note
              </Button>
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] space-y-3">
              <TextareaField
                id="adm-res-note"
                label="Resolution note (shown to reporter when resolved/closed)"
                rows={2}
                placeholder="Document final outcome or policy action..."
                value={resolutionDraft}
                onChange={(e) => setResolutionDraft(e.target.value)}
              />
              <div className="flex flex-wrap gap-2">
                {COMPLAINT_STATUSES.map((st) => (
                  <Button
                    key={st}
                    variant={selectedComplaint.status === st ? 'navy' : st === 'Resolved' ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => handleStatusChange(st)}
                  >
                    {st}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
