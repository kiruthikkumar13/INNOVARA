import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Building2, GraduationCap, ShieldCheck } from 'lucide-react';
import { BrandMark } from '../layout/BrandMark';
import { Button } from '../ui/Button';
import { DEMO_CREDENTIALS, usePortal } from '../../context/PortalContext';
import { useToast } from '../../context/ToastContext';
import { PortalType } from '../../types/portal';

export function LoginGatePage() {
  const navigate = useNavigate();
  const { loginPortalAccount } = usePortal();
  const { addToast } = useToast();

  const quickLogin = (target: PortalType) => {
    const cred = DEMO_CREDENTIALS[target];
    loginPortalAccount(cred.accountId);
    addToast({
      type: 'success',
      title: cred.label,
      description: `Welcome to the ${target === 'STUDENT' ? 'Student' : 'Business & Partners'} Portal`,
    });
    navigate(target === 'STUDENT' ? '/student/overview' : '/partner/overview');
  };

  return (
    <div className="min-h-screen bg-[#F6F8FA] text-[#172B3A] flex flex-col">
      <header className="bg-white border-b border-[#E2E8F0] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <BrandMark />
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15966B]">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          Prototype Demo Access
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-[920px] space-y-6">
          <div className="text-center space-y-2 max-w-xl mx-auto">
            <p className="font-mono text-xs font-semibold text-[#15966B] uppercase tracking-wide">
              INNOVARA
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#102A43] tracking-[-0.02em]">
              Select a Portal to Enter
            </h1>
            <p className="text-sm text-[#64748B]">
              Click a demo button below to jump straight into your workspace.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Student Portal Card */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-7 flex flex-col justify-between gap-6 shadow-sm">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#15966B] text-white">
                    <GraduationCap className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-[#15966B] uppercase">Portal A</span>
                </div>
                <h2 className="text-xl font-bold text-[#102A43]">Student Portal</h2>
                <p className="text-sm text-[#64748B] leading-relaxed">
                  Build and showcase projects in any field—AI, software, hardware, design, research, or startups—find teammates, and discover internships &amp; jobs.
                </p>
              </div>
              <Button variant="primary" size="lg" fullWidth onClick={() => quickLogin('STUDENT')}>
                {DEMO_CREDENTIALS.STUDENT.label}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            {/* Business & Partners Portal Card */}
            <div className="bg-[#0B1F33] text-white rounded-xl p-7 flex flex-col justify-between gap-6 shadow-sm border border-[#102A43]">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/12 text-[#EAB308]">
                    <Building2 className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-[#EAB308] uppercase">Portal B</span>
                </div>
                <h2 className="text-xl font-bold">Business &amp; Partners Portal</h2>
                <p className="text-sm text-white/75 leading-relaxed">
                  Discover student talent, post internships &amp; jobs, publish project briefs, and review applications.
                </p>
              </div>
              <Button variant="primary" size="lg" fullWidth onClick={() => quickLogin('PARTNER')}>
                {DEMO_CREDENTIALS.PARTNER.label}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[#64748B] pt-2">
            <span>Every Idea Deserves a Fair Opportunity · Open to projects in any domain</span>
            <span>·</span>
            <Link to="/login" className="font-semibold text-[#102A43] hover:text-[#15966B]">
              More Demo Roles &amp; Admin Governance →
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
