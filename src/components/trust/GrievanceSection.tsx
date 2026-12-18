import React, { useMemo, useState } from 'react';
import { CheckCircle2, FileText, Paperclip, Trash2, Upload } from 'lucide-react';
import { Button } from '../ui/Button';
import { InputField, SelectField, TextareaField } from '../ui/FormControls';
import { ErrorBanner } from '../ui/ErrorBanner';
import { SearchBar } from '../ui/SearchBar';
import { EmptyState } from '../ui/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { usePlatformData } from '../../context/PlatformDataContext';
import { useToast } from '../../context/ToastContext';
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
  ComplaintCategory,
  ComplaintStatus,
  EvidenceAttachment,
} from '../../types';

const ALLOWED_TYPES = ['application/pdf', 'image/png', 'image/jpeg', 'text/plain'];
const MAX_DEMO_FILE_BYTES = 5 * 1024 * 1024;

export function GrievanceSection({ mode }: { mode: 'submit' | 'track' }) {
  const { user } = useAuth();
  const { complaints, submitComplaint, addComplaintReporterReply } = usePlatformData();
  const { addToast } = useToast();

  // Submit form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ComplaintCategory>('Suspicious Listing');
  const [targetReference, setTargetReference] = useState('');
  const [description, setDescription] = useState('');
  const [evidenceNote, setEvidenceNote] = useState('');
  const [evidence, setEvidence] = useState<EvidenceAttachment[]>([]);
  const [error, setError] = useState('');
  const [createdRef, setCreatedRef] = useState('');

  // Tracker state
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ComplaintStatus>('All');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Unsupported file type. Demo upload accepts PDF, PNG, JPG, or TXT metadata only.');
      return;
    }
    if (file.size > MAX_DEMO_FILE_BYTES) {
      setError('File exceeds the 5 MB demo metadata limit.');
      return;
    }
    setError('');
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const sizeLabel = sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
    setEvidence((prev) => [
      ...prev,
      {
        id: `ev-${Date.now()}`,
        fileName: file.name,
        mimeType: file.type,
        sizeLabel,
        note: evidenceNote.trim() || 'Supporting file metadata attached safely in demo mode.',
        uploadedAt: new Date().toISOString().slice(0, 10),
      },
    ]);
    setEvidenceNote('');
    addToast({
      type: 'info',
      title: 'Evidence metadata attached',
      description: `${file.name} (${sizeLabel}) — contents are not uploaded externally.`,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 6) {
      setError('Enter a clear complaint title (at least 6 characters).');
      return;
    }
    if (description.trim().length < 20) {
      setError('Provide objective details explaining the issue (at least 20 characters).');
      return;
    }
    setError('');
    const created = submitComplaint({
      title: title.trim(),
      category,
      targetReference: targetReference.trim() || 'GENERAL',
      description: description.trim(),
      submittedById: user?.id ?? 'demo-guest',
      submittedByName: user?.name ?? 'Community Member (Demo)',
      submittedByRole: user?.role ?? 'student',
      evidence,
    });
    setCreatedRef(created.referenceCode);
    setTitle('');
    setTargetReference('');
    setDescription('');
    setEvidence([]);
    addToast({
      type: 'success',
      title: `Complaint logged: ${created.referenceCode}`,
      description: 'Track status updates inside Track Complaints or the Admin console.',
    });
  };

  const filteredComplaints = useMemo(() => {
    const q = query.trim().toLowerCase();
    return complaints.filter((c) => {
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.referenceCode.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.targetReference.toLowerCase().includes(q)
      );
    });
  }, [complaints, query, statusFilter]);

  if (mode === 'submit') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-5"
          noValidate
        >
          <div className="pb-3 border-b border-[#E2E8F0]">
            <h2 className="text-lg font-semibold text-[#102A43]">Submit a Grievance or Safety Complaint</h2>
            <p className="text-xs text-[#64748B] mt-1">
              Every submission receives a unique tracking reference (e.g., GRV-2026-4812) and enters
              the administrator moderation queue.
            </p>
          </div>

          {error && <ErrorBanner message={error} />}

          {createdRef && (
            <div className="flex items-start gap-2.5 rounded-lg bg-[#15966B]/10 border border-[#15966B]/30 px-4 py-3 text-sm text-[#102A43]">
              <CheckCircle2 className="h-4 w-4 text-[#15966B] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold">
                  Complaint submitted — Reference{' '}
                  <span className="font-mono tabular-nums">{createdRef}</span>
                </p>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Save this reference to track updates. Switch to the Admin demo account to review
                  evidence, add investigation notes, and update status.
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SelectField
              id="grv-cat"
              label="Complaint category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
              options={COMPLAINT_CATEGORIES.map((cat) => ({ value: cat, label: cat }))}
            />
            <InputField
              id="grv-target"
              label="Related listing / user / dossier ref (optional)"
              placeholder="e.g., INV-2026-1002-AP4"
              value={targetReference}
              onChange={(e) => setTargetReference(e.target.value)}
            />
          </div>

          <InputField
            id="grv-title"
            label="Complaint subject"
            required
            placeholder="Concise summary of the issue"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <TextareaField
            id="grv-desc"
            label="Detailed explanation"
            required
            rows={5}
            placeholder="Describe what happened, relevant dates, and what outcome or review you are requesting..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          {/* Safe demo evidence upload */}
          <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
            <div>
              <p className="text-sm font-medium text-[#172B3A]">Supporting Evidence (Safe Demo Handling)</p>
              <p className="text-xs text-[#64748B] mt-0.5">
                Only file metadata (name, type, size, and your note) is stored locally in this demo.
                Do not select real sensitive personal documents. Accepted: PDF, PNG, JPG, TXT (max 5 MB).
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <InputField
                id="grv-ev-note"
                label="Evidence note (optional)"
                placeholder="Brief label for the file"
                value={evidenceNote}
                onChange={(e) => setEvidenceNote(e.target.value)}
                className="sm:col-span-8"
              />
              <div className="sm:col-span-4">
                <label className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F6F8FA] hover:bg-white px-3 py-2.5 text-xs font-medium text-[#102A43] cursor-pointer min-h-[42px] transition-colors">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Attach File Metadata</span>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.txt"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
            {evidence.length > 0 && (
              <ul className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-lg px-3">
                {evidence.map((ev) => (
                  <li key={ev.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <Paperclip className="h-3.5 w-3.5 text-[#15966B] shrink-0" aria-hidden="true" />
                      <span className="font-medium text-[#102A43] truncate">{ev.fileName}</span>
                      <span className="text-[#64748B] shrink-0">{ev.sizeLabel}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEvidence((prev) => prev.filter((item) => item.id !== ev.id))}
                      aria-label={`Remove ${ev.fileName}`}
                      className="text-[#64748B] hover:text-red-600 cursor-pointer shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pt-2 flex justify-end">
            <Button variant="primary" size="lg" type="submit">
              Submit Complaint
            </Button>
          </div>
        </form>

        <aside className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-[#102A43]">What Happens After Submission</h3>
          <ol className="space-y-3 text-xs text-[#64748B] leading-relaxed list-decimal pl-4">
            <li>You receive a unique <span className="font-mono text-[#102A43]">GRV-YYYY-XXXX</span> reference code.</li>
            <li>Your case enters the administrator moderation queue as <strong>Submitted</strong>.</li>
            <li>If moderators need clarification, the status shifts to <strong>Additional Information Required</strong> and you can reply directly.</li>
            <li>Every status update, note, and resolution is recorded inside the transparent audit log.</li>
          </ol>
        </aside>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search reference code (GRV-...), subject, or category..."
          className="md:col-span-7"
        />
        <div className="md:col-span-5">
          <label htmlFor="grv-status-filter" className="sr-only">Filter by status</label>
          <select
            id="grv-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | ComplaintStatus)}
            className="w-full rounded-lg bg-white border border-[#E2E8F0] px-3 py-2.5 text-sm text-[#172B3A] min-h-[42px]"
          >
            <option value="All">All statuses (5)</option>
            {COMPLAINT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredComplaints.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No matching complaints"
          description="Try clearing the search query or selecting a different resolution status."
          actionLabel="Reset Filters"
          onAction={() => {
            setQuery('');
            setStatusFilter('All');
          }}
        />
      ) : (
        <div className="space-y-4">
          {filteredComplaints.map((c) => {
            const draftReply = replyDrafts[c.id] ?? '';
            return (
              <article key={c.id} className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-[#64748B]">
                      <span className="font-mono font-semibold text-[#102A43] tabular-nums">
                        {c.referenceCode}
                      </span>{' '}
                      · {c.category} · Target {c.targetReference}
                      {c.isSampleData ? ' · Sample Record' : ''}
                    </p>
                    <h3 className="mt-1 text-base font-semibold text-[#102A43]">{c.title}</h3>
                  </div>
                  <span className="text-xs font-semibold text-[#15966B] shrink-0 whitespace-nowrap">
                    {c.status}
                  </span>
                </div>

                <p className="text-sm text-[#64748B] leading-relaxed">{c.description}</p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#64748B]">
                  <span>Filed by {c.submittedByName}</span>
                  <span className="font-mono tabular-nums">Submitted {c.createdAt}</span>
                  <span className="font-mono tabular-nums">Updated {c.updatedAt}</span>
                  <span>{c.evidence.length} evidence attachment(s)</span>
                </div>

                {c.investigationNotes.length > 0 && (
                  <div className="pt-3 border-t border-[#E2E8F0] space-y-2">
                    <p className="text-xs font-semibold text-[#102A43]">Moderator Updates</p>
                    {c.investigationNotes.map((note) => (
                      <div key={note.id} className="rounded-lg bg-[#F6F8FA] p-3 text-xs text-[#172B3A]">
                        <p className="leading-relaxed">{note.text}</p>
                        <p className="mt-1 text-[11px] text-[#64748B] tabular-nums">
                          {note.author} · {note.timestamp}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {c.reporterReply && (
                  <div className="rounded-lg bg-[#15966B]/8 border border-[#15966B]/25 p-3 text-xs text-[#172B3A]">
                    <p className="font-semibold text-[#102A43]">Reporter Follow-up</p>
                    <p className="mt-0.5 leading-relaxed">{c.reporterReply}</p>
                  </div>
                )}

                {c.resolutionNote && (
                  <div className="rounded-lg bg-[#102A43] text-white p-3.5 text-xs">
                    <p className="font-semibold text-[#20B486]">Resolution Note</p>
                    <p className="mt-1 text-white/85 leading-relaxed">{c.resolutionNote}</p>
                  </div>
                )}

                {c.status === 'Additional Information Required' && (
                  <div className="pt-3 border-t border-[#E2E8F0] space-y-2">
                    <TextareaField
                      id={`reply-${c.id}`}
                      label="Provide requested additional information"
                      rows={2}
                      placeholder="Add clarifying details, dates, or context for moderators..."
                      value={draftReply}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [c.id]: e.target.value }))
                      }
                    />
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={draftReply.trim().length < 5}
                      onClick={() => {
                        addComplaintReporterReply(c.id, draftReply, user?.name ?? 'Community Member');
                        setReplyDrafts((prev) => ({ ...prev, [c.id]: '' }));
                        addToast({
                          type: 'success',
                          title: 'Follow-up submitted',
                          description: `${c.referenceCode} returned to Under Review.`,
                        });
                      }}
                    >
                      Send Follow-up
                    </Button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
