import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { InputField, SelectField, TextareaField } from '../ui/FormControls';
import { InnovationCategory, InnovationStage, MARKETPLACE_CATEGORIES } from '../../types';
import { buildInnovationFromForm } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { usePlatformData } from '../../context/PlatformDataContext';
import { useToast } from '../../context/ToastContext';

interface SubmitInnovationModalProps {
  open: boolean;
  onClose: () => void;
}

const STAGES: InnovationStage[] = ['Concept', 'Prototype', 'Pilot Testing', 'Ready to Scale'];

export function SubmitInnovationModal({ open, onClose }: SubmitInnovationModalProps) {
  const { user } = useAuth();
  const { addInnovation } = usePlatformData();
  const { addToast } = useToast();

  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [problem, setProblem] = useState('');
  const [solution, setSolution] = useState('');
  const [category, setCategory] = useState<InnovationCategory>('Student Projects');
  const [technologies, setTechnologies] = useState('React, TypeScript');
  const [stage, setStage] = useState<InnovationStage>('Concept');
  const [fundingTarget, setFundingTarget] = useState('$15,000');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 5 || summary.trim().length < 15) {
      setError('Enter a clear title and at least a short one-sentence summary.');
      return;
    }
    setError('');
    const author = user
      ? {
          id: user.id,
          name: user.name,
          role: user.role,
          organization: user.organization,
          location: user.location,
        }
      : {
          id: 'demo-student',
          name: 'Demo Innovator',
          role: 'student' as const,
          organization: 'Independent',
          location: 'Global',
        };

    const created = buildInnovationFromForm(
      {
        title,
        summary,
        description: summary,
        problem,
        solution,
        category,
        technologies,
        stage,
        fundingTarget,
        visibility: 'Public',
        publicationStatus: 'Published',
      },
      author,
    );
    addInnovation(created);
    addToast({
      type: 'success',
      title: 'Innovation published',
      description: `Timestamp reference assigned: ${created.timestampRef}`,
    });
    setTitle('');
    setSummary('');
    setProblem('');
    setSolution('');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Quick Publish Innovation"
      subtitle="Submit a concise listing now, or open the full multi-section submission editor."
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center justify-between text-xs bg-[#F6F8FA] border border-[#E2E8F0] rounded-lg px-3.5 py-2.5">
          <span className="text-[#64748B]">Need visibility controls, draft saving, or cover images?</span>
          <Link to="/publish" onClick={onClose} className="font-semibold text-[#15966B] hover:underline whitespace-nowrap ml-2">
            Open full form
          </Link>
        </div>

        {error && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
            {error}
          </p>
        )}
        <InputField
          id="inn-title"
          label="Innovation title"
          required
          placeholder="e.g., Community Flood Alert Acoustic Sensor"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SelectField
            id="inn-category"
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value as InnovationCategory)}
            options={MARKETPLACE_CATEGORIES.map((c) => ({ value: c, label: c }))}
          />
          <SelectField
            id="inn-stage"
            label="Current stage"
            value={stage}
            onChange={(e) => setStage(e.target.value as InnovationStage)}
            options={STAGES.map((s) => ({ value: s, label: s }))}
          />
        </div>
        <TextareaField
          id="inn-summary"
          label="Concise summary"
          required
          rows={2}
          placeholder="Describe what your idea does and who benefits in 1–2 plain sentences."
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextareaField
            id="inn-problem"
            label="Problem addressed"
            required
            rows={3}
            placeholder="What specific barrier exists today?"
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
          />
          <TextareaField
            id="inn-solution"
            label="Proposed solution"
            required
            rows={3}
            placeholder="How does your approach solve it practically?"
            value={solution}
            onChange={(e) => setSolution(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            id="inn-tech"
            label="Technologies"
            value={technologies}
            onChange={(e) => setTechnologies(e.target.value)}
          />
          <InputField
            id="inn-funding"
            label="Funding or pilot target"
            value={fundingTarget}
            onChange={(e) => setFundingTarget(e.target.value)}
          />
        </div>

        <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-end gap-2.5">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit">
            Publish Innovation
          </Button>
        </div>
      </form>
    </Modal>
  );
}
