import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Briefcase, GraduationCap, Info } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Button } from '../../components/ui/Button';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormControls';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { DEMO_CREDENTIALS, usePortal } from '../../context/PortalContext';
import { useToast } from '../../context/ToastContext';
import { PARTNER_ORG_TYPES, PartnerOrgType, PortalType } from '../../types/portal';

export function PortalAuthPage({ portal }: { portal: PortalType }) {
  const isStudent = portal === 'STUDENT';
  const navigate = useNavigate();
  const { state, loginPortalAccount, loginPortalByEmail, registerStudent, registerPartner } = usePortal();
  const { addToast } = useToast();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [error, setError] = useState('');

  // Login fields
  const activeCred = DEMO_CREDENTIALS[portal];
  const [loginEmail, setLoginEmail] = useState<string>('');
  const [loginPassword, setLoginPassword] = useState<string>('');

  // Student registration fields (all 9 required fields)
  const [stuName, setStuName] = useState('');
  const [stuEmail, setStuEmail] = useState('');
  const [stuPassword, setStuPassword] = useState('');
  const [stuInstitution, setStuInstitution] = useState('');
  const [stuDegree, setStuDegree] = useState('');
  const [stuDepartment, setStuDepartment] = useState('');
  const [stuYear, setStuYear] = useState('3rd Year');
  const [stuSkills, setStuSkills] = useState('');
  const [stuInterests, setStuInterests] = useState('');

  // Partner registration fields (all 8 required fields + 7 subcategories)
  const [parContact, setParContact] = useState('');
  const [parOrgName, setParOrgName] = useState('');
  const [parEmail, setParEmail] = useState('');
  const [parPassword, setParPassword] = useState('');
  const [parOrgType, setParOrgType] = useState<PartnerOrgType>('Startups');
  const [parIndustry, setParIndustry] = useState('');
  const [parWebsite, setParWebsite] = useState('');
  const [parDesc, setParDesc] = useState('');

  const demoList = isStudent ? state.students : state.partners;

  const enterPortal = (id: string, label: string) => {
    loginPortalAccount(id);
    addToast({
      type: 'success',
      title: `Signed into ${isStudent ? 'Student' : 'Partner'} Portal`,
      description: label,
    });
    navigate(isStudent ? '/student/overview' : '/partner/overview');
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result = loginPortalByEmail(portal, loginEmail, loginPassword);
    if (!result.ok) {
      setError(result.error || 'Could not sign in.');
      return;
    }
    addToast({
      type: 'success',
      title: 'Welcome back',
      description: `Demo ${isStudent ? 'Student' : 'Partner'} session active.`,
    });
    navigate(isStudent ? '/student/overview' : '/partner/overview');
  };

  const handleRegisterStudent = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!stuName.trim() || !stuEmail.includes('@') || stuPassword.length < 4 || !stuInstitution.trim() || !stuDegree.trim() || !stuDepartment.trim()) {
      setError('Complete all required student details (including a 4+ character demo password).');
      return;
    }
    const created = registerStudent({
      name: stuName.trim(),
      email: stuEmail.trim(),
      institution: stuInstitution.trim(),
      degree: stuDegree.trim(),
      department: stuDepartment.trim(),
      yearOfStudy: stuYear,
      skills: stuSkills.split(',').map((s) => s.trim()).filter(Boolean),
      careerInterests: stuInterests.split(',').map((s) => s.trim()).filter(Boolean),
    });
    addToast({
      type: 'success',
      title: 'Student account created (Demo)',
      description: `Welcome, ${created.name}!`,
    });
    navigate('/student/overview');
  };

  const handleRegisterPartner = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!parContact.trim() || !parOrgName.trim() || !parEmail.includes('@') || parPassword.length < 4 || !parIndustry.trim()) {
      setError('Complete all required partner details (including a 4+ character demo password).');
      return;
    }
    const created = registerPartner({
      contactName: parContact.trim(),
      organizationName: parOrgName.trim(),
      email: parEmail.trim(),
      orgType: parOrgType,
      industry: parIndustry.trim(),
      website: parWebsite.trim() || undefined,
      description: parDesc.trim() || `${parOrgType} collaborating with student talent.`,
    });
    addToast({
      type: 'success',
      title: 'Partner account created (Demo)',
      description: `${created.organizationName} · Status: Unverified`,
    });
    navigate('/partner/overview');
  };

  return (
    <PublicLayout>
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1200px] space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-[#15966B]">
                {isStudent ? <GraduationCap className="h-4 w-4" /> : <Briefcase className="h-4 w-4" />}
                <span>{isStudent ? 'Portal A · Student Portal' : 'Portal B · Business & Partner Portal'}</span>
              </div>
              <h1 className="text-3xl font-bold text-[#102A43] tracking-[-0.02em]">
                {isStudent ? 'Your Talent. Your Ideas. Your Future.' : 'Discover Talent. Build the Future.'}
              </h1>
              <p className="text-sm text-[#64748B] max-w-2xl">
                {isStudent
                  ? 'Showcase your skills, build a portfolio, form project teams, launch startup ideas, and apply to verified-format internships and jobs.'
                  : 'For companies, startups, entrepreneurs, recruiters, independent business owners, investors, and innovation organizations.'}
              </p>
            </div>
            <Link
              to={isStudent ? '/portal/partner/auth' : '/portal/student/auth'}
              className="text-xs font-semibold text-[#102A43] hover:text-[#15966B] whitespace-nowrap"
            >
              Switch to {isStudent ? 'Partner Portal →' : 'Student Portal →'}
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Auth Form Card */}
            <div className="lg:col-span-6 bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-1 p-1 bg-[#F6F8FA] border border-[#E2E8F0] rounded-lg w-fit">
                {(['login', 'register'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setMode(m);
                      setError('');
                    }}
                    className={`px-4 py-2 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                      mode === m ? 'bg-[#102A43] text-white' : 'text-[#64748B] hover:text-[#102A43]'
                    }`}
                  >
                    {m === 'login' ? 'Sign In' : 'Create Account'}
                  </button>
                ))}
              </div>

              {error && <ErrorBanner message={error} />}

              {mode === 'login' ? (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="rounded-lg bg-[#F6F8FA] border border-[#E2E8F0] p-4 space-y-3">
                    <p className="text-xs font-medium text-[#102A43]">
                      Instant prototype access — click below to enter directly.
                    </p>
                    <Button
                      variant={isStudent ? 'primary' : 'navy'}
                      fullWidth
                      type="button"
                      onClick={() => enterPortal(activeCred.accountId, activeCred.displayName)}
                    >
                      {activeCred.label}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>

                  <div className="relative py-1 text-center text-[11px] text-[#94A3B8]">
                    <span className="bg-white px-2 relative z-10">or sign in with credentials</span>
                    <div className="absolute inset-x-0 top-1/2 border-t border-[#E2E8F0]" />
                  </div>

                  <InputField
                    id="portal-login-email"
                    label={isStudent ? 'Student email' : 'Business / Partner email'}
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                  />
                  <InputField
                    id="portal-login-pass"
                    label="Password"
                    type="password"
                    required
                    helperText="Or use the instant demo button above."
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                  />
                  <Button variant="outline" fullWidth type="submit">
                    {activeCred.label}
                  </Button>
                </form>
              ) : isStudent ? (
                <form onSubmit={handleRegisterStudent} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <InputField id="sr-name" label="Full name" required value={stuName} onChange={(e) => setStuName(e.target.value)} />
                    <InputField id="sr-email" label="Email" type="email" required value={stuEmail} onChange={(e) => setStuEmail(e.target.value)} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <InputField id="sr-pass" label="Password (demo)" type="password" required value={stuPassword} onChange={(e) => setStuPassword(e.target.value)} />
                    <InputField id="sr-inst" label="College / Institution" required value={stuInstitution} onChange={(e) => setStuInstitution(e.target.value)} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <InputField id="sr-deg" label="Degree" required placeholder="B.Tech" value={stuDegree} onChange={(e) => setStuDegree(e.target.value)} />
                    <InputField id="sr-dept" label="Department" required placeholder="CS / AI" value={stuDepartment} onChange={(e) => setStuDepartment(e.target.value)} />
                    <SelectField
                      id="sr-year"
                      label="Year of study"
                      value={stuYear}
                      onChange={(e) => setStuYear(e.target.value)}
                      options={[
                        { value: '1st Year', label: '1st Year' },
                        { value: '2nd Year', label: '2nd Year' },
                        { value: '3rd Year', label: '3rd Year' },
                        { value: 'Final Year', label: 'Final Year' },
                        { value: 'Masters / PhD', label: 'Masters / PhD' },
                      ]}
                    />
                  </div>
                  <InputField id="sr-skills" label="Skills (comma-separated)" placeholder="React, Python, Figma" value={stuSkills} onChange={(e) => setStuSkills(e.target.value)} />
                  <InputField id="sr-int" label="Areas of interest (comma-separated)" placeholder="AI/ML Internships, HealthTech Startups" value={stuInterests} onChange={(e) => setStuInterests(e.target.value)} />
                  <Button variant="primary" fullWidth type="submit">
                    Register Student Account
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleRegisterPartner} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <InputField id="pr-contact" label="Contact person name" required value={parContact} onChange={(e) => setParContact(e.target.value)} />
                    <InputField id="pr-org" label="Business / Organization name" required value={parOrgName} onChange={(e) => setParOrgName(e.target.value)} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <InputField id="pr-email" label="Official email" type="email" required value={parEmail} onChange={(e) => setParEmail(e.target.value)} />
                    <InputField id="pr-pass" label="Password (demo)" type="password" required value={parPassword} onChange={(e) => setParPassword(e.target.value)} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <SelectField
                      id="pr-type"
                      label="Organization type"
                      value={parOrgType}
                      onChange={(e) => setParOrgType(e.target.value as PartnerOrgType)}
                      options={PARTNER_ORG_TYPES.map((t) => ({ value: t, label: t }))}
                    />
                    <InputField id="pr-ind" label="Industry" required placeholder="Software, HealthTech, Clean Energy" value={parIndustry} onChange={(e) => setParIndustry(e.target.value)} />
                  </div>
                  <InputField id="pr-web" label="Website (optional)" placeholder="https://organization.example" value={parWebsite} onChange={(e) => setParWebsite(e.target.value)} />
                  <TextareaField id="pr-desc" label="Organization description" rows={3} placeholder="What talent or student innovations are you looking to collaborate with?" value={parDesc} onChange={(e) => setParDesc(e.target.value)} />
                  <Button variant="navy" fullWidth type="submit">
                    Register Partner Account
                  </Button>
                </form>
              )}
            </div>

            {/* One-Click Demo Accounts */}
            <div className="lg:col-span-6 bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-4">
              <div className="flex items-start gap-2.5 rounded-lg bg-[#F6F8FA] border border-[#E2E8F0] px-4 py-3 text-xs text-[#64748B]">
                <Info className="h-4 w-4 text-[#102A43] shrink-0 mt-0.5" />
                <p>
                  <strong className="text-[#102A43]">One-Click Demo Accounts ({demoList.length}):</strong>{' '}
                  All profiles below are clearly labelled sample accounts stored locally for live prototype testing.
                </p>
              </div>
              <div className="divide-y divide-[#E2E8F0]">
                {demoList.map((acct) => (
                  <div key={acct.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#102A43]">
                        {acct.portal === 'STUDENT' ? acct.name : acct.organizationName}
                      </p>
                      <p className="text-xs text-[#15966B]">
                        {acct.portal === 'STUDENT'
                          ? `${acct.degree} ${acct.department} · ${acct.yearOfStudy}`
                          : `${acct.orgType} · ${acct.industry} · ${acct.verificationStatus}`}
                      </p>
                    </div>
                    <Button
                      variant={isStudent ? 'outline' : 'navy'}
                      size="sm"
                      onClick={() =>
                        enterPortal(acct.id, acct.portal === 'STUDENT' ? acct.name : acct.organizationName)
                      }
                    >
                      Enter
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
