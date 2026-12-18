import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, Plus, Sparkles } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Button } from '../../components/ui/Button';
import { SafeImage } from '../../components/ui/SafeImage';
import { SearchBar } from '../../components/ui/SearchBar';
import { InnovationCard } from '../../components/innovations/InnovationCard';
import { SubmitInnovationModal } from '../../components/innovations/SubmitInnovationModal';
import { TeamFinderSection } from '../../components/student/TeamFinderSection';
import { MEDIA_ASSETS } from '../../data/mockData';
import { usePlatformData } from '../../context/PlatformDataContext';
import { useToast } from '../../context/ToastContext';

type StudentTab = 'showcase' | 'profiles' | 'teams' | 'discover';

export function StudentHubPage({ defaultTab = 'showcase' }: { defaultTab?: StudentTab }) {
  const navigate = useNavigate();
  const {
    innovations,
    studentProfiles,
    opportunities,
    savedInnovationIds,
    toggleSaveInnovation,
  } = usePlatformData();
  const { addToast } = useToast();

  const [tab, setTab] = useState<StudentTab>(defaultTab);
  const [profileQuery, setProfileQuery] = useState('');
  const [submitOpen, setSubmitOpen] = useState(false);

  const studentProjects = innovations.filter((item) => item.isStudentLed);

  const studentOpps = opportunities.filter((o) =>
    ['Hackathons', 'Innovation competitions', 'Research programmes', 'Mentorship'].includes(o.type),
  );

  const filteredProfiles = useMemo(() => {
    const q = profileQuery.trim().toLowerCase();
    return studentProfiles.filter((s) => {
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.institution.toLowerCase().includes(q) ||
        s.program.toLowerCase().includes(q) ||
        s.technicalSkills.some((t) => t.toLowerCase().includes(q)) ||
        s.academicInterests.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [studentProfiles, profileQuery]);

  return (
    <PublicLayout>
      <section className="bg-white border-b border-[#E2E8F0] py-10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#15966B]">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              <span>Student Innovation Hub</span>
            </div>
            <h1 className="mt-2 text-3xl font-bold text-[#102A43] tracking-[-0.02em]">
              A welcoming workspace for student builders and first-time innovators.
            </h1>
            <p className="mt-3 text-[15px] text-[#64748B] leading-relaxed">
              Showcase capstone work, connect with peers who share your skills, form project
              teams, and discover hackathons, competitions, research studies, and mentorship.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Button variant="primary" onClick={() => navigate('/publish')}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Publish Student Project
              </Button>
              <Button variant="outline" onClick={() => navigate('/ai-lab/mentor')}>
                <Sparkles className="h-4 w-4 text-[#15966B]" aria-hidden="true" />
                Ask AI Mentor
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <SafeImage
              src={MEDIA_ASSETS.studentHub}
              alt="Students reviewing engineering blueprints and circuit prototypes in a sunlit campus commons"
              title="Student Innovation Commons"
              aspectClass="aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[260px]"
              className="rounded-xl border border-[#E2E8F0]"
            />
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 mt-8">
          <div
            role="tablist"
            aria-label="Student Hub sections"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#F6F8FA] border border-[#E2E8F0] rounded-lg w-fit"
          >
            {[
              { id: 'showcase', label: 'Project Showcase' },
              { id: 'profiles', label: 'Student Profiles' },
              { id: 'teams', label: 'Team Finder' },
              { id: 'discover', label: 'Competitions & Guidance' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => setTab(item.id as StudentTab)}
                className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === item.id ? 'bg-white text-[#102A43] shadow-sm' : 'text-[#64748B] hover:text-[#102A43]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          {tab === 'showcase' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                <h2 className="text-xl font-bold text-[#102A43]">Student-Led Projects ({studentProjects.length})</h2>
                <button
                  type="button"
                  onClick={() => setSubmitOpen(true)}
                  className="text-xs font-semibold text-[#15966B] hover:underline cursor-pointer"
                >
                  Quick add project
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {studentProjects.map((item) => (
                  <InnovationCard
                    key={item.id}
                    innovation={item}
                    saved={savedInnovationIds.includes(item.id)}
                    onToggleSave={(id) => {
                      const saved = toggleSaveInnovation(id);
                      addToast({
                        type: 'success',
                        title: saved ? 'Saved to favourites' : 'Removed from favourites',
                        description: item.title,
                      });
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {tab === 'profiles' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-[#102A43]">Student Skill Profiles (Sample)</h2>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Explore peers by technical skill, academic interest, and project achievements.
                  </p>
                </div>
                <SearchBar
                  value={profileQuery}
                  onChange={setProfileQuery}
                  placeholder="Search skills, university, or interest..."
                  className="sm:w-80"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProfiles.map((stu) => (
                  <article
                    key={stu.id}
                    className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs text-[#15966B] font-medium">
                          {stu.year} · {stu.location}
                        </p>
                        <h3 className="mt-1 text-lg font-semibold text-[#102A43]">{stu.name}</h3>
                        <p className="text-xs text-[#64748B]">
                          {stu.program} · {stu.institution}
                        </p>
                      </div>
                      <p className="text-sm text-[#172B3A] leading-relaxed">{stu.bio}</p>
                      <div className="space-y-1.5 text-xs pt-2 border-t border-[#E2E8F0]">
                        <p>
                          <span className="font-medium text-[#102A43]">Skills: </span>
                          <span className="text-[#64748B]">{stu.technicalSkills.join(' · ')}</span>
                        </p>
                        <p>
                          <span className="font-medium text-[#102A43]">Interests: </span>
                          <span className="text-[#64748B]">{stu.academicInterests.join(' · ')}</span>
                        </p>
                        <div>
                          <span className="font-medium text-[#102A43]">Achievements: </span>
                          <ul className="mt-1 space-y-1 text-[#64748B] list-disc pl-4">
                            {stu.achievements.map((a) => (
                              <li key={a}>{a}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-2 text-xs">
                      <span className="text-[#64748B]">{stu.availability}</span>
                      <button
                        type="button"
                        onClick={() => setTab('teams')}
                        className="font-semibold text-[#15966B] hover:underline cursor-pointer"
                      >
                        Find team
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {tab === 'teams' && <TeamFinderSection />}

          {tab === 'discover' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    num: '01.',
                    title: 'New to innovating?',
                    desc: 'Start with a simple 1-page problem note inside Publish Innovation saved as a Private draft.',
                    cta: 'Start Draft',
                    to: '/publish',
                  },
                  {
                    num: '02.',
                    title: 'Need beginner guidance?',
                    desc: 'Ask the AI Innovation Mentor how to validate ideas, pick starter tech, or protect early work.',
                    cta: 'Open AI Mentor',
                    to: '/ai-lab/mentor',
                  },
                  {
                    num: '03.',
                    title: 'Looking for teammates?',
                    desc: 'Post clear role requirements in Team Finder and review incoming student applications in one place.',
                    cta: 'Open Team Finder',
                    to: '/team-finder',
                  },
                ].map((card) => (
                  <div key={card.num} className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col justify-between gap-4">
                    <div>
                      <p className="font-mono text-xs text-[#15966B] tabular-nums">{card.num}</p>
                      <h3 className="mt-2 text-base font-semibold text-[#102A43]">{card.title}</h3>
                      <p className="mt-2 text-sm text-[#64748B] leading-relaxed">{card.desc}</p>
                    </div>
                    <Link to={card.to} className="text-xs font-semibold text-[#102A43] hover:text-[#15966B]">
                      {card.cta} →
                    </Link>
                  </div>
                ))}
              </div>

              <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
                  <h2 className="text-lg font-semibold text-[#102A43]">
                    Hackathons, Competitions, Research & Mentorship (Sample)
                  </h2>
                  <Link to="/opportunities" className="text-xs font-semibold text-[#15966B] hover:underline">
                    Open Opportunity Tracker
                  </Link>
                </div>
                <div className="divide-y divide-[#E2E8F0]">
                  {studentOpps.map((opp) => (
                    <div key={opp.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-[#64748B]">
                          {opp.type} · Due <span className="font-mono tabular-nums">{opp.deadline}</span> · {opp.verificationStatus}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#102A43]">{opp.title}</p>
                        <p className="text-xs text-[#64748B] mt-0.5">{opp.organization}</p>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => navigate('/opportunities')}>
                        View & Track
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <SubmitInnovationModal open={submitOpen} onClose={() => setSubmitOpen(false)} />
    </PublicLayout>
  );
}
