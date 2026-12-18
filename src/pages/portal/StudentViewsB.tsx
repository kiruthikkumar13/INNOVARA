import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, CheckCircle2, Handshake, Loader2, Plus, Rocket, Sparkles, Upload } from 'lucide-react';
import { StudentPortalShell } from '../../components/portal/StudentPortalShell';
import { MessagingView } from '../../components/portal/MessagingView';
import { AIMentorWorkspace } from '../../components/ai/AIMentorWorkspace';
import { Button } from '../../components/ui/Button';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormControls';
import { SearchBar } from '../../components/ui/SearchBar';
import { Modal } from '../../components/ui/Modal';
import { generateStartupPlan } from '../../services/api';
import { usePortal } from '../../context/PortalContext';
import { useToast } from '../../context/ToastContext';
import { PortalOpportunity, SafeFileMeta } from '../../types/portal';

// 7. STARTUP BUILDER
export function StudentStartupBuilderPage() {
  const { state, currentStudent, createStartupWorkspace, addStartupMilestone, toggleStartupMilestone, saveStartupAIPlan } = usePortal();
  const { addToast } = useToast();
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [problem, setProblem] = useState('');
  const [solution, setSolution] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [businessConcept, setBusinessConcept] = useState('');
  const [skills, setSkills] = useState('');
  const [msDrafts, setMsDrafts] = useState<Record<string, string>>({});
  const [loadingId, setLoadingId] = useState<string | null>(null);

  if (!currentStudent) return <StudentPortalShell title="Startup Builder" />;

  const handleGenerate = async (stId: string, payload: { name: string; problem: string; solution: string; targetAudience: string; businessConcept: string }) => {
    setLoadingId(stId);
    try {
      const result = await generateStartupPlan(payload);
      saveStartupAIPlan(stId, { ...result.plan, source: result.source, notice: result.notice });
      addToast({ type: 'success', title: 'Startup roadmap generated', description: result.source === 'gemini-live' ? 'Powered by Gemini' : 'Local planning template' });
    } catch (err) {
      addToast({ type: 'error', title: 'Could not generate plan', description: err instanceof Error ? err.message : 'Retry shortly.' });
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <StudentPortalShell
      title="Startup Builder"
      subtitle="Convert ideas into venture plans"
      action={<Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4" />New Venture</Button>}
    >
      <div className="space-y-6">
        <p className="text-xs text-[#64748B] bg-white border border-[#E2E8F0] rounded-lg px-4 py-2.5">
          AI-assisted startup planning is strictly advisory — it suggests realistic steps and challenges, and does not promise business success or funding.
        </p>

        {state.startups.map((st) => (
          <section key={st.id} className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
              <div>
                <p className="text-xs text-[#15966B] font-medium flex items-center gap-1"><Rocket className="h-3.5 w-3.5" />{st.stage} · {st.members.length} team member(s)</p>
                <h2 className="text-xl font-bold text-[#102A43] mt-1">{st.name}</h2>
                <p className="text-sm text-[#64748B] mt-1 max-w-3xl">{st.businessConcept}</p>
              </div>
              <Button
                variant="navy"
                size="sm"
                disabled={loadingId === st.id}
                onClick={() => handleGenerate(st.id, st)}
              >
                {loadingId === st.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                Generate AI Startup Roadmap
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
              <div className="lg:col-span-5 space-y-2">
                <p><strong className="text-[#102A43]">Problem:</strong> <span className="text-[#172B3A]">{st.problem}</span></p>
                <p><strong className="text-[#102A43]">Solution:</strong> <span className="text-[#172B3A]">{st.solution}</span></p>
                <p><strong className="text-[#102A43]">Target Audience:</strong> <span className="text-[#172B3A]">{st.targetAudience}</span></p>
                <p><strong className="text-[#102A43]">Team:</strong> <span className="text-[#64748B]">{st.members.map((m) => `${m.name} (${m.role})`).join(', ')}</span></p>
              </div>
              <div className="lg:col-span-7 space-y-2">
                <h3 className="font-semibold text-[#102A43] uppercase tracking-wider text-[11px]">Milestones</h3>
                <ul className="space-y-1.5">
                  {st.milestones.map((m) => (
                    <li key={m.id} className="flex items-start gap-2">
                      <input type="checkbox" checked={m.done} onChange={() => toggleStartupMilestone(st.id, m.id)} className="mt-0.5 cursor-pointer" />
                      <span className={m.done ? 'line-through text-[#94A3B8]' : 'text-[#172B3A]'}>
                        {m.title} <span className="font-mono text-[#64748B]">({m.due})</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Add milestone..."
                    value={msDrafts[st.id] ?? ''}
                    onChange={(e) => setMsDrafts((p) => ({ ...p, [st.id]: e.target.value }))}
                    className="flex-1 rounded border border-[#E2E8F0] px-2.5 py-1.5 text-xs"
                  />
                  <Button size="sm" variant="outline" onClick={() => { addStartupMilestone(st.id, msDrafts[st.id] ?? '', '2027-04-01'); setMsDrafts((p) => ({ ...p, [st.id]: '' })); }}>Add</Button>
                </div>
              </div>
            </div>

            {st.aiPlan && (
              <div className="pt-4 border-t border-[#E2E8F0] space-y-4">
                <p className="text-xs text-[#15966B] font-medium">{st.aiPlan.notice}</p>
                <div className="rounded-lg bg-[#F6F8FA] border border-[#E2E8F0] p-4">
                  <p className="text-[11px] font-semibold text-[#102A43] uppercase">Value Proposition</p>
                  <p className="text-sm text-[#172B3A] mt-1">{st.aiPlan.valueProposition}</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  {[
                    { label: 'Target Customers', items: st.aiPlan.targetCustomers },
                    { label: 'MVP Features', items: st.aiPlan.mvpFeatures },
                    { label: 'Suggested Tech Stack', items: st.aiPlan.techStack },
                    { label: 'Validation Plan', items: st.aiPlan.validationPlan },
                    { label: 'Development Roadmap', items: st.aiPlan.roadmap },
                    { label: 'Possible Challenges', items: st.aiPlan.challenges },
                  ].map((box) => (
                    <div key={box.label} className="rounded-lg border border-[#E2E8F0] p-3.5 space-y-1.5">
                      <p className="font-semibold text-[#102A43]">{box.label}</p>
                      <ul className="list-disc pl-4 space-y-1 text-[#64748B]">
                        {box.items.map((item) => <li key={item}>{item}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        ))}
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Startup Workspace" size="lg">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim() || !problem.trim()) return;
            createStartupWorkspace({ name, problem, solution, targetAudience, businessConcept, requiredSkills: skills.split(',').map((s) => s.trim()).filter(Boolean) });
            setCreateOpen(false);
            setName(''); setProblem(''); setSolution(''); setTargetAudience(''); setBusinessConcept(''); setSkills('');
            addToast({ type: 'success', title: 'Startup workspace created' });
          }}
          className="space-y-4"
        >
          <InputField id="sw-n" label="Startup name" required value={name} onChange={(e) => setName(e.target.value)} />
          <TextareaField id="sw-p" label="Problem statement" required rows={2} value={problem} onChange={(e) => setProblem(e.target.value)} />
          <TextareaField id="sw-s" label="Proposed solution" required rows={2} value={solution} onChange={(e) => setSolution(e.target.value)} />
          <InputField id="sw-a" label="Target audience" value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} />
          <TextareaField id="sw-b" label="Business concept" rows={2} value={businessConcept} onChange={(e) => setBusinessConcept(e.target.value)} />
          <InputField id="sw-sk" label="Required skills (comma-separated)" value={skills} onChange={(e) => setSkills(e.target.value)} />
          <div className="flex justify-end gap-2"><Button variant="outline" size="sm" onClick={() => setCreateOpen(false)}>Cancel</Button><Button variant="primary" size="sm" type="submit">Create Workspace</Button></div>
        </form>
      </Modal>
    </StudentPortalShell>
  );
}

// 8 & 9. INTERNSHIPS & JOBS
export function StudentOpportunitiesListPage({ kind }: { kind: 'Internship' | 'Job' }) {
  const { state, currentStudent, applyPortalOpportunity } = usePortal();
  const { addToast } = useToast();
  const [query, setQuery] = useState('');
  const [workMode, setWorkMode] = useState('All');
  const [paidFilter, setPaidFilter] = useState('All');
  const [applyOpp, setApplyOpp] = useState<PortalOpportunity | null>(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [questionAnswer, setQuestionAnswer] = useState('');
  const [resumeMeta, setResumeMeta] = useState<SafeFileMeta | undefined>();

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.opportunities
      .filter((o) => o.kind === kind)
      .filter((o) => workMode === 'All' || o.workMode === workMode)
      .filter((o) => paidFilter === 'All' || (paidFilter === 'Paid' ? o.isPaid : !o.isPaid))
      .filter((o) => !q || o.title.toLowerCase().includes(q) || o.organization.toLowerCase().includes(q) || o.requiredSkills.some((s) => s.toLowerCase().includes(q)));
  }, [kind, paidFilter, query, state.opportunities, workMode]);

  if (!currentStudent) return <StudentPortalShell title={kind === 'Internship' ? 'Internships' : 'Jobs'} />;

  return (
    <StudentPortalShell title={kind === 'Internship' ? 'Internship Discovery' : 'Job Opportunities'} subtitle="Posted by Business Partners">
      <div className="space-y-6">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <SearchBar value={query} onChange={setQuery} placeholder="Search title, skill, or organization..." className="md:col-span-6" />
          <select value={workMode} onChange={(e) => setWorkMode(e.target.value)} className="md:col-span-3 rounded-lg border border-[#E2E8F0] px-3 py-2.5 text-sm min-h-[42px]">
            <option value="All">All work modes</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="On-site">On-site</option>
          </select>
          <select value={paidFilter} onChange={(e) => setPaidFilter(e.target.value)} className="md:col-span-3 rounded-lg border border-[#E2E8F0] px-3 py-2.5 text-sm min-h-[42px]">
            <option value="All">Paid & Unpaid</option>
            <option value="Paid">Paid only</option>
            <option value="Unpaid">Unpaid / Academic</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {list.map((opp) => {
            const applied = state.applications.find((a) => a.opportunityId === opp.id && a.studentId === currentStudent.id);
            return (
              <article key={opp.id} className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-xs text-[#64748B]">{opp.workMode} · {opp.employmentType} · Due <span className="font-mono">{opp.deadline}</span></p>
                  <h2 className="text-lg font-semibold text-[#102A43]">{opp.title}</h2>
                  <p className="text-xs font-medium text-[#15966B]">{opp.organization} · {opp.compensation}</p>
                  <p className="text-sm text-[#64748B] leading-relaxed">{opp.description}</p>
                  <p className="text-xs text-[#172B3A]"><strong>Skills:</strong> {opp.requiredSkills.join(', ')}</p>
                  {opp.duration && <p className="text-xs text-[#64748B]"><strong>Duration:</strong> {opp.duration}</p>}
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
                  <span className="text-xs text-[#64748B]">{opp.location} · {opp.openings} opening(s)</span>
                  {applied ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#15966B]"><CheckCircle2 className="h-3.5 w-3.5" />{applied.status}</span>
                  ) : (
                    <Button variant="primary" size="sm" onClick={() => setApplyOpp(opp)}>Apply Now</Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <Modal open={Boolean(applyOpp)} onClose={() => setApplyOpp(null)} title={`Apply: ${applyOpp?.title ?? ''}`} subtitle={applyOpp?.organization} size="md">
        <div className="space-y-4">
          <TextareaField id="ap-cov" label="Cover letter" required rows={3} placeholder="Explain why your skills and projects fit this role..." value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} />
          <TextareaField id="ap-q" label="Highlight one relevant project or experience" rows={2} value={questionAnswer} onChange={(e) => setQuestionAnswer(e.target.value)} />
          <div className="text-xs space-y-1">
            <label className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F6F8FA] px-3 py-2 font-medium text-[#102A43] cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              {resumeMeta ? resumeMeta.fileName : currentStudent.resumeMeta ? `Use ${currentStudent.resumeMeta.fileName}` : 'Attach Resume Metadata (Demo)'}
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = '';
                  if (f) setResumeMeta({ fileName: f.name, mimeType: f.type, sizeLabel: `${Math.max(1, Math.round(f.size / 1024))} KB`, uploadedAt: new Date().toISOString().slice(0, 10) });
                }}
                className="sr-only"
              />
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setApplyOpp(null)}>Cancel</Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                if (!applyOpp) return;
                applyPortalOpportunity(applyOpp, { coverLetter, questionAnswer, resumeMeta });
                setApplyOpp(null); setCoverLetter(''); setQuestionAnswer(''); setResumeMeta(undefined);
                addToast({ type: 'success', title: 'Application submitted!', description: `${applyOpp.organization} has been notified.` });
              }}
            >
              Submit Application
            </Button>
          </div>
        </div>
      </Modal>
    </StudentPortalShell>
  );
}

// 10. APPLICATIONS
export function StudentApplicationsPage() {
  const { state, currentStudent, withdrawApplication } = usePortal();
  const { addToast } = useToast();
  if (!currentStudent) return <StudentPortalShell title="Applications" />;

  const apps = state.applications.filter((a) => a.studentId === currentStudent.id);

  return (
    <StudentPortalShell title="Application Tracker" subtitle={`${apps.length} total`}>
      <div className="bg-white border border-[#E2E8F0] rounded-xl divide-y divide-[#E2E8F0]">
        {apps.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-[#102A43]">No applications yet</p>
            <Link to="/student/internships" className="text-xs font-semibold text-[#15966B] hover:underline">Browse Internships</Link>
          </div>
        ) : (
          apps.map((app) => (
            <div key={app.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs text-[#64748B]">{app.kind} · Applied {app.createdAt} · Updated {app.updatedAt}</p>
                <h2 className="text-base font-semibold text-[#102A43]">{app.opportunityTitle}</h2>
                <p className="text-xs text-[#15966B]">{app.organization}</p>
                {app.partnerNote && <p className="text-xs text-[#172B3A] bg-[#F6F8FA] rounded px-3 py-1.5 mt-1">Partner note: {app.partnerNote}</p>}
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-xs font-semibold text-[#15966B]">{app.status}</span>
                {app.status !== 'Withdrawn' && app.status !== 'Rejected' && app.status !== 'Selected' && (
                  <Button variant="ghost" size="sm" onClick={() => { withdrawApplication(app.id); addToast({ type: 'info', title: 'Application withdrawn' }); }}>
                    Withdraw
                  </Button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </StudentPortalShell>
  );
}

// 11. PARTNER CONNECTIONS & PROJECT BRIEFS
export function StudentConnectionsPage() {
  const { state, currentStudent, respondConnection, submitBriefInterest, startOrGetDirectConversation } = usePortal();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [teamName, setTeamName] = useState('');
  const [msg, setMsg] = useState('');
  const [briefId, setBriefId] = useState<string | null>(null);

  if (!currentStudent) return <StudentPortalShell title="Partner Connections" />;

  const myConns = state.connections.filter((c) => c.toId === currentStudent.id || c.fromId === currentStudent.id);
  const activeBrief = state.briefs.find((b) => b.id === briefId) ?? null;

  return (
    <StudentPortalShell title="Partner Connections & Project Briefs" subtitle="Demo 2 & Demo 5">
      <div className="space-y-6">
        <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#102A43]">Connection Requests & Invitations</h2>
          <div className="divide-y divide-[#E2E8F0]">
            {myConns.map((c) => (
              <div key={c.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-[#15966B] font-medium">{c.kind} · {c.status}</p>
                  <p className="text-sm font-semibold text-[#102A43]">{c.fromId === currentStudent.id ? `To: ${c.toName}` : `From: ${c.fromName}`}</p>
                  <p className="text-xs text-[#64748B] mt-0.5">{c.note}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  {c.toId === currentStudent.id && c.status === 'Pending' && (
                    <>
                      <Button variant="primary" size="sm" onClick={() => { respondConnection(c.id, 'Accepted'); addToast({ type: 'success', title: 'Connection accepted' }); }}>Accept</Button>
                      <Button variant="outline" size="sm" onClick={() => { respondConnection(c.id, 'Declined'); addToast({ type: 'info', title: 'Declined' }); }}>Decline</Button>
                    </>
                  )}
                  <Button variant="ghost" size="sm" onClick={() => { const oid = c.fromId === currentStudent.id ? c.toId : c.fromId; const oname = c.fromId === currentStudent.id ? c.toName : c.fromName; startOrGetDirectConversation(oid, oname); navigate('/student/messages'); }}>Message</Button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-semibold text-[#102A43]">Partner Project Briefs (Real-World Team Challenges)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.briefs.map((b) => {
              const myInterest = state.briefInterests.find((i) => i.briefId === b.id && i.studentId === currentStudent.id);
              return (
                <article key={b.id} className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="text-xs text-[#15966B] font-medium flex items-center gap-1"><Handshake className="h-3.5 w-3.5" />{b.organization} · {b.duration}</p>
                    <h3 className="text-base font-semibold text-[#102A43]">{b.title}</h3>
                    <p className="text-xs text-[#64748B]">{b.compensation} · {b.studentsRequired} student(s)</p>
                    <p className="text-sm text-[#172B3A]">{b.description}</p>
                  </div>
                  <div className="flex justify-end">
                    {myInterest ? (
                      <span className="text-xs font-semibold text-[#15966B]">Interest: {myInterest.status}</span>
                    ) : (
                      <Button variant="navy" size="sm" onClick={() => setBriefId(b.id)}>Submit Team Interest</Button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>

      <Modal open={Boolean(activeBrief)} onClose={() => setBriefId(null)} title={`Submit Team Interest: ${activeBrief?.title ?? ''}`} size="md">
        <div className="space-y-4">
          <InputField id="bi-name" label="Team or project name" placeholder={`${currentStudent.name}'s Team`} value={teamName} onChange={(e) => setTeamName(e.target.value)} />
          <TextareaField id="bi-msg" label="Proposal & relevant skills" rows={3} value={msg} onChange={(e) => setMsg(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setBriefId(null)}>Cancel</Button>
            <Button variant="primary" size="sm" onClick={() => { if (!activeBrief) return; submitBriefInterest(activeBrief, teamName, msg); setBriefId(null); setTeamName(''); setMsg(''); addToast({ type: 'success', title: 'Team interest sent to partner' }); }}>Submit</Button>
          </div>
        </div>
      </Modal>
    </StudentPortalShell>
  );
}

// 12, 13, 14, 15
export function StudentMessagesPage() {
  return <StudentPortalShell title="Messages" subtitle="Direct & Team Conversations"><MessagingView /></StudentPortalShell>;
}
export function StudentAIMentorPage() {
  return <StudentPortalShell title="AI Innovation Mentor" subtitle="Guided Idea Support"><AIMentorWorkspace /></StudentPortalShell>;
}
export function StudentNotificationsPage() {
  const { portalNotifications, markNotificationRead, markAllNotificationsRead } = usePortal();
  const navigate = useNavigate();
  return (
    <StudentPortalShell
      title="Notifications"
      action={<Button variant="outline" size="sm" onClick={markAllNotificationsRead}>Mark all read</Button>}
    >
      <div className="bg-white border border-[#E2E8F0] rounded-xl divide-y divide-[#E2E8F0]">
        {portalNotifications.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#64748B]"><Bell className="h-6 w-6 mx-auto mb-2 text-[#CBD5E1]" />No notifications yet.</div>
        ) : (
          portalNotifications.map((n) => (
            <button key={n.id} type="button" onClick={() => { markNotificationRead(n.id); navigate(n.linkTo); }} className="w-full text-left p-5 hover:bg-[#F6F8FA] cursor-pointer">
              <p className={`text-sm ${n.read ? 'text-[#64748B]' : 'font-semibold text-[#102A43]'}`}>{n.title}</p>
              <p className="text-xs text-[#64748B] mt-0.5">{n.description} · {n.timestamp}</p>
            </button>
          ))
        )}
      </div>
    </StudentPortalShell>
  );
}
export function StudentSettingsPage() {
  const { state, currentStudent, loginPortalAccount, resetPortalData } = usePortal();
  const { addToast } = useToast();
  const navigate = useNavigate();
  if (!currentStudent) return <StudentPortalShell title="Settings" />;
  return (
    <StudentPortalShell title="Account Settings" subtitle="Privacy & Demo Switcher">
      <div className="space-y-6 max-w-3xl">
        <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-3">
          <h2 className="text-base font-semibold text-[#102A43]">Switch Student Demo Account</h2>
          <div className="flex flex-wrap gap-2">
            {state.students.map((s) => (
              <Button key={s.id} variant={s.id === currentStudent.id ? 'primary' : 'outline'} size="sm" onClick={() => { loginPortalAccount(s.id); addToast({ type: 'success', title: `Switched to ${s.name}` }); }}>
                {s.name.split(' ')[0]} ({s.department.split(' ')[0]})
              </Button>
            ))}
          </div>
        </section>
        <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-3">
          <h2 className="text-base font-semibold text-[#102A43]">Shared Platform Utilities</h2>
          <div className="flex flex-wrap gap-3 text-xs font-semibold text-[#15966B]">
            <Link to="/ai-lab" className="hover:underline">AI Innovation Evaluator</Link>
            <Link to="/idea-protection" className="hover:underline">Idea Protection Centre</Link>
            <Link to="/trust-safety" className="hover:underline">Trust & Safety</Link>
          </div>
        </section>
        <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-3">
          <h2 className="text-base font-semibold text-[#102A43]">Reset Local Demo State</h2>
          <Button variant="outline" size="sm" onClick={() => { resetPortalData(); navigate('/portal/student/auth'); }}>Reset All Portal Demo Data</Button>
        </section>
      </div>
    </StudentPortalShell>
  );
}
