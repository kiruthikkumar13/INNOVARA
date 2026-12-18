import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, CheckCircle2, Eye, Lock, Users } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Button } from '../../components/ui/Button';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormControls';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { Modal } from '../../components/ui/Modal';
import { SafeImage } from '../../components/ui/SafeImage';
import { MEDIA_ASSETS } from '../../data/mockData';
import { buildInnovationFromForm } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { usePlatformData } from '../../context/PlatformDataContext';
import { useToast } from '../../context/ToastContext';
import {
  InnovationCategory,
  InnovationPublicationStatus,
  InnovationStage,
  InnovationVisibility,
  MARKETPLACE_CATEGORIES,
} from '../../types';

const STAGES: InnovationStage[] = ['Concept', 'Prototype', 'Pilot Testing', 'Ready to Scale'];

const PRESET_IMAGES = [
  { label: 'No cover photo (Category card)', url: '' },
  { label: 'Hardware sensor prototype', url: MEDIA_ASSETS.waterSensor },
  { label: 'Agricultural field unit', url: MEDIA_ASSETS.agriSoil },
  { label: 'Assistive Braille tablet', url: MEDIA_ASSETS.brailleSlate },
  { label: 'Collaborative lab studio', url: MEDIA_ASSETS.heroLab },
];

const VISIBILITY_OPTIONS: Array<{
  id: InnovationVisibility;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'Private',
    label: 'Private',
    desc: 'Visible only inside your own workspace while refining ideas or seeking IP advice.',
    icon: Lock,
  },
  {
    id: 'Selected collaborators',
    label: 'Selected collaborators',
    desc: 'Shared only with invited team members and mentors during active review.',
    icon: Users,
  },
  {
    id: 'Public',
    label: 'Public',
    desc: 'Listed in the Innovation Marketplace for discovery, inquiries, and opportunities.',
    icon: Eye,
  },
];

export function PublishInnovationPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { innovations, addInnovation, updateInnovation } = usePlatformData();
  const { addToast } = useToast();

  const existing = id ? innovations.find((item) => item.id === id) : undefined;
  const isEditing = Boolean(existing);

  const [title, setTitle] = useState('');
  const [problem, setProblem] = useState('');
  const [solution, setSolution] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<InnovationCategory>('Software and Applications');
  const [technologies, setTechnologies] = useState('');
  const [targetUsers, setTargetUsers] = useState('');
  const [stage, setStage] = useState<InnovationStage>('Concept');
  const [requiredResources, setRequiredResources] = useState('');
  const [fundingTarget, setFundingTarget] = useState('');
  const [collaborationRequirements, setCollaborationRequirements] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [sdg, setSdg] = useState('');
  const [visibility, setVisibility] = useState<InnovationVisibility>('Public');
  const [selectedCollaborators, setSelectedCollaborators] = useState('');
  const [ownershipDeclared, setOwnershipDeclared] = useState(false);
  const [ownershipStatement, setOwnershipStatement] = useState('');
  const [showDisclosureModal, setShowDisclosureModal] = useState(false);
  const [disclosureAck, setDisclosureAck] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formBanner, setFormBanner] = useState('');

  useEffect(() => {
    if (!existing) return;
    setTitle(existing.title);
    setProblem(existing.problem);
    setSolution(existing.solution);
    setDescription(existing.description);
    setCategory(existing.category);
    setTechnologies(existing.technologies.join(', '));
    setTargetUsers(existing.targetUsers);
    setStage(existing.stage);
    setRequiredResources(existing.requiredResources);
    setFundingTarget(existing.fundingTarget);
    setCollaborationRequirements(existing.collaborationRequirements);
    setImageUrl(existing.imageUrl ?? '');
    setSdg(existing.sdgTags.join(', '));
    setVisibility(existing.visibility);
    setSelectedCollaborators((existing.selectedCollaborators ?? []).join(', '));
    setOwnershipDeclared(Boolean(existing.ownershipDeclared));
    setOwnershipStatement(existing.ownershipStatement ?? '');
  }, [existing]);

  const validate = (status: InnovationPublicationStatus) => {
    const nextErrors: Record<string, string> = {};
    if (title.trim().length < 5) {
      nextErrors.title = 'Enter a descriptive innovation title (at least 5 characters).';
    }
    if (status === 'Published') {
      if (problem.trim().length < 20) {
        nextErrors.problem = 'Describe the problem clearly (at least 20 characters).';
      }
      if (solution.trim().length < 20) {
        nextErrors.solution = 'Explain your proposed solution (at least 20 characters).';
      }
      if (description.trim().length < 25) {
        nextErrors.description = 'Add a brief full description (at least 25 characters).';
      }
      if (!technologies.trim()) {
        nextErrors.technologies = 'List at least one technology, material, or method.';
      }
      if (!targetUsers.trim()) {
        nextErrors.targetUsers = 'Specify the target users or beneficiaries.';
      }
      if (!requiredResources.trim()) {
        nextErrors.requiredResources = 'State what resources are required to move forward.';
      }
      if (!collaborationRequirements.trim()) {
        nextErrors.collaborationRequirements = 'Outline who you would like to collaborate with.';
      }
    }
    if (
      imageUrl.trim() &&
      !(
        imageUrl.trim().startsWith('/src/') ||
        imageUrl.trim().startsWith('https://') ||
        imageUrl.trim().startsWith('http://')
      )
    ) {
      nextErrors.imageUrl = 'Use a valid https:// URL or pick a preset image.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const executeSave = (status: InnovationPublicationStatus) => {
    setFormBanner('');
    if (!validate(status)) {
      setFormBanner(
        status === 'Published'
          ? 'Review the highlighted fields before publishing.'
          : 'Enter at least a valid title before saving a draft.',
      );
      return;
    }

    const author = user
      ? {
          id: user.id,
          name: user.name,
          role: user.role,
          organization: user.organization,
          location: user.location,
        }
      : {
          id: existing?.authorId ?? 'demo-student',
          name: existing?.authorName ?? 'Demo Innovator',
          role: existing?.authorRole ?? ('student' as const),
          organization: existing?.institution ?? 'Independent',
          location: existing?.location ?? 'Global',
        };

    const record = buildInnovationFromForm(
      {
        id: existing?.id,
        title,
        summary: description.trim().slice(0, 175) || solution.trim().slice(0, 175),
        description: description.trim() || solution.trim(),
        problem: problem.trim() || 'Draft in progress',
        solution: solution.trim() || 'Draft in progress',
        category,
        technologies: technologies.trim() || 'In scoping',
        targetUsers: targetUsers.trim() || 'To be defined',
        stage,
        fundingTarget: fundingTarget.trim() || 'Not specified',
        requiredResources: requiredResources.trim() || 'To be defined',
        collaborationRequirements: collaborationRequirements.trim() || 'To be defined',
        sdg,
        imageUrl: imageUrl.trim() || undefined,
        visibility,
        publicationStatus: status,
        existingCreatedAt: existing?.createdAt,
        existingTimestampRef: existing?.timestampRef,
        ownershipDeclared,
        ownershipStatement,
        selectedCollaborators: selectedCollaborators
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        existingVersionHistory: existing?.versionHistory,
      },
      author,
    );

    if (isEditing) {
      updateInnovation(record);
    } else {
      addInnovation(record);
    }

    addToast({
      type: 'success',
      title:
        status === 'Draft'
          ? 'Draft saved to workspace'
          : isEditing
          ? 'Innovation updated'
          : 'Innovation published',
      description: `${record.title} · ${record.visibility} · Ref ${record.timestampRef}`,
    });

    if (status === 'Draft' || visibility !== 'Public') {
      navigate('/dashboard/innovations');
    } else {
      navigate(`/innovation/${record.id}`);
    }
  };

  const handleSave = (status: InnovationPublicationStatus) => {
    setFormBanner('');
    if (!validate(status)) {
      setFormBanner(
        status === 'Published'
          ? 'Review the highlighted fields before publishing.'
          : 'Enter at least a valid title before saving a draft.',
      );
      return;
    }
    if (status === 'Published' && visibility === 'Public') {
      setDisclosureAck(false);
      setShowDisclosureModal(true);
      return;
    }
    executeSave(status);
  };

  return (
    <PublicLayout>
      <section className="bg-white border-b border-[#E2E8F0] py-10">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-3">
          <Link
            to={existing ? `/innovation/${existing.id}` : '/explore'}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#102A43]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {existing ? 'Back to Innovation Details' : 'Back to Marketplace'}
          </Link>
          <p className="text-xs font-medium text-[#15966B]">
            {isEditing ? 'Edit Innovation Dossier' : 'Publish Innovation'} · Local Demo Persistence
          </p>
          <h1 className="text-3xl font-bold text-[#102A43] tracking-[-0.02em]">
            {isEditing ? `Editing: ${existing?.title}` : 'Submit a New Innovation'}
          </h1>
          <p className="text-sm text-[#64748B] leading-relaxed max-w-2xl">
            Document your idea across four structured sections. Save as a private draft at any
            point, or publish publicly to connect with collaborators, buyers, and grantmakers.
          </p>
        </div>
      </section>

      <section className="py-10 px-4 sm:px-6 lg:px-8">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSave('Published');
          }}
          className="mx-auto max-w-4xl space-y-6"
          noValidate
        >
          {formBanner && <ErrorBanner message={formBanner} title="Validation needed" />}

          {/* Section 01: Core Idea */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-5">
            <div className="pb-3 border-b border-[#E2E8F0]">
              <p className="font-mono text-xs text-[#15966B] tabular-nums">01.</p>
              <h2 className="text-lg font-semibold text-[#102A43]">Core Idea & Narrative</h2>
            </div>

            <InputField
              id="pub-title"
              label="Innovation title"
              required
              placeholder="e.g., Community Flood Alert Acoustic Sensor"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              error={errors.title}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SelectField
                id="pub-category"
                label="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value as InnovationCategory)}
                options={MARKETPLACE_CATEGORIES.map((c) => ({ value: c, label: c }))}
              />
              <SelectField
                id="pub-stage"
                label="Current development stage"
                value={stage}
                onChange={(e) => setStage(e.target.value as InnovationStage)}
                options={STAGES.map((s) => ({ value: s, label: s }))}
              />
            </div>

            <TextareaField
              id="pub-problem"
              label="Problem statement"
              required
              rows={3}
              placeholder="What specific problem exists today, and who experiences it?"
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              error={errors.problem}
            />

            <TextareaField
              id="pub-solution"
              label="Proposed solution"
              required
              rows={3}
              placeholder="Explain clearly how your approach resolves this barrier."
              value={solution}
              onChange={(e) => setSolution(e.target.value)}
              error={errors.solution}
            />

            <TextareaField
              id="pub-description"
              label="Full description"
              required
              rows={4}
              placeholder="Describe how the innovation operates, key design choices, and current progress."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              error={errors.description}
            />
          </div>

          {/* Section 02: Technical & Audience */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-5">
            <div className="pb-3 border-b border-[#E2E8F0]">
              <p className="font-mono text-xs text-[#15966B] tabular-nums">02.</p>
              <h2 className="text-lg font-semibold text-[#102A43]">Technologies & Target Users</h2>
            </div>

            <InputField
              id="pub-tech"
              label="Technologies, materials, or methods"
              required
              helperText="Separate items with commas (e.g., React, ESP32, Bio-Composites, Python)"
              value={technologies}
              onChange={(e) => setTechnologies(e.target.value)}
              error={errors.technologies}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                id="pub-users"
                label="Target users"
                required
                placeholder="e.g., Rural clinics, public school educators"
                value={targetUsers}
                onChange={(e) => setTargetUsers(e.target.value)}
                error={errors.targetUsers}
              />
              <InputField
                id="pub-sdg"
                label="Optional topic tags"
                placeholder="e.g., Web, AI, Hardware, Design, Healthcare (optional)"
                helperText="Submit projects in any domain; separate tags with commas"
                value={sdg}
                onChange={(e) => setSdg(e.target.value)}
              />
            </div>
          </div>

          {/* Section 03: Resources & Collaboration */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-5">
            <div className="pb-3 border-b border-[#E2E8F0]">
              <p className="font-mono text-xs text-[#15966B] tabular-nums">03.</p>
              <h2 className="text-lg font-semibold text-[#102A43]">Resources & Collaboration</h2>
            </div>

            <TextareaField
              id="pub-resources"
              label="Required resources"
              required
              rows={3}
              placeholder="List lab equipment, testing sites, components, cloud hosting, or funding needs."
              value={requiredResources}
              onChange={(e) => setRequiredResources(e.target.value)}
              error={errors.requiredResources}
            />

            <TextareaField
              id="pub-collab"
              label="Collaboration requirements"
              required
              rows={3}
              placeholder="Describe roles needed, expected weekly commitment, or mentorship goals."
              value={collaborationRequirements}
              onChange={(e) => setCollaborationRequirements(e.target.value)}
              error={errors.collaborationRequirements}
            />

            <InputField
              id="pub-funding"
              label="Estimated funding or pilot target (optional)"
              placeholder="e.g., $20,000"
              value={fundingTarget}
              onChange={(e) => setFundingTarget(e.target.value)}
            />
          </div>

          {/* Section 04: Imagery & Visibility */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-6">
            <div className="pb-3 border-b border-[#E2E8F0]">
              <p className="font-mono text-xs text-[#15966B] tabular-nums">04.</p>
              <h2 className="text-lg font-semibold text-[#102A43]">Visual Cover & Visibility</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              <div className="md:col-span-7 space-y-4">
                <SelectField
                  id="pub-preset-img"
                  label="Select a cover visual"
                  value={PRESET_IMAGES.some((p) => p.url === imageUrl) ? imageUrl : ''}
                  onChange={(e) => setImageUrl(e.target.value)}
                  options={PRESET_IMAGES.map((p) => ({ value: p.url, label: p.label }))}
                />
                <InputField
                  id="pub-img-url"
                  label="Or enter an external image URL (optional)"
                  placeholder="https://example.org/prototype-photo.jpg"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  error={errors.imageUrl}
                />
              </div>
              <div className="md:col-span-5">
                <SafeImage
                  src={imageUrl || undefined}
                  alt="Cover preview"
                  title={title || 'Innovation cover preview'}
                  aspectClass="aspect-[4/3]"
                  className="rounded-lg border border-[#E2E8F0]"
                />
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <p className="text-sm font-medium text-[#172B3A]">Visibility</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {VISIBILITY_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = visibility === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setVisibility(opt.id)}
                      className={`text-left rounded-lg p-4 border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#102A43] text-white border-[#102A43]'
                          : 'bg-[#F6F8FA] text-[#172B3A] border-[#E2E8F0] hover:border-[#15966B]'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-sm font-semibold">
                        <Icon className={`h-4 w-4 ${active ? 'text-[#20B486]' : 'text-[#15966B]'}`} />
                        {opt.label}
                      </div>
                      <p className={`mt-1.5 text-xs leading-relaxed ${active ? 'text-white/75' : 'text-[#64748B]'}`}>
                        {opt.desc}
                      </p>
                    </button>
                  );
                })}
              </div>

              {visibility === 'Selected collaborators' && (
                <div className="pt-3">
                  <InputField
                    id="pub-collabs"
                    label="Authorized collaborators (comma-separated emails or names)"
                    placeholder="e.g., advisor@university.edu, mentor.demo@innovara.example"
                    value={selectedCollaborators}
                    onChange={(e) => setSelectedCollaborators(e.target.value)}
                  />
                </div>
              )}

              <div className="pt-4 mt-4 border-t border-[#E2E8F0] space-y-3">
                <p className="text-sm font-medium text-[#172B3A]">Ownership & Confidentiality Declaration</p>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Submission timestamps organize draft history inside INNOVARA only. They are{' '}
                  <strong>not</strong> patents, legal ownership certificates, or guaranteed proof of
                  intellectual property ownership.
                </p>
                <label className="flex items-start gap-2.5 text-xs text-[#172B3A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ownershipDeclared}
                    onChange={(e) => setOwnershipDeclared(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#15966B]"
                  />
                  <span>
                    I declare that this submission represents original work or authorized team work
                    with appropriate credit given to all contributors.
                  </span>
                </label>
                <TextareaField
                  id="pub-ownership-note"
                  label="Attribution / co-creator note (optional)"
                  rows={2}
                  placeholder="List co-authors, supervising faculty, or license preferences..."
                  value={ownershipStatement}
                  onChange={(e) => setOwnershipStatement(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Button variant="ghost" onClick={() => navigate(-1)}>
              Cancel
            </Button>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button variant="outline" onClick={() => handleSave('Draft')}>
                Save Draft
              </Button>
              <Button variant="primary" size="lg" type="submit">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {isEditing ? 'Save & Publish Changes' : 'Publish Innovation'}
              </Button>
            </div>
          </div>
        </form>
      </section>

      <Modal
        open={showDisclosureModal}
        onClose={() => setShowDisclosureModal(false)}
        title="Review Public Disclosure Risks Before Publishing"
        subtitle={title || 'Public Innovation Submission'}
        size="md"
      >
        <div className="space-y-4 text-sm">
          <div className="flex items-start gap-2.5 rounded-lg bg-[#EAB308]/12 border border-[#EAB308]/35 p-3.5 text-xs text-[#102A43] leading-relaxed">
            <AlertTriangle className="h-4 w-4 text-[#B45309] shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              Publishing with <strong>Public</strong> visibility makes your concept readable by any
              visitor. Public disclosure may affect patent novelty deadlines or expose sensitive
              implementation details. INNOVARA timestamps are <strong>not</strong> patents or legal
              ownership certificates.
            </p>
          </div>
          <label className="flex items-start gap-2.5 text-xs text-[#172B3A] cursor-pointer">
            <input
              type="checkbox"
              checked={disclosureAck}
              onChange={(e) => setDisclosureAck(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#15966B]"
            />
            <span>
              I understand these public disclosure risks and want to publish this dossier publicly.
            </span>
          </label>
          <div className="flex flex-wrap justify-end gap-2.5 pt-2 border-t border-[#E2E8F0]">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setVisibility('Private');
                setShowDisclosureModal(false);
              }}
            >
              Switch to Private
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={!disclosureAck}
              onClick={() => {
                setShowDisclosureModal(false);
                executeSave('Published');
              }}
            >
              Acknowledge & Publish
            </Button>
          </div>
        </div>
      </Modal>
    </PublicLayout>
  );
}
