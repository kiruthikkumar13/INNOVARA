import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Mail, CheckCircle2 } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Button } from '../../components/ui/Button';
import { InnovationCard } from '../../components/innovations/InnovationCard';
import { Modal } from '../../components/ui/Modal';
import { InputField, TextareaField } from '../../components/ui/FormControls';
import { useAuth } from '../../context/AuthContext';
import { usePlatformData } from '../../context/PlatformDataContext';
import { useToast } from '../../context/ToastContext';
import { getRoleDefinition } from '../../data/mockData';

export function CreatorProfilePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { creators, innovations, savedInnovationIds, toggleSaveInnovation, addRequest } =
    usePlatformData();
  const { addToast } = useToast();

  const [contactOpen, setContactOpen] = useState(false);
  const [senderName, setSenderName] = useState(user?.name ?? '');
  const [senderEmail, setSenderEmail] = useState(user?.email ?? '');
  const [message, setMessage] = useState('');

  const creator = creators.find((c) => c.id === id);
  const creatorProjects = innovations.filter(
    (i) => i.authorId === id && i.publicationStatus === 'Published' && i.visibility === 'Public',
  );

  // Fallback for newly created user profiles
  const displayName =
    creator?.name ??
    (user && user.id === id ? user.name : creatorProjects[0]?.authorName ?? '');

  if (!displayName) {
    return (
      <PublicLayout>
        <section className="py-24 px-4 text-center max-w-lg mx-auto space-y-4">
          <h1 className="text-2xl font-bold text-[#102A43]">Creator profile not found</h1>
          <Button variant="navy" onClick={() => navigate('/explore')}>
            Return to Marketplace
          </Button>
        </section>
      </PublicLayout>
    );
  }

  const org = creator?.organization ?? creatorProjects[0]?.institution ?? user?.organization ?? 'Independent';
  const loc = creator?.location ?? creatorProjects[0]?.location ?? user?.location ?? 'Global';
  const bio =
    creator?.bio ??
    (user && user.id === id ? user.bio : 'INNOVARA ecosystem contributor working on open, transparent innovations.');
  const roleLabel = getRoleDefinition(creator?.role ?? creatorProjects[0]?.authorRole ?? 'creator').label;
  const skills = creator?.skills ?? (user && user.id === id ? user.skills : []);

  const handleContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    addRequest({
      targetTitle: `Direct message to ${displayName}`,
      senderName: senderName.trim() || user?.name || 'Demo Visitor',
      senderRole: user?.role ?? 'creator',
      senderEmail: senderEmail.trim() || user?.email || 'visitor.demo@innovara.example',
      recipientName: displayName,
      type: 'Contact Creator',
      message: message.trim(),
    });
    setMessage('');
    setContactOpen(false);
    addToast({
      type: 'success',
      title: 'Message sent',
      description: `Recorded inside the requests queue for ${displayName}.`,
    });
  };

  return (
    <PublicLayout>
      <section className="bg-white border-b border-[#E2E8F0] py-10">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-6">
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#102A43]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Marketplace
          </Link>

          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium text-[#15966B]">
                {roleLabel} · {loc} · Sample Profile
              </p>
              <h1 className="text-3xl font-bold text-[#102A43] tracking-[-0.02em]">{displayName}</h1>
              <p className="text-sm font-medium text-[#172B3A]">{org}</p>
              <p className="text-sm text-[#64748B] leading-relaxed pt-1">{bio}</p>
              {skills.length > 0 && (
                <p className="text-xs text-[#64748B] pt-2">
                  <span className="font-semibold text-[#102A43]">Focus & Skills: </span>
                  {skills.join(' · ')}
                </p>
              )}
            </div>

            <Button
              variant="primary"
              onClick={() => {
                setSenderName(user?.name ?? '');
                setSenderEmail(user?.email ?? '');
                setContactOpen(true);
              }}
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Contact Creator
            </Button>
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-5">
          <h2 className="text-lg font-semibold text-[#102A43]">
            Published Innovations ({creatorProjects.length})
          </h2>
          {creatorProjects.length === 0 ? (
            <p className="text-sm text-[#64748B]">No public published listings yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {creatorProjects.map((item) => (
                <InnovationCard
                  key={item.id}
                  innovation={item}
                  saved={savedInnovationIds.includes(item.id)}
                  onToggleSave={(innId) => {
                    const saved = toggleSaveInnovation(innId);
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
      </section>

      <Modal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        title={`Contact ${displayName}`}
        subtitle={org}
        size="md"
      >
        <form onSubmit={handleContact} className="space-y-4">
          <InputField
            id="cc-name"
            label="Your name"
            required
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
          />
          <InputField
            id="cc-email"
            label="Email address"
            type="email"
            required
            value={senderEmail}
            onChange={(e) => setSenderEmail(e.target.value)}
          />
          <TextareaField
            id="cc-message"
            label="Message"
            required
            rows={4}
            placeholder="Introduce yourself and describe how you would like to connect..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2.5">
            <Button variant="outline" onClick={() => setContactOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Send Message
            </Button>
          </div>
        </form>
      </Modal>
    </PublicLayout>
  );
}
