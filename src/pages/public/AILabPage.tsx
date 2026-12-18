import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Cpu, FileCheck2, Info, MessageSquare } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Button } from '../../components/ui/Button';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormControls';
import { LoadingState } from '../../components/ui/LoadingState';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { AIMentorWorkspace } from '../../components/ai/AIMentorWorkspace';
import { runAIEvaluation } from '../../services/api';
import { usePlatformData } from '../../context/PlatformDataContext';
import { useToast } from '../../context/ToastContext';
import {
  AIEvaluationReport,
  InnovationStage,
  MARKETPLACE_CATEGORIES,
} from '../../types';

const STAGES: InnovationStage[] = ['Concept', 'Prototype', 'Pilot Testing', 'Ready to Scale'];

interface AILabPageProps {
  defaultTab?: 'evaluator' | 'mentor';
}

export function AILabPage({ defaultTab = 'evaluator' }: AILabPageProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { evaluations, addEvaluation } = usePlatformData();
  const { addToast } = useToast();

  const [tab, setTab] = useState<'evaluator' | 'mentor'>(defaultTab);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(MARKETPLACE_CATEGORIES[0]);
  const [stage, setStage] = useState<InnovationStage>('Concept');
  const [technology, setTechnology] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [problem, setProblem] = useState('');
  const [solution, setSolution] = useState('');
  const [resources, setResources] = useState('');
  const [challenges, setChallenges] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeReport, setActiveReport] = useState<AIEvaluationReport | null>(
    evaluations[0] ?? null,
  );

  useEffect(() => {
    setTab(defaultTab);
  }, [defaultTab]);

  // Allow InnovationDetailPage to prefill the Evaluator
  useEffect(() => {
    const prefill = (location.state as { prefill?: Record<string, string> } | null)?.prefill;
    if (!prefill) return;
    if (prefill.title) setTitle(prefill.title);
    if (prefill.problem) setProblem(prefill.problem);
    if (prefill.solution) setSolution(prefill.solution);
    if (prefill.category) setCategory(prefill.category);
    if (prefill.technology) setTechnology(prefill.technology);
    if (prefill.targetAudience) setTargetAudience(prefill.targetAudience);
    if (prefill.resources) setResources(prefill.resources);
    if (prefill.stage && STAGES.includes(prefill.stage as InnovationStage)) {
      setStage(prefill.stage as InnovationStage);
    }
    setTab('evaluator');
  }, [location.state]);

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 4 || problem.trim().length < 15 || solution.trim().length < 15) {
      setError('Enter an idea title, problem statement, and proposed solution before running the evaluation.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await runAIEvaluation({
        title,
        problem,
        solution,
        targetAudience,
        category,
        technology,
        stage,
        resources,
        challenges,
      });
      addEvaluation(res.report);
      setActiveReport(res.report);
      addToast({
        type: 'success',
        title: res.source === 'gemini-live' ? 'Gemini evaluation completed' : 'Structured report generated',
        description: `Saved 13-section review for "${res.report.innovationTitle}".`,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to evaluate right now.');
    } finally {
      setLoading(false);
    }
  };

  const chartData = activeReport
    ? [
        { metric: 'Problem Clarity', short: 'Problem', score: activeReport.scores.problemClarity },
        { metric: 'Solution Relevance', short: 'Solution', score: activeReport.scores.solutionRelevance },
        { metric: 'Technical Feasibility', short: 'Feasibility', score: activeReport.scores.technicalFeasibility },
        { metric: 'Audience Fit', short: 'Audience', score: activeReport.scores.audienceFit },
        { metric: 'Resource Readiness', short: 'Resources', score: activeReport.scores.resourceReadiness },
      ]
    : [];

  return (
    <PublicLayout>
      <section className="bg-white border-b border-[#E2E8F0] py-10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#15966B]">
                <Cpu className="h-4 w-4" aria-hidden="true" />
                <span>AI Innovation Lab</span>
              </div>
              <h1 className="mt-2 text-3xl font-bold text-[#102A43] tracking-[-0.02em]">
                {tab === 'evaluator' ? 'AI Innovation Evaluator' : 'AI Innovation Mentor'}
              </h1>
              <p className="mt-2 max-w-2xl text-[15px] text-[#64748B] leading-relaxed">
                {tab === 'evaluator'
                  ? 'Generate a structured 13-section planning report covering feasibility, audience fit, risks, validation experiments, and roadmap milestones.'
                  : 'Interactive guidance for students and first-time creators learning how to validate, build, team up, and protect their innovations.'}
              </p>
            </div>

            <div
              role="tablist"
              aria-label="AI Lab tools"
              className="flex items-center gap-1 p-1 bg-[#F6F8FA] border border-[#E2E8F0] rounded-lg self-start"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'evaluator'}
                onClick={() => {
                  setTab('evaluator');
                  navigate('/ai-lab', { replace: true });
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === 'evaluator' ? 'bg-white text-[#102A43] shadow-sm' : 'text-[#64748B] hover:text-[#102A43]'
                }`}
              >
                <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
                Innovation Evaluator
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'mentor'}
                onClick={() => {
                  setTab('mentor');
                  navigate('/ai-lab/mentor', { replace: true });
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === 'mentor' ? 'bg-white text-[#102A43] shadow-sm' : 'text-[#64748B] hover:text-[#102A43]'
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                AI Mentor
              </button>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-lg bg-[#F6F8FA] border border-[#E2E8F0] px-4 py-3 text-xs text-[#64748B] max-w-4xl">
            <Info className="h-4 w-4 text-[#102A43] mt-0.5 shrink-0" aria-hidden="true" />
            <p>
              Server-side Gemini API is used when configured. When API credentials are unavailable,
              INNOVARA provides a structured local demonstration fallback so workflows stay usable.
              AI-generated scores are illustrative planning estimates—not verified market data or
              guaranteed outcomes.
            </p>
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          {tab === 'mentor' ? (
            <AIMentorWorkspace />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Evaluator Input Form */}
              <form
                onSubmit={handleEvaluate}
                className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4 lg:sticky lg:top-20"
              >
                <h2 className="text-base font-semibold text-[#102A43]">Evaluation Input</h2>
                {error && <ErrorBanner message={error} />}

                <InputField
                  id="ev-title"
                  label="Idea title"
                  required
                  placeholder="e.g., Solar Cold-Storage Locker"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
                  <SelectField
                    id="ev-cat"
                    label="Category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    options={MARKETPLACE_CATEGORIES.map((c) => ({ value: c, label: c }))}
                  />
                  <SelectField
                    id="ev-stage"
                    label="Development stage"
                    value={stage}
                    onChange={(e) => setStage(e.target.value as InnovationStage)}
                    options={STAGES.map((s) => ({ value: s, label: s }))}
                  />
                </div>
                <InputField
                  id="ev-tech"
                  label="Technology / tools"
                  placeholder="e.g., ESP32, React, Python"
                  value={technology}
                  onChange={(e) => setTechnology(e.target.value)}
                />
                <InputField
                  id="ev-audience"
                  label="Target audience"
                  placeholder="e.g., Smallholder produce cooperatives"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                />
                <TextareaField
                  id="ev-problem"
                  label="Problem statement"
                  required
                  rows={3}
                  placeholder="What barrier exists today?"
                  value={problem}
                  onChange={(e) => setProblem(e.target.value)}
                />
                <TextareaField
                  id="ev-solution"
                  label="Proposed solution"
                  required
                  rows={3}
                  placeholder="How does your idea solve it?"
                  value={solution}
                  onChange={(e) => setSolution(e.target.value)}
                />
                <TextareaField
                  id="ev-resources"
                  label="Available resources"
                  rows={2}
                  placeholder="Team size, workshop access, lab equipment, budget..."
                  value={resources}
                  onChange={(e) => setResources(e.target.value)}
                />
                <TextareaField
                  id="ev-challenges"
                  label="Key challenges"
                  rows={2}
                  placeholder="Main unknowns, costs, or adoption obstacles..."
                  value={challenges}
                  onChange={(e) => setChallenges(e.target.value)}
                />

                <Button type="submit" variant="navy" fullWidth loading={loading}>
                  Generate 13-Section Report
                </Button>
              </form>

              {/* Evaluator Report View */}
              <div className="lg:col-span-8 space-y-6">
                {loading ? (
                  <LoadingState rows={4} />
                ) : activeReport ? (
                  <div className="space-y-6">
                    {/* Header + Scorecards */}
                    <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-6">
                      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
                        <div>
                          <p className="text-xs font-medium text-[#15966B]">
                            {activeReport.status} · {activeReport.category} · {activeReport.createdAt}
                          </p>
                          <h2 className="mt-1.5 text-2xl font-bold text-[#102A43]">
                            {activeReport.innovationTitle}
                          </h2>
                          {activeReport.notice && (
                            <p className="mt-1.5 text-xs text-[#64748B]">{activeReport.notice}</p>
                          )}
                        </div>
                        <FileCheck2 className="h-5 w-5 text-[#15966B] shrink-0" aria-hidden="true" />
                      </div>

                      <p className="text-sm text-[#172B3A] leading-relaxed">
                        {activeReport.executiveSummary}
                      </p>

                      {/* Scorecards */}
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                        {chartData.map((item) => (
                          <div key={item.metric} className="bg-[#F6F8FA] border border-[#E2E8F0] rounded-lg p-3.5">
                            <p className="text-[11px] text-[#64748B] truncate">{item.short}</p>
                            <p className="mt-1 text-xl font-bold text-[#102A43] font-mono tabular-nums">
                              {item.score}
                              <span className="text-xs font-normal text-[#64748B]">/100</span>
                            </p>
                          </div>
                        ))}
                      </div>

                      <p className="text-[11px] text-[#64748B]">
                        Illustrative planning scores only — not verified market data or guaranteed outcomes.
                      </p>

                      {/* Charts */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                        <div className="h-60">
                          <p className="text-xs font-semibold text-[#102A43] mb-2">Readiness Profile</p>
                          <ResponsiveContainer width="100%" height="100%">
                            <RadarChart data={chartData}>
                              <PolarGrid stroke="#E2E8F0" />
                              <PolarAngleAxis dataKey="short" tick={{ fill: '#64748B', fontSize: 11 }} />
                              <Radar
                                name="Estimate"
                                dataKey="score"
                                stroke="#15966B"
                                fill="#15966B"
                                fillOpacity={0.22}
                              />
                              <Tooltip />
                            </RadarChart>
                          </ResponsiveContainer>
                        </div>

                        <div className="h-60">
                          <p className="text-xs font-semibold text-[#102A43] mb-2">Dimension Comparison</p>
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 16 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                              <XAxis type="number" domain={[0, 100]} tick={{ fill: '#64748B', fontSize: 11 }} />
                              <YAxis type="category" dataKey="short" width={72} tick={{ fill: '#172B3A', fontSize: 11 }} />
                              <Tooltip />
                              <Bar dataKey="score" fill="#102A43" radius={[0, 4, 4, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </div>

                    {/* All 13 Structured Sections */}
                    <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 divide-y divide-[#E2E8F0]">
                      <div className="pb-5 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <h3 className="text-sm font-semibold text-[#102A43]">01. Problem Clarity</h3>
                          <p className="mt-1.5 text-sm text-[#64748B] leading-relaxed">{activeReport.problemClarity}</p>
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-[#102A43]">02. Solution Relevance</h3>
                          <p className="mt-1.5 text-sm text-[#64748B] leading-relaxed">{activeReport.solutionRelevance}</p>
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-[#102A43]">03. Technical Feasibility</h3>
                          <p className="mt-1.5 text-sm text-[#64748B] leading-relaxed">{activeReport.technicalFeasibility}</p>
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-[#102A43]">04. Target Audience Analysis</h3>
                          <p className="mt-1.5 text-sm text-[#64748B] leading-relaxed">{activeReport.targetAudienceAnalysis}</p>
                        </div>
                      </div>

                      <div className="py-5">
                        <h3 className="text-sm font-semibold text-[#102A43]">05. Market Research Suggestions</h3>
                        <ul className="mt-2 space-y-1.5 text-sm text-[#172B3A] leading-relaxed list-disc pl-5">
                          {activeReport.marketResearchSuggestions.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="py-5 grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                          <h3 className="text-sm font-semibold text-[#15966B]">06. Strengths</h3>
                          <ul className="mt-2 space-y-1.5 text-sm text-[#172B3A] list-disc pl-4">
                            {activeReport.strengths.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-[#102A43]">07. Weaknesses</h3>
                          <ul className="mt-2 space-y-1.5 text-sm text-[#64748B] list-disc pl-4">
                            {activeReport.weaknesses.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-red-700">08. Risks</h3>
                          <ul className="mt-2 space-y-1.5 text-sm text-[#64748B] list-disc pl-4">
                            {activeReport.risks.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="py-5 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <h3 className="text-sm font-semibold text-[#102A43]">09. Suggested Technologies</h3>
                          <p className="mt-2 text-sm text-[#172B3A] leading-relaxed">
                            {activeReport.suggestedTechnologies.join(' · ')}
                          </p>
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-[#102A43]">10. Improvement Recommendations</h3>
                          <ul className="mt-2 space-y-1.5 text-sm text-[#172B3A] list-disc pl-4">
                            {activeReport.improvementRecommendations.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="py-5">
                        <h3 className="text-sm font-semibold text-[#102A43]">11. Validation Experiments</h3>
                        <ul className="mt-2 space-y-1.5 text-sm text-[#172B3A] list-disc pl-5">
                          {activeReport.validationExperiments.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="py-5">
                        <h3 className="text-sm font-semibold text-[#102A43]">12. Development Roadmap</h3>
                        <div className="mt-3 overflow-x-auto">
                          <table className="w-full text-left text-sm">
                            <thead>
                              <tr className="border-b border-[#E2E8F0] text-xs font-medium text-[#64748B]">
                                <th className="py-2 pr-4">Phase</th>
                                <th className="py-2 pr-4">Milestone</th>
                                <th className="py-2">Deliverable</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E2E8F0]">
                              {activeReport.developmentRoadmap.map((row) => (
                                <tr key={row.phase}>
                                  <td className="py-2.5 pr-4 font-mono text-xs text-[#15966B] whitespace-nowrap">{row.phase}</td>
                                  <td className="py-2.5 pr-4 font-medium text-[#102A43]">{row.milestone}</td>
                                  <td className="py-2.5 text-[#64748B]">{row.deliverable}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div className="pt-5">
                        <h3 className="text-sm font-semibold text-[#102A43]">13. Next Steps</h3>
                        <ul className="mt-2 space-y-1.5 text-sm text-[#172B3A] list-disc pl-5">
                          {activeReport.nextSteps.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ) : null}

                {/* Saved Reports List */}
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
                  <h3 className="text-sm font-semibold text-[#102A43]">Saved Evaluation Reports</h3>
                  <div className="mt-3 divide-y divide-[#E2E8F0]">
                    {evaluations.map((rep) => (
                      <button
                        key={rep.id}
                        type="button"
                        onClick={() => setActiveReport(rep)}
                        className={`w-full py-3 px-2 -mx-2 rounded-lg text-left flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                          activeReport?.id === rep.id ? 'bg-[#F6F8FA]' : 'hover:bg-[#F6F8FA]/70'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#102A43] truncate">
                            {rep.innovationTitle}
                          </p>
                          <p className="text-xs text-[#64748B]">
                            {rep.category} · {rep.status} · {rep.createdAt}
                          </p>
                        </div>
                        <span className="text-xs font-medium text-[#15966B] shrink-0">View</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
