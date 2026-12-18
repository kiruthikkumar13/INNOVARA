import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Flag, Heart, MessageSquare, Plus, Rocket, Upload, Users } from 'lucide-react';
import { StudentPortalShell } from '../../components/portal/StudentPortalShell';
import { Button } from '../../components/ui/Button';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormControls';
import { SearchBar } from '../../components/ui/SearchBar';
import { Modal } from '../../components/ui/Modal';
import { usePortal } from '../../context/PortalContext';
import { useToast } from '../../context/ToastContext';
import {
  COMMUNITY_CATEGORIES,
  CommunityCategory,
  PROJECT_STAGES,
  ProjectStage,
  StudentProfileVisibility,
  StudentProjectWorkspace,
} from '../../types/portal';

// 1. OVERVIEW
export function StudentOverviewPage() {
  const { state, currentStudent, unreadNotifications } = usePortal();
  if (!currentStudent) return <StudentPortalShell title="Overview" />;

  const myPortfolio = state.portfolios.filter((p) => p.studentId === currentStudent.id);
  const myApps = state.applications.filter((a) => a.studentId === currentStudent.id);
  const myProjects = state.projects.filter(
    (p) => p.ownerId === currentStudent.id || p.members.some((m) => m.studentId === currentStudent.id),
  );
  const pendingJoinReqs = state.joinRequests.filter((r) => r.ownerId === currentStudent.id && r.status === 'Pending');

  return (
    <StudentPortalShell title={`Welcome, ${currentStudent.name.split(' ')[0]}`} subtitle="Dashboard">
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Portfolio Projects', value: myPortfolio.length, to: '/student/portfolio' },
            { label: 'Active Team Projects', value: myProjects.length, to: '/student/projects' },
            { label: 'Applications Submitted', value: myApps.length, to: '/student/applications' },
            { label: 'Unread Notifications', value: unreadNotifications, to: '/student/notifications' },
          ].map((stat) => (
            <Link key={stat.label} to={stat.to} className="bg-white border border-[#E2E8F0] hover:border-[#15966B] rounded-xl p-5 transition-colors">
              <p className="text-xs text-[#64748B]">{stat.label}</p>
              <p className="mt-1.5 text-2xl font-bold text-[#102A43] tabular-nums">{stat.value}</p>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <h2 className="text-base font-semibold text-[#102A43]">Latest Internships & Jobs</h2>
              <Link to="/student/internships" className="text-xs font-semibold text-[#15966B] hover:underline">Explore all</Link>
            </div>
            <div className="divide-y divide-[#E2E8F0]">
              {state.opportunities.slice(0, 4).map((o) => (
                <div key={o.id} className="py-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#102A43]">{o.title}</p>
                    <p className="text-xs text-[#64748B]">{o.organization} · {o.kind} · {o.workMode} · Due {o.deadline}</p>
                  </div>
                  <Link to={o.kind === 'Internship' ? '/student/internships' : '/student/jobs'} className="text-xs font-semibold text-[#15966B] shrink-0">Apply</Link>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <h2 className="text-base font-semibold text-[#102A43]">Action Queue</h2>
              <Link to="/student/teammates" className="text-xs font-semibold text-[#15966B] hover:underline">Teammates</Link>
            </div>
            <div className="space-y-3 text-sm">
              <div className="rounded-lg bg-[#F6F8FA] p-3.5">
                <p className="font-semibold text-[#102A43]">{pendingJoinReqs.length} pending team join request(s)</p>
                <p className="text-xs text-[#64748B] mt-0.5">Review incoming collaborator applications and grow your team.</p>
              </div>
              <div className="rounded-lg bg-[#F6F8FA] p-3.5">
                <p className="font-semibold text-[#102A43]">{state.briefs.length} Partner Project Briefs open</p>
                <p className="text-xs text-[#64748B] mt-0.5">Submit your team interest for real-world industry prototypes.</p>
                <Link to="/student/connections" className="inline-flex items-center gap-1 mt-2 text-xs font-semibold text-[#15966B] hover:underline">
                  View briefs <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </StudentPortalShell>
  );
}

// 2. MY PROFILE
export function StudentProfilePage() {
  const { currentStudent, updateStudentProfile } = usePortal();
  const { addToast } = useToast();
  const [form, setForm] = useState(() => ({
    name: currentStudent?.name ?? '',
    headline: currentStudent?.headline ?? '',
    institution: currentStudent?.institution ?? '',
    degree: currentStudent?.degree ?? '',
    department: currentStudent?.department ?? '',
    yearOfStudy: currentStudent?.yearOfStudy ?? '',
    bio: currentStudent?.bio ?? '',
    skills: currentStudent?.skills.join(', ') ?? '',
    languages: currentStudent?.languages.join(', ') ?? '',
    certifications: currentStudent?.certifications.join(', ') ?? '',
    achievements: currentStudent?.achievements.join(', ') ?? '',
    careerInterests: currentStudent?.careerInterests.join(', ') ?? '',
    githubUrl: currentStudent?.githubUrl ?? '',
    linkedinUrl: currentStudent?.linkedinUrl ?? '',
    portfolioUrl: currentStudent?.portfolioUrl ?? '',
    availability: currentStudent?.availability ?? 'Available for Internships',
    visibility: currentStudent?.visibility ?? ('Public' as StudentProfileVisibility),
  }));

  if (!currentStudent) return <StudentPortalShell title="My Profile" />;

  const handleResume = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    updateStudentProfile({
      resumeMeta: {
        fileName: file.name,
        mimeType: file.type || 'application/pdf',
        sizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
        uploadedAt: new Date().toISOString().slice(0, 10),
      },
    });
    addToast({ type: 'success', title: 'Resume metadata saved', description: `${file.name} (stored locally for demo).` });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const split = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);
    updateStudentProfile({
      ...form,
      skills: split(form.skills),
      languages: split(form.languages),
      certifications: split(form.certifications),
      achievements: split(form.achievements),
      careerInterests: split(form.careerInterests),
    });
    addToast({ type: 'success', title: 'Student profile updated' });
  };

  return (
    <StudentPortalShell title="My Professional Profile" subtitle="Visibility & Resume">
      <form onSubmit={handleSave} className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-5 max-w-4xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField id="sp-name" label="Full name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <InputField id="sp-head" label="Headline" value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <InputField id="sp-inst" label="Institution" required value={form.institution} onChange={(e) => setForm({ ...form, institution: e.target.value })} />
          <InputField id="sp-deg" label="Degree" value={form.degree} onChange={(e) => setForm({ ...form, degree: e.target.value })} />
          <InputField id="sp-dept" label="Department" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <InputField id="sp-year" label="Academic year" value={form.yearOfStudy} onChange={(e) => setForm({ ...form, yearOfStudy: e.target.value })} />
          <SelectField
            id="sp-avail"
            label="Availability"
            value={form.availability}
            onChange={(e) => setForm({ ...form, availability: e.target.value as typeof form.availability })}
            options={[
              { value: 'Available for Internships', label: 'Available for Internships' },
              { value: 'Open to Full-Time', label: 'Open to Full-Time' },
              { value: 'Seeking Teammates', label: 'Seeking Teammates' },
              { value: 'Open to Freelance / Projects', label: 'Open to Freelance / Projects' },
            ]}
          />
          <SelectField
            id="sp-vis"
            label="Profile visibility"
            value={form.visibility}
            onChange={(e) => setForm({ ...form, visibility: e.target.value as StudentProfileVisibility })}
            options={[
              { value: 'Public', label: 'Public (Students & Partners)' },
              { value: 'Partners Only', label: 'Partners Only' },
              { value: 'Private', label: 'Private (Hidden from Discovery)' },
            ]}
          />
        </div>
        <TextareaField id="sp-bio" label="About / Bio" rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField id="sp-skills" label="Technical skills (comma-separated)" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} />
          <InputField id="sp-langs" label="Programming languages" value={form.languages} onChange={(e) => setForm({ ...form, languages: e.target.value })} />
          <InputField id="sp-certs" label="Certifications" value={form.certifications} onChange={(e) => setForm({ ...form, certifications: e.target.value })} />
          <InputField id="sp-ach" label="Achievements" value={form.achievements} onChange={(e) => setForm({ ...form, achievements: e.target.value })} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <InputField id="sp-gh" label="GitHub URL" value={form.githubUrl} onChange={(e) => setForm({ ...form, githubUrl: e.target.value })} />
          <InputField id="sp-li" label="LinkedIn URL" value={form.linkedinUrl} onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })} />
          <InputField id="sp-pf" label="Portfolio URL" value={form.portfolioUrl} onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })} />
        </div>

        <div className="pt-4 border-t border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-[#64748B]">
            <p className="font-semibold text-[#102A43]">Resume (Safe Demo Metadata)</p>
            <p>{currentStudent.resumeMeta ? `${currentStudent.resumeMeta.fileName} (${currentStudent.resumeMeta.sizeLabel})` : 'No resume attached yet.'}</p>
          </div>
          <label className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F6F8FA] px-3.5 py-2 text-xs font-medium text-[#102A43] cursor-pointer">
            <Upload className="h-3.5 w-3.5" />
            Upload Resume (Demo)
            <input type="file" accept=".pdf,.doc,.docx" onChange={handleResume} className="sr-only" />
          </label>
        </div>

        <div className="pt-3 border-t border-[#E2E8F0] flex justify-end">
          <Button variant="primary" type="submit">Save Profile</Button>
        </div>
      </form>
    </StudentPortalShell>
  );
}

// 3. MY PORTFOLIO
export function StudentPortfolioPage() {
  const { state, currentStudent, addPortfolioProject } = usePortal();
  const { addToast } = useToast();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [problem, setProblem] = useState('');
  const [solution, setSolution] = useState('');
  const [technologies, setTechnologies] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [liveDemoUrl, setLiveDemoUrl] = useState('');
  const [stage, setStage] = useState<ProjectStage>('Development');
  const [contributionType, setContributionType] = useState<'Individual' | 'Team'>('Individual');

  if (!currentStudent) return <StudentPortalShell title="My Portfolio" />;
  const mine = state.portfolios.filter((p) => p.studentId === currentStudent.id);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3 || description.trim().length < 10) return;
    addPortfolioProject({
      title: title.trim(),
      description: description.trim(),
      problem: problem.trim() || 'Addressed user workflow friction.',
      solution: solution.trim() || description.trim(),
      technologies: technologies.split(',').map((s) => s.trim()).filter(Boolean),
      githubUrl: githubUrl.trim() || undefined,
      liveDemoUrl: liveDemoUrl.trim() || undefined,
      stage,
      contributionType,
    });
    setOpen(false);
    setTitle(''); setDescription(''); setProblem(''); setSolution(''); setTechnologies('');
    addToast({ type: 'success', title: 'Portfolio project added' });
  };

  return (
    <StudentPortalShell
      title="My Portfolio"
      subtitle={`${mine.length} showcased project(s)`}
      action={<Button variant="primary" size="sm" onClick={() => setOpen(true)}><Plus className="h-4 w-4" />Add Project</Button>}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {mine.map((p) => (
          <article key={p.id} className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-base font-semibold text-[#102A43]">{p.title}</h2>
              <span className="text-xs font-medium text-[#15966B] shrink-0">{p.stage}</span>
            </div>
            <p className="text-xs text-[#64748B]">{p.contributionType} contribution · {p.technologies.join(' · ')}</p>
            <p className="text-sm text-[#172B3A] leading-relaxed">{p.description}</p>
            <div className="pt-2 border-t border-[#E2E8F0] text-xs text-[#64748B] space-y-1">
              <p><strong className="text-[#102A43]">Problem:</strong> {p.problem}</p>
              <p><strong className="text-[#102A43]">Solution:</strong> {p.solution}</p>
            </div>
          </article>
        ))}
        {mine.length === 0 && (
          <div className="md:col-span-2 bg-white border border-[#E2E8F0] rounded-xl p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-[#102A43]">Showcase your first project</p>
            <p className="text-xs text-[#64748B]">Partners inspect student portfolios when shortlisting interns and hires.</p>
            <Button variant="primary" size="sm" onClick={() => setOpen(true)}>Add Portfolio Project</Button>
          </div>
        )}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Add Portfolio Project" size="lg">
        <form onSubmit={handleAdd} className="space-y-4">
          <InputField id="pf-t" label="Project title" required value={title} onChange={(e) => setTitle(e.target.value)} />
          <TextareaField id="pf-d" label="Description" required rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <TextareaField id="pf-p" label="Problem addressed" rows={2} value={problem} onChange={(e) => setProblem(e.target.value)} />
            <TextareaField id="pf-s" label="Proposed solution" rows={2} value={solution} onChange={(e) => setSolution(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <InputField id="pf-tech" label="Technologies (comma)" value={technologies} onChange={(e) => setTechnologies(e.target.value)} />
            <SelectField id="pf-st" label="Development status" value={stage} onChange={(e) => setStage(e.target.value as ProjectStage)} options={PROJECT_STAGES.map((s) => ({ value: s, label: s }))} />
            <SelectField id="pf-ct" label="Contribution" value={contributionType} onChange={(e) => setContributionType(e.target.value as 'Individual' | 'Team')} options={[{ value: 'Individual', label: 'Individual' }, { value: 'Team', label: 'Team' }]} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField id="pf-gh" label="GitHub repository URL" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} />
            <InputField id="pf-lv" label="Live demo URL" value={liveDemoUrl} onChange={(e) => setLiveDemoUrl(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="primary" size="sm" type="submit">Publish to Portfolio</Button>
          </div>
        </form>
      </Modal>
    </StudentPortalShell>
  );
}

// 4. PROJECTS (SHARED TEAM WORKSPACE)
export function StudentProjectsPage() {
  const { state, currentStudent, createStudentProject, updateProjectStage, addProjectTask, toggleProjectTask, addProjectUpdate, createStartupFromProject } = usePortal();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [problem, setProblem] = useState('');
  const [technologies, setTechnologies] = useState('');
  const [requiredSkills, setRequiredSkills] = useState('');
  const [teammatesSummary, setTeammatesSummary] = useState('');
  const [stage, setStage] = useState<ProjectStage>('Idea');

  const [taskDrafts, setTaskDrafts] = useState<Record<string, string>>({});
  const [updateDrafts, setUpdateDrafts] = useState<Record<string, string>>({});
  const [startupModalProj, setStartupModalProj] = useState<StudentProjectWorkspace | null>(null);
  const [bizConcept, setBizConcept] = useState('');
  const [audience, setAudience] = useState('');

  if (!currentStudent) return <StudentPortalShell title="Projects" />;

  const myProjects = state.projects.filter(
    (p) => p.ownerId === currentStudent.id || p.members.some((m) => m.studentId === currentStudent.id),
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3 || description.trim().length < 10) return;
    createStudentProject({
      title: title.trim(),
      description: description.trim(),
      problem: problem.trim() || description.trim(),
      technologies: technologies.split(',').map((s) => s.trim()).filter(Boolean),
      requiredSkills: requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
      teammatesSummary: teammatesSummary.trim() || 'Open to student collaborators',
      departmentFocus: currentStudent.department,
      stage,
    });
    setCreateOpen(false);
    setTitle(''); setDescription(''); setProblem(''); setTechnologies(''); setRequiredSkills(''); setTeammatesSummary('');
    addToast({ type: 'success', title: 'Project workspace created', description: 'Now visible in Find Teammates with a group chat thread.' });
  };

  return (
    <StudentPortalShell
      title="Projects & Team Workspaces"
      subtitle="Collaborate, assign tasks & launch startups"
      action={<Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4" />New Project</Button>}
    >
      <div className="space-y-6">
        {myProjects.map((proj) => (
          <section key={proj.id} className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
              <div>
                <h2 className="text-lg font-bold text-[#102A43]">{proj.title}</h2>
                <p className="text-xs text-[#64748B] mt-0.5">{proj.teammatesSummary} · {proj.members.length} member(s)</p>
                <p className="text-sm text-[#172B3A] mt-2 max-w-3xl leading-relaxed">{proj.description}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <select
                  aria-label="Project stage"
                  value={proj.stage}
                  onChange={(e) => updateProjectStage(proj.id, e.target.value as ProjectStage)}
                  className="rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-[#102A43]"
                >
                  {PROJECT_STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <Button variant="outline" size="sm" onClick={() => navigate('/student/messages')}>
                  <MessageSquare className="h-3.5 w-3.5" />Group Chat
                </Button>
                {proj.convertedToStartupId ? (
                  <Button variant="secondary" size="sm" onClick={() => navigate('/student/startup-builder')}>
                    <Rocket className="h-3.5 w-3.5 text-[#15966B]" />Open Startup
                  </Button>
                ) : (
                  <Button variant="navy" size="sm" onClick={() => setStartupModalProj(proj)}>
                    <Rocket className="h-3.5 w-3.5" />Convert to Startup
                  </Button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-4 space-y-2">
                <h3 className="text-xs font-semibold text-[#102A43] uppercase tracking-wider">Team Members</h3>
                <ul className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-lg px-3">
                  {proj.members.map((m) => (
                    <li key={m.studentId} className="py-2 text-xs">
                      <p className="font-semibold text-[#102A43]">{m.name}</p>
                      <p className="text-[#64748B]">{m.role}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="lg:col-span-4 space-y-2">
                <h3 className="text-xs font-semibold text-[#102A43] uppercase tracking-wider">Shared Task List</h3>
                <ul className="space-y-1.5">
                  {proj.tasks.map((t) => (
                    <li key={t.id} className="flex items-start gap-2 text-xs">
                      <input type="checkbox" checked={t.done} onChange={() => toggleProjectTask(proj.id, t.id)} className="mt-0.5 cursor-pointer" />
                      <span className={t.done ? 'line-through text-[#94A3B8]' : 'text-[#172B3A]'}>
                        {t.title} <span className="text-[#64748B]">· {t.assignee}</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="flex gap-1.5 pt-1">
                  <input
                    type="text"
                    placeholder="Add task..."
                    value={taskDrafts[proj.id] ?? ''}
                    onChange={(e) => setTaskDrafts((p) => ({ ...p, [proj.id]: e.target.value }))}
                    className="flex-1 rounded border border-[#E2E8F0] px-2.5 py-1.5 text-xs"
                  />
                  <Button size="sm" variant="outline" onClick={() => { addProjectTask(proj.id, taskDrafts[proj.id] ?? '', currentStudent.name); setTaskDrafts((p) => ({ ...p, [proj.id]: '' })); }}>Add</Button>
                </div>
              </div>
              <div className="lg:col-span-4 space-y-2">
                <h3 className="text-xs font-semibold text-[#102A43] uppercase tracking-wider">Progress Updates</h3>
                <div className="space-y-2 max-h-36 overflow-y-auto">
                  {proj.updates.map((u) => (
                    <div key={u.id} className="rounded bg-[#F6F8FA] p-2.5 text-xs">
                      <p className="text-[#172B3A]">{u.text}</p>
                      <p className="text-[10px] text-[#64748B] mt-0.5">{u.authorName} · {u.timestamp}</p>
                    </div>
                  ))}
                </div>
                <div className="flex gap-1.5 pt-1">
                  <input
                    type="text"
                    placeholder="Share update..."
                    value={updateDrafts[proj.id] ?? ''}
                    onChange={(e) => setUpdateDrafts((p) => ({ ...p, [proj.id]: e.target.value }))}
                    className="flex-1 rounded border border-[#E2E8F0] px-2.5 py-1.5 text-xs"
                  />
                  <Button size="sm" variant="outline" onClick={() => { addProjectUpdate(proj.id, updateDrafts[proj.id] ?? ''); setUpdateDrafts((p) => ({ ...p, [proj.id]: '' })); }}>Post</Button>
                </div>
              </div>
            </div>
          </section>
        ))}
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Student Project Workspace" size="lg">
        <form onSubmit={handleCreate} className="space-y-4">
          <InputField id="np-title" label="Project title" required value={title} onChange={(e) => setTitle(e.target.value)} />
          <TextareaField id="np-desc" label="Project description & teammate call" required rows={3} placeholder="e.g., Building an AI-based healthcare app and need two React developers and one UI/UX designer." value={description} onChange={(e) => setDescription(e.target.value)} />
          <TextareaField id="np-prob" label="Problem being solved" rows={2} value={problem} onChange={(e) => setProblem(e.target.value)} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField id="np-tech" label="Technologies (comma-separated)" value={technologies} onChange={(e) => setTechnologies(e.target.value)} />
            <InputField id="np-skills" label="Required skills (comma-separated)" value={requiredSkills} onChange={(e) => setRequiredSkills(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField id="np-need" label="Roles needed summary" placeholder="2 React devs, 1 UI/UX designer" value={teammatesSummary} onChange={(e) => setTeammatesSummary(e.target.value)} />
            <SelectField id="np-stage" label="Initial stage" value={stage} onChange={(e) => setStage(e.target.value as ProjectStage)} options={PROJECT_STAGES.map((s) => ({ value: s, label: s }))} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button variant="primary" size="sm" type="submit">Publish Project</Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(startupModalProj)} onClose={() => setStartupModalProj(null)} title="Convert Project into Startup Workspace" subtitle={startupModalProj?.title} size="md">
        <div className="space-y-4">
          <InputField id="cs-aud" label="Target audience / early customers" placeholder="e.g., Rural clinics & campus health centers" value={audience} onChange={(e) => setAudience(e.target.value)} />
          <TextareaField id="cs-biz" label="Initial business concept" rows={3} placeholder="How might this sustain itself? (e.g., low-cost SaaS, pilot grants)" value={bizConcept} onChange={(e) => setBizConcept(e.target.value)} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setStartupModalProj(null)}>Cancel</Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                if (!startupModalProj) return;
                createStartupFromProject(startupModalProj, bizConcept, audience);
                setStartupModalProj(null);
                addToast({ type: 'success', title: 'Startup workspace created', description: 'Generate an AI roadmap inside Startup Builder!' });
                navigate('/student/startup-builder');
              }}
            >
              Launch Startup Workspace
            </Button>
          </div>
        </div>
      </Modal>
    </StudentPortalShell>
  );
}

// 5. FIND TEAMMATES
export function StudentTeammatesPage() {
  const { state, currentStudent, requestToJoinProject, reviewJoinRequest, sendConnection, startOrGetDirectConversation } = usePortal();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [applyTarget, setApplyTarget] = useState<StudentProjectWorkspace | null>(null);
  const [roleReq, setRoleReq] = useState('');
  const [pitch, setPitch] = useState('');

  if (!currentStudent) return <StudentPortalShell title="Find Teammates" />;

  const q = query.trim().toLowerCase();
  const openProjects = state.projects.filter(
    (p) => !q || p.title.toLowerCase().includes(q) || p.requiredSkills.some((s) => s.toLowerCase().includes(q)) || p.technologies.some((t) => t.toLowerCase().includes(q)),
  );
  const peerStudents = state.students.filter(
    (s) => s.id !== currentStudent.id && s.visibility === 'Public' && (!q || s.name.toLowerCase().includes(q) || s.skills.some((sk) => sk.toLowerCase().includes(q)) || s.department.toLowerCase().includes(q)),
  );
  const incomingRequests = state.joinRequests.filter((r) => r.ownerId === currentStudent.id);

  return (
    <StudentPortalShell title="Find Teammates & Student Projects" subtitle="Demo 3: Team Formation">
      <div className="space-y-6">
        <SearchBar value={query} onChange={setQuery} placeholder="Search projects or peers by skill (React, Python, Figma, ESP32)..." />

        {incomingRequests.length > 0 && (
          <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-3">
            <h2 className="text-base font-semibold text-[#102A43]">Incoming Join Requests (Your Projects)</h2>
            <div className="divide-y divide-[#E2E8F0]">
              {incomingRequests.map((req) => (
                <div key={req.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#102A43]">{req.applicantName} <span className="font-normal text-[#15966B]">· {req.roleRequested}</span></p>
                    <p className="text-xs text-[#64748B]">{req.projectTitle} · Skills: {req.applicantSkills.join(', ')}</p>
                    <p className="text-xs text-[#172B3A] mt-1">{req.message}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {req.status === 'Pending' ? (
                      <>
                        <Button variant="primary" size="sm" onClick={() => { reviewJoinRequest(req.id, 'Accepted'); addToast({ type: 'success', title: `${req.applicantName} added to team & group chat!` }); }}>Accept</Button>
                        <Button variant="outline" size="sm" onClick={() => { reviewJoinRequest(req.id, 'Rejected'); addToast({ type: 'info', title: 'Request declined' }); }}>Reject</Button>
                      </>
                    ) : (
                      <span className="text-xs font-semibold text-[#15966B]">{req.status}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="space-y-3">
          <h2 className="text-base font-semibold text-[#102A43]">Open Student Projects Seeking Teammates</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {openProjects.map((p) => {
              const isMine = p.ownerId === currentStudent.id;
              const isMember = p.members.some((m) => m.studentId === currentStudent.id);
              return (
                <article key={p.id} className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="text-xs text-[#15966B] font-medium">{p.stage} · {p.teammatesSummary}</p>
                    <h3 className="text-base font-semibold text-[#102A43]">{p.title}</h3>
                    <p className="text-xs text-[#64748B]">Lead: {p.ownerName} · {p.requiredSkills.join(', ')}</p>
                    <p className="text-sm text-[#172B3A] leading-relaxed">{p.description}</p>
                  </div>
                  <div className="flex justify-end gap-2">
                    {isMine ? (
                      <span className="text-xs text-[#64748B]">Your project</span>
                    ) : isMember ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#15966B]"><CheckCircle2 className="h-3.5 w-3.5" />Member</span>
                    ) : (
                      <Button variant="primary" size="sm" onClick={() => setApplyTarget(p)}>Request to Join</Button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-semibold text-[#102A43]">Connect With Fellow Students</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {peerStudents.map((s) => (
              <div key={s.id} className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#102A43]">{s.name}</h3>
                  <p className="text-xs text-[#15966B]">{s.department} · {s.yearOfStudy}</p>
                  <p className="text-xs text-[#64748B] mt-1">{s.skills.slice(0, 4).join(' · ')}</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      sendConnection({ toId: s.id, toName: s.name, toPortal: 'STUDENT', kind: 'Student Connection', note: 'Would love to connect and collaborate on student projects.' });
                      addToast({ type: 'success', title: 'Connection request sent', description: s.name });
                    }}
                  >
                    <Users className="h-3.5 w-3.5" />Connect
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      startOrGetDirectConversation(s.id, s.name);
                      navigate('/student/messages');
                    }}
                  >
                    Message
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <Modal open={Boolean(applyTarget)} onClose={() => setApplyTarget(null)} title={`Apply to join: ${applyTarget?.title ?? ''}`} size="md">
        <div className="space-y-4">
          <InputField id="jr-role" label="Role you want to contribute" placeholder="e.g., React Developer, UI/UX Designer" value={roleReq} onChange={(e) => setRoleReq(e.target.value)} />
          <TextareaField id="jr-msg" label="Short introduction" rows={3} placeholder="Share relevant skills and weekly availability..." value={pitch} onChange={(e) => setPitch(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setApplyTarget(null)}>Cancel</Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                if (!applyTarget) return;
                requestToJoinProject(applyTarget, roleReq, pitch);
                setApplyTarget(null); setRoleReq(''); setPitch('');
                addToast({ type: 'success', title: 'Join request sent', description: applyTarget.ownerName });
              }}
            >
              Submit Request
            </Button>
          </div>
        </div>
      </Modal>
    </StudentPortalShell>
  );
}

// 6. STUDENT COMMUNITY
export function StudentCommunityPage() {
  const { state, currentStudent, createCommunityPost, toggleLikePost, addPostComment, reportPost } = usePortal();
  const { addToast } = useToast();
  const [catFilter, setCatFilter] = useState<'All' | CommunityCategory>('All');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState<CommunityCategory>('Artificial Intelligence');
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});

  if (!currentStudent) return <StudentPortalShell title="Student Community" />;

  const posts = useMemo(
    () => state.communityPosts.filter((p) => catFilter === 'All' || p.category === catFilter),
    [catFilter, state.communityPosts],
  );

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 4 || body.trim().length < 8) return;
    createCommunityPost({ category, title, body });
    setTitle(''); setBody('');
    addToast({ type: 'success', title: 'Post shared with Student Community' });
  };

  return (
    <StudentPortalShell title="Student Innovation Community" subtitle="8 Discussion Categories">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(['All', ...COMMUNITY_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                  catFilter === cat ? 'bg-[#102A43] text-white border-[#102A43]' : 'bg-white text-[#64748B] border-[#E2E8F0]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {posts.map((post) => {
            const liked = post.likes.includes(currentStudent.id);
            return (
              <article key={post.id} className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-[#15966B] font-medium">{post.category} · {post.authorName} · {post.createdAt}</p>
                    <h3 className="mt-1 text-base font-semibold text-[#102A43]">{post.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => { reportPost(post.id); addToast({ type: 'info', title: 'Post flagged for moderation review' }); }}
                    className="text-xs text-[#94A3B8] hover:text-red-600 inline-flex items-center gap-1 cursor-pointer shrink-0"
                    title="Report post"
                  >
                    <Flag className="h-3.5 w-3.5" />{post.reported ? 'Flagged' : ''}
                  </button>
                </div>
                <p className="text-sm text-[#172B3A] leading-relaxed">{post.body}</p>
                <div className="flex items-center gap-4 pt-2 border-t border-[#E2E8F0] text-xs">
                  <button type="button" onClick={() => toggleLikePost(post.id)} className={`inline-flex items-center gap-1 cursor-pointer ${liked ? 'text-[#15966B] font-semibold' : 'text-[#64748B]'}`}>
                    <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-[#15966B]' : ''}`} />
                    {post.likes.length} Like{post.likes.length === 1 ? '' : 's'}
                  </button>
                  <span className="text-[#64748B]">{post.comments.length} Comment{post.comments.length === 1 ? '' : 's'}</span>
                </div>
                {post.comments.length > 0 && (
                  <div className="space-y-1.5 pt-2">
                    {post.comments.map((cm) => (
                      <div key={cm.id} className="rounded bg-[#F6F8FA] px-3 py-2 text-xs">
                        <span className="font-semibold text-[#102A43]">{cm.authorName}: </span>
                        <span className="text-[#172B3A]">{cm.text}</span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Write a helpful reply..."
                    value={commentDrafts[post.id] ?? ''}
                    onChange={(e) => setCommentDrafts((p) => ({ ...p, [post.id]: e.target.value }))}
                    className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs"
                  />
                  <Button size="sm" variant="outline" onClick={() => { addPostComment(post.id, commentDrafts[post.id] ?? ''); setCommentDrafts((p) => ({ ...p, [post.id]: '' })); }}>Reply</Button>
                </div>
              </article>
            );
          })}
        </div>

        <form onSubmit={handlePost} className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#102A43]">Share an Idea or Question</h2>
          <SelectField id="cp-cat" label="Category" value={category} onChange={(e) => setCategory(e.target.value as CommunityCategory)} options={COMMUNITY_CATEGORIES.map((c) => ({ value: c, label: c }))} />
          <InputField id="cp-title" label="Title" required value={title} onChange={(e) => setTitle(e.target.value)} />
          <TextareaField id="cp-body" label="Discussion / update" required rows={4} value={body} onChange={(e) => setBody(e.target.value)} />
          <Button variant="primary" fullWidth type="submit">Publish Post</Button>
        </form>
      </div>
    </StudentPortalShell>
  );
}
