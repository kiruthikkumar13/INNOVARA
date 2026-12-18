import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Button } from '../../components/ui/Button';
import { InputField, TextareaField } from '../../components/ui/FormControls';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { ROLE_DEFINITIONS } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { UserRole } from '../../types';

const FOCUS_AREAS = [
  'Clean Water & Environment',
  'Civic Technology',
  'Assistive Education',
  'Agricultural Systems',
  'Healthcare Access',
  'Renewable Energy',
];

export function GetStartedPage() {
  const navigate = useNavigate();
  const { registerDemoAccount } = useAuth();
  const { addToast } = useToast();

  const [step, setStep] = useState<1 | 2>(1);
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [focusAreas, setFocusAreas] = useState<string[]>(['Civic Technology']);
  const [error, setError] = useState('');

  const toggleFocus = (area: string) => {
    setFocusAreas((prev) =>
      prev.includes(area) ? prev.filter((item) => item !== area) : [...prev, area],
    );
  };

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || !email.includes('@')) {
      setError('Enter your full name and a valid email address.');
      return;
    }
    setError('');
    const created = registerDemoAccount({
      name,
      email,
      role: selectedRole,
      organization,
      location,
      bio,
      skills: skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      focusAreas,
    });
    addToast({
      type: 'success',
      title: 'Demo profile created',
      description: `Opening your workspace as ${ROLE_DEFINITIONS.find((r) => r.id === created.role)?.label}.`,
    });
    navigate('/dashboard');
  };

  const activeRoleDef = ROLE_DEFINITIONS.find((r) => r.id === selectedRole) ?? ROLE_DEFINITIONS[0];

  return (
    <PublicLayout>
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#15966B]">
                Onboarding · Step {step} of 2 · Demo Environment
              </p>
              <h1 className="mt-1.5 text-3xl font-bold text-[#102A43] tracking-[-0.02em]">
                {step === 1 ? 'Choose your role in INNOVARA' : 'Complete your demo profile'}
              </h1>
              <p className="mt-2 text-sm text-[#64748B]">
                {step === 1
                  ? 'Every role receives tailored tools, discovery feeds, and dashboard actions.'
                  : `Selected role: ${activeRoleDef.label}. Stored locally for this foundation preview.`}
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#64748B]">
              <span className={step === 1 ? 'text-[#102A43]' : 'text-[#15966B]'}>01. Role</span>
              <span aria-hidden="true">/</span>
              <span className={step === 2 ? 'text-[#102A43]' : 'text-[#64748B]'}>02. Profile</span>
            </div>
          </div>

          {step === 1 ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {ROLE_DEFINITIONS.map((role) => {
                  const selected = selectedRole === role.id;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setSelectedRole(role.id)}
                      className={`text-left rounded-xl p-5 border transition-colors cursor-pointer flex flex-col justify-between ${
                        selected
                          ? 'bg-[#102A43] text-white border-[#102A43]'
                          : 'bg-white text-[#172B3A] border-[#E2E8F0] hover:border-[#15966B]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="text-base font-semibold">{role.label}</h2>
                          {selected && <Check className="h-4 w-4 text-[#20B486] shrink-0" />}
                        </div>
                        <p
                          className={`mt-2 text-xs leading-relaxed ${
                            selected ? 'text-white/75' : 'text-[#64748B]'
                          }`}
                        >
                          {role.description}
                        </p>
                      </div>
                      <ul
                        className={`mt-4 pt-3 border-t text-[11px] space-y-1 ${
                          selected
                            ? 'border-white/15 text-white/80'
                            : 'border-[#E2E8F0] text-[#64748B]'
                        }`}
                      >
                        {role.capabilities.map((cap) => (
                          <li key={cap}>{cap}</li>
                        ))}
                      </ul>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button variant="ghost" onClick={() => navigate('/login')}>
                  Use existing demo account
                </Button>
                <Button variant="primary" size="lg" onClick={() => setStep(2)}>
                  Continue as {activeRoleDef.shortLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleFinish}
              className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-5 max-w-3xl"
            >
              {error && <ErrorBanner message={error} />}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  id="ob-name"
                  label="Full name"
                  required
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <InputField
                  id="ob-email"
                  label="Email address"
                  type="email"
                  required
                  placeholder="you@example.org"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  id="ob-org"
                  label="University, company, or affiliation"
                  placeholder="e.g., Independent Innovator"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                />
                <InputField
                  id="ob-loc"
                  label="City & country"
                  placeholder="e.g., Accra, Ghana"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>

              <TextareaField
                id="ob-bio"
                label="Short profile introduction"
                rows={3}
                placeholder="Share what you are building, researching, sourcing, or supporting..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />

              <InputField
                id="ob-skills"
                label="Skills or focus tags"
                helperText="Comma separated (e.g., Sensor Hardware, Public Policy, Impact Investing)"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
              />

              <div className="space-y-2">
                <p className="text-sm font-medium text-[#172B3A]">Areas of interest</p>
                <div className="flex flex-wrap gap-2">
                  {FOCUS_AREAS.map((area) => {
                    const active = focusAreas.includes(area);
                    return (
                      <button
                        key={area}
                        type="button"
                        onClick={() => toggleFocus(area)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#102A43] text-white border-[#102A43]'
                            : 'bg-[#F6F8FA] text-[#172B3A] border-[#E2E8F0] hover:border-[#15966B]'
                        }`}
                      >
                        {area}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
                <Button variant="outline" onClick={() => setStep(1)}>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back to Roles
                </Button>
                <Button variant="primary" size="lg" type="submit">
                  Enter Dashboard
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </form>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
