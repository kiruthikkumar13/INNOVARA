import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Bookmark, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Innovation, RequestType } from '../../types';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { SafeImage } from '../ui/SafeImage';
import { SelectField, TextareaField } from '../ui/FormControls';
import { useAuth } from '../../context/AuthContext';
import { usePlatformData } from '../../context/PlatformDataContext';
import { useToast } from '../../context/ToastContext';

interface InnovationDetailModalProps {
  innovation: Innovation | null;
  onClose: () => void;
}

export function InnovationDetailModal({ innovation, onClose }: InnovationDetailModalProps) {
  const { user } = useAuth();
  const { savedInnovationIds, toggleSaveInnovation, addRequest } = usePlatformData();
  const { addToast } = useToast();
  const [showInquiryForm, setShowInquiryForm] = useState(false);
  const [inquiryType, setInquiryType] = useState<RequestType>('Collaboration');
  const [message, setMessage] = useState('');

  if (!innovation) return null;

  const isSaved = savedInnovationIds.includes(innovation.id);

  const handleToggleSave = () => {
    const nowSaved = toggleSaveInnovation(innovation.id);
    addToast({
      type: 'success',
      title: nowSaved ? 'Added to favourites' : 'Removed from favourites',
      description: innovation.title,
    });
  };

  const handleSendRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    addRequest({
      targetTitle: innovation.title,
      innovationId: innovation.id,
      senderName: user?.name ?? 'Guest Reviewer (Demo)',
      senderRole: user?.role ?? 'buyer',
      senderEmail: user?.email ?? 'guest.demo@innovara.example',
      recipientName: innovation.authorName,
      type: inquiryType,
      message: message.trim(),
    });
    setMessage('');
    setShowInquiryForm(false);
    addToast({
      type: 'success',
      title: `${inquiryType} recorded`,
      description: `Added to the activity queue for ${innovation.title}.`,
    });
  };

  return (
    <Modal
      open={Boolean(innovation)}
      onClose={() => {
        setShowInquiryForm(false);
        onClose();
      }}
      title={innovation.title}
      subtitle={`${innovation.category} · ${innovation.stage} · ${innovation.location}`}
      size="xl"
    >
      <div className="space-y-6">
        {innovation.imageUrl && (
          <SafeImage
            src={innovation.imageUrl}
            alt={innovation.title}
            title={innovation.title}
            aspectClass="aspect-[16/9]"
            className="rounded-lg"
          />
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0] text-xs text-[#64748B]">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <ShieldCheck className="h-4 w-4 text-[#15966B]" aria-hidden="true" />
            <span className="font-medium text-[#102A43]">{innovation.verificationState}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">Ref: {innovation.timestampRef}</span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to={`/innovation/${innovation.id}`}
              onClick={onClose}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#15966B] hover:underline mr-2"
            >
              Open full page
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Button variant="outline" size="sm" onClick={handleToggleSave}>
              <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-[#15966B] text-[#15966B]' : ''}`} />
              {isSaved ? 'Saved' : 'Save'}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-semibold text-[#102A43]">Problem Statement</h3>
            <p className="mt-1.5 text-sm text-[#172B3A] leading-relaxed">{innovation.problem}</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#102A43]">Proposed Solution</h3>
            <p className="mt-1.5 text-sm text-[#172B3A] leading-relaxed">{innovation.solution}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-4 border-t border-[#E2E8F0] text-sm">
          <div>
            <p className="text-xs text-[#64748B]">Creator & Institution</p>
            <Link
              to={`/creator/${innovation.authorId}`}
              onClick={onClose}
              className="mt-1 font-semibold text-[#102A43] hover:text-[#15966B] block"
            >
              {innovation.authorName}
            </Link>
            <p className="text-xs text-[#64748B]">{innovation.institution}</p>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Technologies</p>
            <p className="mt-1 text-sm text-[#172B3A]">{innovation.technologies.join(', ')}</p>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Target Funding / Pilot</p>
            <p className="mt-1 font-semibold text-[#102A43] font-mono tabular-nums">
              {innovation.fundingTarget}
            </p>
          </div>
        </div>

        {showInquiryForm ? (
          <form onSubmit={handleSendRequest} className="pt-4 border-t border-[#E2E8F0] space-y-4">
            <SelectField
              id="inquiry-type"
              label="Inquiry type"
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
            <TextareaField
              id="inquiry-message"
              label="Message to creator"
              required
              placeholder="Outline your question, collaboration offer, or purchase/licensing scope..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <div className="flex items-center justify-end gap-2.5">
              <Button variant="outline" size="sm" onClick={() => setShowInquiryForm(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit">
                <CheckCircle2 className="h-4 w-4" />
                Send Inquiry
              </Button>
            </div>
          </form>
        ) : (
          <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-end gap-2.5">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button variant="navy" onClick={() => setShowInquiryForm(true)}>
              Contact or Inquire
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}
