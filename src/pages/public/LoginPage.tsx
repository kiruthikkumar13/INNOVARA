import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Building2, GraduationCap, Info, RotateCcw } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Button } from '../../components/ui/Button';
import { InputField } from '../../components/ui/FormControls';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { Modal } from '../../components/ui/Modal';
import { DEMO_ACCOUNTS, getRoleDefinition } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';
import { DEMO_CREDENTIALS, usePortal } from '../../context/PortalContext';
import { useToast } from '../../context/ToastContext';
import { removeStorage, STORAGE_KEYS } from '../../services/storage';

const DEMO_JOURNEYS = [
  {
    code: 'Journey A',
    title: 'Student Innovator',
    accountId: 'demo-student',
    steps: 'Sign in → update profile → publish private/public idea → run AI Evaluator → inspect report.',
    to: '/publish',
    cta: 'Open Publish Form',
  },
  {
    code: 'Journey B',
    title: 'Team Collaboration',
    accountId: 'demo-developer',
    steps: 'Browse Team Finder → apply to a project → switch to project owner → accept request.',
    to: '/team-finder',
    cta: 'Open Team Finder',
  },
  {
    code: 'Journey C',
    title: 'Buyer Connection',
    accountId: 'demo-buyer-direct',
    steps: 'Search Marketplace → open dossier details → send purchase inquiry → verify in creator dashboard.',
    to: '/explore',
    cta: 'Open Marketplace',
  },
  {
    code: 'Journey D',
    title: 'Accountability & Governance',
    accountId: 'demo-admin',
    steps: 'File complaint as user → copy GRV ref → switch to Admin → add notes & resolve → track update.',
    to: '/trust-safety',
    cta: 'Open Trust Centre',
  },
  {
    code: 'Journey E',
    title: 'AI Innovation Mentor',
    accountId: 'demo-creator',
    steps: 'Enter a beginner idea → receive roadmap, stack, milestones, and recommended next steps.',
    to: '/ai-lab/mentor',
    cta: 'Open AI Mentor',
  },
];

export function LoginPage() {
  const navigate = useNavigate();
  const { loginWithDemo, loginWithEmail } = useAuth();
  const { loginPortalAccount } = usePortal();
  const { addToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [resetOpen, setResetOpen] = useState(false);

  const handleDemoLogin = (accountId: string, destination = '/dashboard') => {
    const account = loginWithDemo(accountId);
    addToast({
      type: 'success',
      title: `Signed in as ${account.name}`,
      description: `Demo account · ${getRoleDefinition(account.role).label}`,
    });
    navigate(destination);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result = loginWithEmail(email, password);
    if (!result.ok) {
      setError(result.error ?? 'Unable to sign in.');
      return;
    }
    addToast({
      type: 'success',
      title: `Welcome back, ${result.user?.name}`,
      description: 'Local demo session active.',
    });
    navigate('/dashboard');
  };

  const confirmResetDemo = () => {
    Object.values(STORAGE_KEYS).forEach((key) => removeStorage(key));
    setResetOpen(false);
    window.location.href = '/login';
  };

  return (
    <PublicLayout>
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1200px] space-y-10">
          {/* Two-Portal Ecosystem Entry */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-[#102A43] text-white rounded-xl p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wide text-[#20B486]">
                  <GraduationCap className="h-4 w-4" aria-hidden="true" />
                  Portal A · Student Ecosystem
                </div>
                <h2 className="text-xl font-bold">{DEMO_CREDENTIALS.STUDENT.label}</h2>
                <p className="text-xs text-white/75 leading-relaxed">
                  Click below to enter the Student Dashboard directly.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    loginPortalAccount(DEMO_CREDENTIALS.STUDENT.accountId);
                    addToast({ type: 'success', title: DEMO_CREDENTIALS.STUDENT.label, description: DEMO_CREDENTIALS.STUDENT.displayName });
                    navigate('/student/overview');
                  }}
                >
                  {DEMO_CREDENTIALS.STUDENT.label} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
                <Button variant="outline" size="sm" className="!border-white/30 !text-white hover:!bg-white/10" onClick={() => navigate('/portal/student/auth')}>
                  More Options
                </Button>
              </div>
            </div>

            <div className="bg-[#0B1F33] text-white rounded-xl p-6 flex flex-col justify-between gap-4 border border-[#EAB308]/30">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wide text-[#EAB308]">
                  <Building2 className="h-4 w-4" aria-hidden="true" />
                  Portal B · Organizations &amp; Hiring
                </div>
                <h2 className="text-xl font-bold">{DEMO_CREDENTIALS.PARTNER.label}</h2>
                <p className="text-xs text-white/75 leading-relaxed">
                  Click below to enter the Business &amp; Partners Dashboard directly.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    loginPortalAccount(DEMO_CREDENTIALS.PARTNER.accountId);
                    addToast({ type: 'success', title: DEMO_CREDENTIALS.PARTNER.label, description: DEMO_CREDENTIALS.PARTNER.displayName });
                    navigate('/partner/overview');
                  }}
                >
                  {DEMO_CREDENTIALS.PARTNER.label} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
                <Button variant="outline" size="sm" className="!border-white/30 !text-white hover:!bg-white/10" onClick={() => navigate('/portal/partner/auth')}>
                  More Options
                </Button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Email Form */}
            <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-5">
              <div>
                <p className="text-xs font-medium text-[#15966B]">Demonstration Authentication</p>
                <h1 className="mt-1.5 text-2xl font-bold text-[#102A43]">Login to INNOVARA</h1>
                <p className="mt-1.5 text-sm text-[#64748B] leading-relaxed">
                  Use any one-click role account on the right to explore the complete interactive
                  prototype without external credentials. All changes persist in local browser storage.
                </p>
              </div>

              {error && <ErrorBanner message={error} />}

              <form onSubmit={handleSubmit} className="space-y-4">
                <InputField
                  id="login-email"
                  label="Demo email address"
                  type="email"
                  required
                  placeholder="amara.demo@innovara.example"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <InputField
                  id="login-password"
                  label="Demo password"
                  type="password"
                  required
                  helperText="Any 4+ character value works for local demo accounts (never enter real passwords)."
                  placeholder="Enter demo passphrase"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <Button variant="navy" fullWidth type="submit">
                  Sign In
                </Button>
              </form>

              <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
                <Link to="/get-started" className="font-semibold text-[#15966B] hover:underline">
                  Create a custom demo profile
                </Link>
                <button
                  type="button"
                  onClick={() => setResetOpen(true)}
                  className="inline-flex items-center gap-1 text-[#64748B] hover:text-[#102A43] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset demo data
                </button>
              </div>
            </div>

            {/* 7 Demo Accounts */}
            <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-5">
              <div className="flex items-start gap-2.5 rounded-lg bg-[#F6F8FA] border border-[#E2E8F0] px-4 py-3 text-xs text-[#64748B]">
                <Info className="h-4 w-4 text-[#102A43] shrink-0 mt-0.5" aria-hidden="true" />
                <p>
                  <span className="font-semibold text-[#102A43]">7 Clearly Labelled Demo Accounts:</span>{' '}
                  Switch seamlessly between student, creator, developer, buyer, company, investor, and
                  administrator roles. Zero real credentials are used.
                </p>
              </div>

              <div className="divide-y divide-[#E2E8F0]">
                {DEMO_ACCOUNTS.map((acct) => {
                  const role = getRoleDefinition(acct.role);
                  return (
                    <div
                      key={acct.id}
                      className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#102A43]">
                          {acct.name}{' '}
                          <span className="font-normal text-[#15966B]">· {role.label}</span>
                        </p>
                        <p className="text-xs text-[#64748B] truncate mt-0.5">{acct.organization}</p>
                      </div>
                      <Button
                        variant={acct.role === 'admin' ? 'navy' : 'outline'}
                        size="sm"
                        onClick={() => handleDemoLogin(acct.id)}
                      >
                        Enter Demo
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Live Presentation Guide (Journeys A–E) */}
          <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-5">
            <div>
              <p className="text-xs font-medium text-[#15966B]">Presentation Walkthrough</p>
              <h2 className="mt-1 text-xl font-bold text-[#102A43]">
                Five Guided Live Demonstration Journeys
              </h2>
              <p className="mt-1 text-sm text-[#64748B]">
                Launch directly into each end-to-end workflow with its corresponding role account signed in.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {DEMO_JOURNEYS.map((j) => (
                <div
                  key={j.code}
                  className="rounded-lg bg-[#F6F8FA] border border-[#E2E8F0] p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <p className="font-mono text-[11px] font-semibold text-[#15966B]">{j.code}</p>
                    <h3 className="text-sm font-semibold text-[#102A43]">{j.title}</h3>
                    <p className="text-xs text-[#64748B] leading-relaxed">{j.steps}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDemoLogin(j.accountId, j.to)}
                  >
                    {j.cta}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </section>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset Demonstration Data?"
        subtitle="Clears local edits and restores seeded sample records"
        size="md"
      >
        <div className="space-y-4 text-sm">
          <p className="text-xs text-[#64748B] leading-relaxed">
            This removes any drafts, complaints, team applications, evaluations, and custom profiles
            saved in your browser&apos;s local demo storage and restores the original seeded dataset.
          </p>
          <div className="flex justify-end gap-2.5 pt-2 border-t border-[#E2E8F0]">
            <Button variant="outline" size="sm" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button variant="navy" size="sm" onClick={confirmResetDemo}>
              Confirm Reset
            </Button>
          </div>
        </div>
      </Modal>
    </PublicLayout>
  );
}
