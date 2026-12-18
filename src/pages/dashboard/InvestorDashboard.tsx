import React, { useMemo, useState } from 'react';
import { Bookmark } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Button } from '../../components/ui/Button';
import { SearchBar } from '../../components/ui/SearchBar';
import { InnovationDetailModal } from '../../components/innovations/InnovationDetailModal';
import { usePlatformData } from '../../context/PlatformDataContext';
import { useToast } from '../../context/ToastContext';
import { Innovation } from '../../types';

export function InvestorDashboard() {
  const { innovations, savedInnovationIds, toggleSaveInnovation, requests } = usePlatformData();
  const { addToast } = useToast();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Innovation | null>(null);

  const discovery = useMemo(() => {
    const q = query.trim().toLowerCase();
    return innovations.filter((item) => {
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.stage.toLowerCase().includes(q)
      );
    });
  }, [innovations, query]);

  const savedProjects = innovations.filter((i) => savedInnovationIds.includes(i.id));
  const interestRequests = requests.filter((r) => r.type === 'Investor Interest');

  return (
    <DashboardLayout title="Investor Discovery Workspace" breadcrumb="Investor">
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Active Innovation Dossiers', value: innovations.length, note: 'Transparent provenance' },
            { label: 'Saved Projects', value: savedProjects.length, note: 'Shortlist for diligence' },
            { label: 'Interest Requests', value: interestRequests.length, note: 'Logged sample outreach' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white border border-[#E2E8F0] rounded-xl p-5">
              <p className="text-xs text-[#64748B]">{stat.label}</p>
              <p className="mt-1.5 text-2xl font-bold text-[#102A43] tabular-nums">{stat.value}</p>
              <p className="mt-1 text-[11px] text-[#64748B]">{stat.note}</p>
            </div>
          ))}
        </div>

        <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-base font-semibold text-[#102A43]">Innovation Discovery (Sample Data)</h2>
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder="Filter by sector, stage, or title..."
              className="sm:w-80"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-xs font-medium text-[#64748B]">
                  <th className="py-2.5 pr-4">Innovation</th>
                  <th className="py-2.5 pr-4">Sector</th>
                  <th className="py-2.5 pr-4">Stage</th>
                  <th className="py-2.5 pr-4 text-right">Target</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {discovery.map((item) => {
                  const isSaved = savedInnovationIds.includes(item.id);
                  return (
                    <tr key={item.id} className="hover:bg-[#F6F8FA]/70">
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-[#102A43]">{item.title}</p>
                        <p className="text-xs text-[#64748B]">{item.authorName} · {item.location}</p>
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-[#172B3A]">{item.category}</td>
                      <td className="py-3.5 pr-4 text-xs text-[#172B3A] whitespace-nowrap">{item.stage}</td>
                      <td className="py-3.5 pr-4 text-right font-mono text-xs text-[#102A43] tabular-nums whitespace-nowrap">
                        {item.fundingTarget}
                      </td>
                      <td className="py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const saved = toggleSaveInnovation(item.id);
                              addToast({
                                type: 'success',
                                title: saved ? 'Added to shortlist' : 'Removed from shortlist',
                                description: item.title,
                              });
                            }}
                            aria-label="Toggle save"
                            className={`p-1.5 rounded border border-[#E2E8F0] cursor-pointer ${
                              isSaved ? 'text-[#15966B]' : 'text-[#64748B] hover:text-[#102A43]'
                            }`}
                          >
                            <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-[#15966B]' : ''}`} />
                          </button>
                          <Button variant="outline" size="sm" onClick={() => setSelected(item)}>
                            Dossier
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white border border-[#E2E8F0] rounded-xl p-6">
            <h2 className="text-base font-semibold text-[#102A43] pb-3 border-b border-[#E2E8F0]">
              Saved Projects
            </h2>
            <div className="divide-y divide-[#E2E8F0]">
              {savedProjects.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#102A43]">{item.title}</p>
                    <p className="text-xs text-[#64748B]">{item.stage} · {item.fundingTarget}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected(item)}
                    className="text-xs font-semibold text-[#15966B] hover:underline cursor-pointer"
                  >
                    Open
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white border border-[#E2E8F0] rounded-xl p-6">
            <h2 className="text-base font-semibold text-[#102A43] pb-3 border-b border-[#E2E8F0]">
              Interest Requests
            </h2>
            <div className="divide-y divide-[#E2E8F0]">
              {interestRequests.map((req) => (
                <div key={req.id} className="py-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-[#102A43]">{req.targetTitle}</p>
                    <span className="text-xs font-medium text-[#15966B]">{req.status}</span>
                  </div>
                  <p className="text-xs text-[#64748B] mt-1 leading-relaxed">{req.message}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      <InnovationDetailModal innovation={selected} onClose={() => setSelected(null)} />
    </DashboardLayout>
  );
}
