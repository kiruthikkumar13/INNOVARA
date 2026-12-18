import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Button } from '../../components/ui/Button';
import { InnovationDetailModal } from '../../components/innovations/InnovationDetailModal';
import { useAuth } from '../../context/AuthContext';
import { usePlatformData } from '../../context/PlatformDataContext';
import { Innovation } from '../../types';

export function BuyerCompanyDashboard() {
  const { user } = useAuth();
  const { innovations, savedInnovationIds, requests, collaborations } = usePlatformData();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<Innovation | null>(null);

  if (!user) return null;

  const savedInnovations = innovations.filter((item) => savedInnovationIds.includes(item.id));
  const inquiries = requests.filter(
    (r) =>
      r.type === 'Purchase Inquiry' ||
      r.type === 'Licensing Inquiry' ||
      r.type === 'Collaboration',
  );

  return (
    <DashboardLayout
      title={`${user.organization}`}
      breadcrumb="Buyer & Company"
      headerAction={
        <Button variant="navy" size="sm" onClick={() => navigate('/explore')}>
          Source Innovations
        </Button>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Saved Innovations', value: savedInnovations.length, note: 'Shortlisted dossiers' },
            { label: 'Purchase Inquiries', value: inquiries.length, note: 'Active pilot discussions' },
            { label: 'Collaboration Openings', value: collaborations.length, note: 'Open technical teams' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white border border-[#E2E8F0] rounded-xl p-5">
              <p className="text-xs text-[#64748B]">{stat.label}</p>
              <p className="mt-1.5 text-2xl font-bold text-[#102A43] tabular-nums">{stat.value}</p>
              <p className="mt-1 text-[11px] text-[#64748B]">{stat.note}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-6">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
              <h2 className="text-base font-semibold text-[#102A43]">Saved Innovations</h2>
              <Link to="/dashboard/saved" className="text-xs font-semibold text-[#15966B] hover:underline">
                View all
              </Link>
            </div>
            <div className="divide-y divide-[#E2E8F0]">
              {savedInnovations.map((item) => (
                <div key={item.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#102A43]">{item.title}</p>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      {item.category} · {item.stage} · {item.institution}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setSelected(item)}>
                    Review & Inquire
                  </Button>
                </div>
              ))}
            </div>
          </section>

          <div className="lg:col-span-5 space-y-6">
            <section className="bg-white border border-[#E2E8F0] rounded-xl p-6">
              <h2 className="text-base font-semibold text-[#102A43] pb-3 border-b border-[#E2E8F0]">
                Purchase Inquiries (Sample)
              </h2>
              <div className="divide-y divide-[#E2E8F0]">
                {inquiries.map((inq) => (
                  <div key={inq.id} className="py-3.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm font-semibold text-[#102A43]">{inq.targetTitle}</p>
                      <span className="text-xs font-medium text-[#15966B]">{inq.status}</span>
                    </div>
                    <p className="mt-1 text-xs text-[#64748B] leading-relaxed">{inq.message}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-white border border-[#E2E8F0] rounded-xl p-6">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
                <h2 className="text-base font-semibold text-[#102A43]">Collaboration Opportunities</h2>
                <Link to="/collaboration" className="text-xs font-semibold text-[#15966B] hover:underline">
                  All roles
                </Link>
              </div>
              <div className="divide-y divide-[#E2E8F0]">
                {collaborations.slice(0, 3).map((col) => (
                  <div key={col.id} className="py-3">
                    <p className="text-sm font-medium text-[#102A43]">{col.roleNeeded}</p>
                    <p className="text-xs text-[#64748B]">{col.projectTitle} · {col.mode}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>

      <InnovationDetailModal innovation={selected} onClose={() => setSelected(null)} />
    </DashboardLayout>
  );
}
