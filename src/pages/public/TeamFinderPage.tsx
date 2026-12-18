import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Users } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { TeamFinderSection } from '../../components/student/TeamFinderSection';

export function TeamFinderPage() {
  return (
    <PublicLayout>
      <section className="bg-white border-b border-[#E2E8F0] py-10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-3">
          <Link
            to="/student-hub"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#102A43]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Student Hub
          </Link>
          <div className="flex items-center gap-2 text-xs font-medium text-[#15966B]">
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>Team Finder</span>
          </div>
          <h1 className="text-3xl font-bold text-[#102A43] tracking-[-0.02em]">
            Build Your Project Team
          </h1>
          <p className="max-w-2xl text-[15px] text-[#64748B] leading-relaxed">
            Post student projects needing collaborators, filter by skill or technology, apply to
            join teams, and review incoming applications.
          </p>
        </div>
      </section>
      <section className="py-10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <TeamFinderSection />
        </div>
      </section>
    </PublicLayout>
  );
}
