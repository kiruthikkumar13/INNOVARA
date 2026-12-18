import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Pencil,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Button } from '../../components/ui/Button';
import { SafeImage } from '../../components/ui/SafeImage';
import { Modal } from '../../components/ui/Modal';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormControls';
import { useAuth } from '../../context/AuthContext';
import { usePlatformData } from '../../context/PlatformDataContext';
import { useToast } from '../../context/ToastContext';
import { RequestType } from '../../types';

export function InnovationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { innovations, creators, savedInnovationIds, toggleSaveInnovation, addRequest } =
    usePlatformData();
  const { addToast } = useToast();

  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryType, setInquiryType] = useState<RequestType>('Contact Creator');
  const [senderName, setSenderName] = useState(user?.name ?? '');
  const [senderEmail, setSenderEmail] = useState(user?.email ?? '');
  const [message, setMessage] = useState('');

  const innovation = innovations.find((item) => item.id === id);

  if (!innovation) {
    return (
      <PublicLayout>
        <section className="py-24 px-4 text-center max-w-lg mx-auto space-y-4">
          <h1 className="text-2xl font-bold text-[#102A43]">Innovation listing not found</h1>
          <p className="text-sm text-[#64748B]">
            This dossier may have been removed or is set to private.
          </p>
          <Button variant="navy" onClick={() => navigate('/explore')}>
            Return to Marketplace
          </Button>
        </section>
      </PublicLayout>
    );
  }

  const creator = creators.find((c) => c.id === innovation.authorId);
  const isSaved = savedInnovationIds.includes(innovation.id);
  const isOwner = Boolean(user && (user.id === innovation.authorId || user.name === innovation.authorName));

  const openInquiry = (type: RequestType) => {
    setInquiryType(type);
    setSenderName(user?.name ?? '');
    setSenderEmail(user?.email ?? '');
    setInquiryOpen(true);
  };

  const handleSubmitInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    addRequest({
      targetTitle: innovation.title,
      innovationId: innovation.id,
      senderName: senderName.trim() || user?.name || 'Guest Reviewer (Demo)',
      senderRole: user?.role ?? 'buyer',
      senderEmail: senderEmail.trim() || user?.email || 'reviewer.demo@innovara.example',
      recipientName: innovation.authorName,
      type: inquiryType,
      message: message.trim(),
    });
    addToast({
      type: 'success',
      title: `${inquiryType} sent`,
      description: `Recorded for ${innovation.authorName} inside the dashboard requests queue.`,
    });
    setMessage('');
    setInquiryOpen(false);
  };

  return (
    <PublicLayout>
      <section className="bg-white border-b border-[#E2E8F0] py-8">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-5">
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#102A43]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Innovation Marketplace
          </Link>

          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div className="space-y-2.5 max-w-3xl">
              <p className="text-xs font-medium text-[#15966B]">
                {innovation.category} · {innovation.stage} · {innovation.location}
                {innovation.publicationStatus === 'Draft' ? ' · Draft' : ''}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#102A43] tracking-[-0.02em]">
                {innovation.title}
              </h1>
              <p className="text-[15px] text-[#64748B] leading-relaxed">{innovation.summary}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {isOwner && (
                <Button variant="outline" size="sm" onClick={() => navigate(`/publish/${innovation.id}`)}>
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit Listing
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const saved = toggleSaveInnovation(innovation.id);
                  addToast({
                    type: 'success',
                    title: saved ? 'Added to favourites' : 'Removed from favourites',
                    description: innovation.title,
                  });
                }}
              >
                <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-[#15966B] text-[#15966B]' : ''}`} />
                {isSaved ? 'Saved' : 'Save'}
              </Button>
              <Button
                variant="navy"
                size="sm"
                onClick={() =>
                  navigate('/ai-lab', {
                    state: {
                      prefill: {
                        title: innovation.title,
                        problem: innovation.problem,
                        solution: innovation.solution,
                        category: innovation.category,
                        technology: innovation.technologies.join(', '),
                        targetAudience: innovation.targetUsers,
                        stage: innovation.stage,
                        resources: innovation.requiredResources,
                      },
                    },
                  })
                }
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Evaluate in AI Lab
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Content */}
          <div className="lg:col-span-8 space-y-6">
            {innovation.imageUrl && (
              <SafeImage
                src={innovation.imageUrl}
                alt={innovation.title}
                title={innovation.title}
                aspectClass="aspect-[16/9]"
                className="rounded-xl border border-[#E2E8F0]"
              />
            )}

            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-[#102A43]">Problem Statement</h2>
                <p className="mt-2 text-sm text-[#172B3A] leading-relaxed">{innovation.problem}</p>
              </div>
              <div className="pt-5 border-t border-[#E2E8F0]">
                <h2 className="text-lg font-semibold text-[#102A43]">Proposed Solution</h2>
                <p className="mt-2 text-sm text-[#172B3A] leading-relaxed">{innovation.solution}</p>
              </div>
              <div className="pt-5 border-t border-[#E2E8F0]">
                <h2 className="text-lg font-semibold text-[#102A43]">Detailed Description</h2>
                <p className="mt-2 text-sm text-[#172B3A] leading-relaxed">{innovation.description}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 border-t border-[#E2E8F0]">
                <div>
                  <h3 className="text-sm font-semibold text-[#102A43]">Required Resources</h3>
                  <p className="mt-1.5 text-sm text-[#64748B] leading-relaxed">
                    {innovation.requiredResources}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#102A43]">Collaboration Requirements</h3>
                  <p className="mt-1.5 text-sm text-[#64748B] leading-relaxed">
                    {innovation.collaborationRequirements}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
              <h2 className="text-base font-semibold text-[#102A43]">Technical & Impact Profile</h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
                <div>
                  <dt className="text-xs text-[#64748B]">Technologies</dt>
                  <dd className="mt-1 text-[#172B3A]">{innovation.technologies.join(' · ')}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#64748B]">Target Users</dt>
                  <dd className="mt-1 text-[#172B3A]">{innovation.targetUsers}</dd>
                </div>
                {innovation.sdgTags.length > 0 && (
                  <div>
                    <dt className="text-xs text-[#64748B]">Topic Tags</dt>
                    <dd className="mt-1 text-[#172B3A]">{innovation.sdgTags.join(' · ')}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-xs text-[#64748B]">Funding / Pilot Target</dt>
                  <dd className="mt-1 font-mono font-medium text-[#102A43] tabular-nums">
                    {innovation.fundingTarget}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Right Rail: Inquiries & Creator */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
              <h2 className="text-base font-semibold text-[#102A43]">Connect & Inquire</h2>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Send a structured request directly to the creator. Inquiries sync immediately with
                role dashboards.
              </p>
              <div className="space-y-2.5">
                <Button variant="primary" fullWidth onClick={() => openInquiry('Collaboration')}>
                  Collaboration Inquiry
                </Button>
                <Button variant="navy" fullWidth onClick={() => openInquiry('Purchase Inquiry')}>
                  Purchase Inquiry
                </Button>
                <Button variant="outline" fullWidth onClick={() => openInquiry('Licensing Inquiry')}>
                  Licensing Inquiry
                </Button>
                <Button variant="ghost" fullWidth onClick={() => openInquiry('Contact Creator')}>
                  Contact Creator
                </Button>
              </div>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-3">
              <p className="text-xs font-medium text-[#64748B]">Creator Profile</p>
              <Link
                to={`/creator/${innovation.authorId}`}
                className="text-base font-semibold text-[#102A43] hover:text-[#15966B] block"
              >
                {innovation.authorName}
              </Link>
              <p className="text-xs text-[#64748B]">
                {innovation.institution} · {innovation.location}
              </p>
              {creator && (
                <p className="text-sm text-[#172B3A] leading-relaxed pt-1">{creator.bio}</p>
              )}
              <div className="pt-2">
                <Link
                  to={`/creator/${innovation.authorId}`}
                  className="text-xs font-semibold text-[#15966B] hover:underline"
                >
                  View creator profile & projects
                </Link>
              </div>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-2 text-xs text-[#64748B]">
              <div className="flex items-center gap-2 text-[#102A43] font-semibold">
                <ShieldCheck className="h-4 w-4 text-[#15966B]" aria-hidden="true" />
                <span>Attribution Record</span>
              </div>
              <p className="font-mono tabular-nums text-[#172B3A]">Ref: {innovation.timestampRef}</p>
              <p>Status: {innovation.verificationState}</p>
              <p>Visibility: {innovation.visibility}</p>
              <p>Updated: {innovation.updatedAt}</p>
              {innovation.isSampleData && <p className="text-[#15966B]">Demonstration listing</p>}
            </div>
          </div>
        </div>
      </section>

      <Modal
        open={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
        title={inquiryType}
        subtitle={`${innovation.title} · Recipient: ${innovation.authorName}`}
        size="md"
      >
        <form onSubmit={handleSubmitInquiry} className="space-y-4">
          <SelectField
            id="detail-inq-type"
            label="Inquiry category"
            value={inquiryType}
            onChange={(e) => setInquiryType(e.target.value as RequestType)}
            options={[
              { value: 'Contact Creator', label: 'Contact Creator' },
              { value: 'Collaboration', label: 'Collaboration Inquiry' },
              { value: 'Purchase Inquiry', label: 'Purchase Inquiry' },
              { value: 'Licensing Inquiry', label: 'Licensing Inquiry' },
              { value: 'Investor Interest', label: 'Investor Interest' },
            ]}
          />
          <InputField
            id="detail-inq-name"
            label="Your name"
            required
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
          />
          <InputField
            id="detail-inq-email"
            label="Email address"
            type="email"
            required
            value={senderEmail}
            onChange={(e) => setSenderEmail(e.target.value)}
          />
          <TextareaField
            id="detail-inq-msg"
            label="Message"
            required
            rows={4}
            placeholder="Share relevant context, proposed collaboration terms, pilot scope, or licensing questions..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2.5">
            <Button variant="outline" onClick={() => setInquiryOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Send {inquiryType}
            </Button>
          </div>
        </form>
      </Modal>
    </PublicLayout>
  );
}
