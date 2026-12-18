import React, { useMemo, useState } from 'react';
import { Plus, Users } from 'lucide-react';
import { Button } from '../ui/Button';
import { SearchBar } from '../ui/SearchBar';
import { EmptyState } from '../ui/EmptyState';
import { Modal } from '../ui/Modal';
import { InputField, SelectField, TextareaField } from '../ui/FormControls';
import { ErrorBanner } from '../ui/ErrorBanner';
import { useAuth } from '../../context/AuthContext';
import { usePlatformData } from '../../context/PlatformDataContext';
import { useToast } from '../../context/ToastContext';
import { InnovationStage, TeamProject } from '../../types';

const STAGES: InnovationStage[] = ['Concept', 'Prototype', 'Pilot Testing', 'Ready to Scale'];

export function TeamFinderSection() {
  const { user } = useAuth();
  const {
    teamProjects,
    teamApplications,
    addTeamProject,
    applyToTeamProject,
    updateTeamApplicationStatus,
  } = usePlatformData();
  const { addToast } = useToast();

  const [view, setView] = useState<'browse' | 'applications'>('browse');
  const [query, setQuery] = useState('');
  const [techFilter, setTechFilter] = useState('All');
  const [stageFilter, setStageFilter] = useState<'All' | InnovationStage>('All');
  const [postOpen, setPostOpen] = useState(false);
  const [detailProject, setDetailProject] = useState<TeamProject | null>(null);
  const [applyProject, setApplyProject] = useState<TeamProject | null>(null);

  // Post project form
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [problem, setProblem] = useState('');
  const [technologies, setTechnologies] = useState('');
  const [skillsRequired, setSkillsRequired] = useState('');
  const [teammatesNeeded, setTeammatesNeeded] = useState('2');
  const [stage, setStage] = useState<InnovationStage>('Concept');
  const [commitment, setCommitment] = useState('5–6 hrs / week · 8 weeks');
  const [deadline, setDeadline] = useState('2027-03-15');
  const [expectations, setExpectations] = useState('');
  const [postError, setPostError] = useState('');

  // Apply form
  const [applicantName, setApplicantName] = useState(user?.name ?? '');
  const [applicantEmail, setApplicantEmail] = useState(user?.email ?? '');
  const [applicantSkills, setApplicantSkills] = useState(user?.skills.join(', ') ?? '');
  const [applyMessage, setApplyMessage] = useState('');

  const allTechnologies = useMemo(() => {
    const set = new Set<string>();
    teamProjects.forEach((p) => p.technologies.forEach((t) => set.add(t)));
    return ['All', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [teamProjects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return teamProjects.filter((p) => {
      if (techFilter !== 'All' && !p.technologies.includes(techFilter)) return false;
      if (stageFilter !== 'All' && p.stage !== stageFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.problem.toLowerCase().includes(q) ||
        p.skillsRequired.some((s) => s.toLowerCase().includes(q)) ||
        p.technologies.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [teamProjects, query, techFilter, stageFilter]);

  const handlePostProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      title.trim().length < 5 ||
      description.trim().length < 15 ||
      problem.trim().length < 12 ||
      !skillsRequired.trim()
    ) {
      setPostError('Fill in the project title, description, problem statement, and required skills.');
      return;
    }
    setPostError('');
    const created: TeamProject = {
      id: `tp-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      problem: problem.trim(),
      technologies: technologies
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      skillsRequired: skillsRequired
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      teammatesNeeded: Math.max(1, Number(teammatesNeeded) || 1),
      stage,
      commitment: commitment.trim() || 'Flexible',
      deadline: deadline || '2027-03-31',
      expectations: expectations.trim() || 'Clear communication and shared project attribution.',
      ownerId: user?.id ?? 'demo-student',
      ownerName: user?.name ?? 'Student Creator (Demo)',
      institution: user?.organization ?? 'INNOVARA Student Commons',
      createdAt: new Date().toISOString().slice(0, 10),
      isSampleData: false,
    };
    addTeamProject(created);
    addToast({
      type: 'success',
      title: 'Team project published',
      description: `${created.title} is now open for student applications.`,
    });
    setTitle('');
    setDescription('');
    setProblem('');
    setTechnologies('');
    setSkillsRequired('');
    setExpectations('');
    setPostOpen(false);
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyProject || !applyMessage.trim()) return;
    applyToTeamProject({
      projectId: applyProject.id,
      projectTitle: applyProject.title,
      ownerId: applyProject.ownerId,
      applicantId: user?.id ?? 'demo-applicant',
      applicantName: applicantName.trim() || user?.name || 'Student Applicant (Demo)',
      applicantEmail: applicantEmail.trim() || user?.email || 'student.demo@innovara.example',
      skills: applicantSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      message: applyMessage.trim(),
    });
    addToast({
      type: 'success',
      title: 'Application submitted',
      description: `Track status inside Team Applications for "${applyProject.title}".`,
    });
    setApplyMessage('');
    setApplyProject(null);
    setView('applications');
  };

  const pendingCount = teamApplications.filter((a) => a.status === 'Pending').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#F6F8FA] border border-[#E2E8F0] rounded-lg self-start">
          <button
            type="button"
            onClick={() => setView('browse')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              view === 'browse' ? 'bg-white text-[#102A43] shadow-sm' : 'text-[#64748B] hover:text-[#102A43]'
            }`}
          >
            Open Team Projects ({teamProjects.length})
          </button>
          <button
            type="button"
            onClick={() => setView('applications')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              view === 'applications' ? 'bg-white text-[#102A43] shadow-sm' : 'text-[#64748B] hover:text-[#102A43]'
            }`}
          >
            Applications & Review ({teamApplications.length}
            {pendingCount > 0 ? ` · ${pendingCount} pending` : ''})
          </button>
        </div>

        <Button variant="primary" size="sm" onClick={() => setPostOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Post Project Seeking Team
        </Button>
      </div>

      {view === 'browse' ? (
        <div className="space-y-5">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder="Search by skill, problem, or project title..."
              className="md:col-span-6"
            />
            <div className="md:col-span-3">
              <label htmlFor="tf-tech" className="sr-only">Filter by technology</label>
              <select
                id="tf-tech"
                value={techFilter}
                onChange={(e) => setTechFilter(e.target.value)}
                className="w-full rounded-lg bg-white border border-[#E2E8F0] px-3 py-2.5 text-sm text-[#172B3A] min-h-[42px]"
              >
                {allTechnologies.map((tech) => (
                  <option key={tech} value={tech}>
                    {tech === 'All' ? 'All technologies' : tech}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-3">
              <label htmlFor="tf-stage" className="sr-only">Filter by stage</label>
              <select
                id="tf-stage"
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value as 'All' | InnovationStage)}
                className="w-full rounded-lg bg-white border border-[#E2E8F0] px-3 py-2.5 text-sm text-[#172B3A] min-h-[42px]"
              >
                <option value="All">All stages</option>
                {STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No matching team projects"
              description="Try clearing your skill search or technology filter, or post your own project looking for collaborators."
              actionLabel="Reset Filters"
              onAction={() => {
                setQuery('');
                setTechFilter('All');
                setStageFilter('All');
              }}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filtered.map((proj) => (
                <article
                  key={proj.id}
                  className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-[#64748B]">
                      {proj.stage} · {proj.teammatesNeeded} teammate{proj.teammatesNeeded === 1 ? '' : 's'} needed · Due{' '}
                      <span className="font-mono tabular-nums">{proj.deadline}</span>
                    </p>
                    <h3 className="mt-2 text-lg font-semibold text-[#102A43]">{proj.title}</h3>
                    <p className="mt-2 text-sm text-[#64748B] leading-relaxed">{proj.description}</p>
                    <div className="mt-3 space-y-1 text-xs text-[#172B3A]">
                      <p>
                        <span className="font-medium text-[#64748B]">Skills needed: </span>
                        {proj.skillsRequired.join(' · ')}
                      </p>
                      <p>
                        <span className="font-medium text-[#64748B]">Tech: </span>
                        {proj.technologies.join(' · ')}
                      </p>
                      <p>
                        <span className="font-medium text-[#64748B]">Commitment: </span>
                        {proj.commitment}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs min-w-0">
                      <p className="font-medium text-[#102A43] truncate">{proj.ownerName}</p>
                      <p className="text-[#64748B] truncate">{proj.institution}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => setDetailProject(proj)}>
                        Details
                      </Button>
                      <Button
                        variant="navy"
                        size="sm"
                        onClick={() => {
                          setApplicantName(user?.name ?? '');
                          setApplicantEmail(user?.email ?? '');
                          setApplicantSkills(user?.skills.join(', ') ?? '');
                          setApplyProject(proj);
                        }}
                      >
                        Apply to Join
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {teamApplications.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No team applications yet"
              description="Apply to an open student project or wait for peers to respond to your posted listing."
              actionLabel="Browse Open Projects"
              onAction={() => setView('browse')}
            />
          ) : (
            <div className="bg-white border border-[#E2E8F0] rounded-xl divide-y divide-[#E2E8F0]">
              {teamApplications.map((app) => (
                <div
                  key={app.id}
                  className="p-6 flex flex-col lg:flex-row lg:items-start justify-between gap-4"
                >
                  <div className="space-y-1.5 max-w-3xl">
                    <p className="text-xs text-[#64748B]">
                      {app.projectTitle} · Applied{' '}
                      <span className="font-mono tabular-nums">{app.createdAt}</span>
                    </p>
                    <h3 className="text-base font-semibold text-[#102A43]">{app.applicantName}</h3>
                    <p className="text-xs text-[#15966B]">
                      Skills: {app.skills.join(' · ') || 'General contributor'}
                    </p>
                    <p className="text-sm text-[#64748B] leading-relaxed">{app.message}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <span className="text-xs font-semibold text-[#102A43] mr-1">{app.status}</span>
                    {app.status === 'Pending' && (
                      <>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => {
                            updateTeamApplicationStatus(app.id, 'Accepted');
                            addToast({ type: 'success', title: 'Application accepted', description: app.applicantName });
                          }}
                        >
                          Accept
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            updateTeamApplicationStatus(app.id, 'Rejected');
                            addToast({ type: 'info', title: 'Application rejected', description: app.applicantName });
                          }}
                        >
                          Reject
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

      {/* Post Team Project Modal */}
      <Modal
        open={postOpen}
        onClose={() => setPostOpen(false)}
        title="Post a Project Seeking Teammates"
        subtitle="Share clear expectations so fellow students know how they can contribute fairly."
        size="lg"
      >
        <form onSubmit={handlePostProject} className="space-y-4">
          {postError && <ErrorBanner message={postError} />}
          <InputField
            id="tp-title"
            label="Project title"
            required
            placeholder="e.g., Campus Solar E-Bike Charging Monitor"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <TextareaField
            id="tp-desc"
            label="Project description"
            required
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <TextareaField
            id="tp-problem"
            label="Problem being solved"
            required
            rows={2}
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              id="tp-tech-in"
              label="Technologies"
              helperText="Comma-separated"
              placeholder="React, Python, ESP32"
              value={technologies}
              onChange={(e) => setTechnologies(e.target.value)}
            />
            <InputField
              id="tp-skills-in"
              label="Skills required"
              required
              helperText="Comma-separated"
              placeholder="Frontend UI, CAD, User Research"
              value={skillsRequired}
              onChange={(e) => setSkillsRequired(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <InputField
              id="tp-count"
              label="Teammates needed"
              type="number"
              min="1"
              max="10"
              value={teammatesNeeded}
              onChange={(e) => setTeammatesNeeded(e.target.value)}
            />
            <SelectField
              id="tp-stage-in"
              label="Development stage"
              value={stage}
              onChange={(e) => setStage(e.target.value as InnovationStage)}
              options={STAGES.map((s) => ({ value: s, label: s }))}
            />
            <InputField
              id="tp-deadline"
              label="Application deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </div>
          <InputField
            id="tp-commitment"
            label="Expected commitment"
            value={commitment}
            onChange={(e) => setCommitment(e.target.value)}
          />
          <TextareaField
            id="tp-expect"
            label="Collaboration expectations"
            rows={2}
            placeholder="Weekly sync cadence, attribution terms, open repository practices..."
            value={expectations}
            onChange={(e) => setExpectations(e.target.value)}
          />
          <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2.5">
            <Button variant="outline" onClick={() => setPostOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Publish Team Project
            </Button>
          </div>
        </form>
      </Modal>

      {/* Project Detail Modal */}
      <Modal
        open={Boolean(detailProject)}
        onClose={() => setDetailProject(null)}
        title={detailProject?.title ?? 'Project Details'}
        subtitle={detailProject ? `${detailProject.stage} · ${detailProject.ownerName} · ${detailProject.institution}` : undefined}
        size="lg"
      >
        {detailProject && (
          <div className="space-y-5 text-sm">
            <div>
              <h3 className="font-semibold text-[#102A43]">Problem Being Solved</h3>
              <p className="mt-1 text-[#172B3A] leading-relaxed">{detailProject.problem}</p>
            </div>
            <div>
              <h3 className="font-semibold text-[#102A43]">Project Scope</h3>
              <p className="mt-1 text-[#64748B] leading-relaxed">{detailProject.description}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#E2E8F0]">
              <div>
                <p className="text-xs text-[#64748B]">Technologies</p>
                <p className="mt-1 text-[#172B3A]">{detailProject.technologies.join(' · ')}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Skills Required</p>
                <p className="mt-1 text-[#172B3A]">{detailProject.skillsRequired.join(' · ')}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Expected Commitment</p>
                <p className="mt-1 text-[#172B3A]">{detailProject.commitment}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Application Deadline</p>
                <p className="mt-1 font-mono text-[#102A43] tabular-nums">{detailProject.deadline}</p>
              </div>
            </div>
            <div className="pt-3 border-t border-[#E2E8F0]">
              <h3 className="font-semibold text-[#102A43]">Collaboration Expectations</h3>
              <p className="mt-1 text-[#64748B] leading-relaxed">{detailProject.expectations}</p>
            </div>
            <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2.5">
              <Button variant="outline" onClick={() => setDetailProject(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  const target = detailProject;
                  setDetailProject(null);
                  setApplyProject(target);
                }}
              >
                Apply to Join
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Apply to Join Modal */}
      <Modal
        open={Boolean(applyProject)}
        onClose={() => setApplyProject(null)}
        title={applyProject ? `Apply to ${applyProject.title}` : 'Apply to Join'}
        subtitle={applyProject ? `Project lead: ${applyProject.ownerName}` : undefined}
        size="md"
      >
        <form onSubmit={handleApply} className="space-y-4">
          <InputField
            id="app-name"
            label="Your name"
            required
            value={applicantName}
            onChange={(e) => setApplicantName(e.target.value)}
          />
          <InputField
            id="app-email"
            label="Email address"
            type="email"
            required
            value={applicantEmail}
            onChange={(e) => setApplicantEmail(e.target.value)}
          />
          <InputField
            id="app-skills"
            label="Relevant skills"
            helperText="Comma-separated"
            value={applicantSkills}
            onChange={(e) => setApplicantSkills(e.target.value)}
          />
          <TextareaField
            id="app-msg"
            label="How can you contribute?"
            required
            rows={4}
            placeholder="Share a quick note on your skills, availability, and why this project excites you..."
            value={applyMessage}
            onChange={(e) => setApplyMessage(e.target.value)}
          />
          <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2.5">
            <Button variant="outline" onClick={() => setApplyProject(null)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Submit Application
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
