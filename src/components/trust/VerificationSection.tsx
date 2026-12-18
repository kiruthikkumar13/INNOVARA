import React, { useState } from 'react';
import { BadgeCheck, CheckCircle2, Info, Paperclip, Upload } from 'lucide-react';
import { Button } from '../ui/Button';
import { InputField, SelectField, TextareaField } from '../ui/FormControls';
import { ErrorBanner } from '../ui/ErrorBanner';
import { useAuth } from '../../context/AuthContext';
import { usePlatformData } from '../../context/PlatformDataContext';
import { useToast } from '../../context/ToastContext';
import { EvidenceAttachment, VERIFICATION_STATUSES, VerificationRequest } from '../../types';

export function VerificationSection() {
  const { user } = useAuth();
  const { verificationRequests, submitVerificationRequest } = usePlatformData();
  const { addToast } = useToast();

  const [subjectName, setSubjectName] = useState(user?.organization ?? '');
  const [subjectType, setSubjectType] = useState<VerificationRequest['subjectType']>('Organization');
  const [supportingDetails, setSupportingDetails] = useState('');
  const [evidence, setEvidence] = useState<EvidenceAttachment[]>([]);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState('');

  const handleEvidencePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!['application/pdf', 'image/png', 'image/jpeg', 'text/plain'].includes(file.type)) {
      setError('Accepted demo file formats: PDF, PNG, JPG, or TXT.');
      return;
    }
    setError('');
    setEvidence((prev) => [
      ...prev,
      {
        id: `vev-${Date.now()}`,
        fileName: file.name,
        mimeType: file.type,
        sizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
        note: 'Simulated demo verification document metadata.',
        uploadedAt: new Date().toISOString().slice(0, 10),
      },
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (subjectName.trim().length < 3 || supportingDetails.trim().length < 15) {
      setError('Provide the organization/profile name and at least a short supporting note.');
      return;
    }
    setError('');
    const created = submitVerificationRequest({
      subjectName: subjectName.trim(),
      subjectType,
      applicantId: user?.id ?? 'demo-guest',
      applicantName: user?.name ?? 'Community Member (Demo)',
      applicantEmail: user?.email ?? 'demo@innovara.example',
      supportingDetails: supportingDetails.trim(),
      evidence,
    });
    setSubmittedRef(created.referenceCode);
    setSubjectName('');
    setSupportingDetails('');
    setEvidence([]);
    addToast({
      type: 'success',
      title: `Verification requested: ${created.referenceCode}`,
      description: 'Simulated demo queue — admins can approve or reject.',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-2.5 rounded-lg bg-[#F6F8FA] border border-[#E2E8F0] px-4 py-3 text-xs text-[#64748B]">
        <Info className="h-4 w-4 text-[#102A43] shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          <strong>Simulated Demo Verification Only:</strong> A Verified badge appears only after an
          authorized demo administrator approves a request in the Moderation Console. This does not
          imply real-world government, legal, or institutional verification has taken place.
        </p>
      </div>

      {/* 5 verification states legend */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {VERIFICATION_STATUSES.map((st) => (
          <div key={st} className="bg-white border border-[#E2E8F0] rounded-lg px-3.5 py-2.5 text-center">
            <p className={`text-xs font-semibold ${st === 'Verified' ? 'text-[#15966B]' : st === 'Rejected' ? 'text-red-600' : 'text-[#102A43]'}`}>
              {st}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
          <div className="pb-3 border-b border-[#E2E8F0]">
            <h2 className="text-base font-semibold text-[#102A43]">Verification Directory (Simulated Demo)</h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Verified badges appear exclusively when an administrator completes review.
            </p>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {verificationRequests.map((req) => (
              <div key={req.id} className="py-4 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <h3 className="text-sm font-semibold text-[#102A43]">{req.subjectName}</h3>
                    {req.status === 'Verified' && (
                      <span
                        title="Simulated demo verification approved by admin"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#15966B] shrink-0"
                      >
                        <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                        Verified (Demo)
                      </span>
                    )}
                  </div>
                  <span className={`text-xs font-medium shrink-0 ${req.status === 'Rejected' ? 'text-red-600' : req.status === 'Verified' ? 'text-[#15966B]' : 'text-[#64748B]'}`}>
                    {req.status}
                  </span>
                </div>
                <p className="text-xs text-[#64748B]">
                  <span className="font-mono tabular-nums">{req.referenceCode}</span> · {req.subjectType} · Applicant: {req.applicantName}
                </p>
                <p className="text-xs text-[#172B3A] leading-relaxed">{req.supportingDetails}</p>
                {req.reviewerNote && (
                  <p className="text-xs text-[#64748B] bg-[#F6F8FA] rounded-lg px-3 py-2">
                    Moderator note: {req.reviewerNote}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-[#102A43]">Request Demo Verification</h2>
          <p className="text-xs text-[#64748B] leading-relaxed">
            Submit an organization, institution, or creator verification request for simulated admin
            review.
          </p>
          {error && <ErrorBanner message={error} />}
          {submittedRef && (
            <div className="flex items-start gap-2 rounded-lg bg-[#15966B]/10 border border-[#15966B]/30 px-3 py-2.5 text-xs text-[#102A43]">
              <CheckCircle2 className="h-4 w-4 text-[#15966B] shrink-0 mt-0.5" />
              <span>
                Submitted as <strong className="font-mono">{submittedRef}</strong>. Switch to Admin demo
                account to review.
              </span>
            </div>
          )}
          <SelectField
            id="ver-type"
            label="Verification type"
            value={subjectType}
            onChange={(e) => setSubjectType(e.target.value as VerificationRequest['subjectType'])}
            options={[
              { value: 'Organization', label: 'Organization' },
              { value: 'Institution', label: 'Institution / Lab' },
              { value: 'Creator', label: 'Creator Profile' },
            ]}
          />
          <InputField
            id="ver-name"
            label="Name to verify"
            required
            placeholder="e.g., Campus Sustainability Lab (Demo)"
            value={subjectName}
            onChange={(e) => setSubjectName(e.target.value)}
          />
          <TextareaField
            id="ver-details"
            label="Supporting context"
            required
            rows={4}
            placeholder="Describe affiliation, public domain, or team contacts (demo text only)..."
            value={supportingDetails}
            onChange={(e) => setSupportingDetails(e.target.value)}
          />
          <label className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F6F8FA] hover:bg-white px-3 py-2.5 text-xs font-medium text-[#102A43] cursor-pointer">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Attach Supporting Document Metadata</span>
            <input type="file" accept=".pdf,.png,.jpg,.jpeg,.txt" onChange={handleEvidencePick} className="sr-only" />
          </label>
          {evidence.length > 0 && (
            <ul className="space-y-1 text-xs text-[#64748B]">
              {evidence.map((ev) => (
                <li key={ev.id} className="flex items-center gap-1.5">
                  <Paperclip className="h-3 w-3 text-[#15966B]" />
                  <span>{ev.fileName} ({ev.sizeLabel})</span>
                </li>
              ))}
            </ul>
          )}
          <Button variant="navy" fullWidth type="submit">
            Submit Verification Request
          </Button>
        </form>
      </div>
    </div>
  );
}
