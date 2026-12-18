import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, Info } from 'lucide-react';
import { usePlatformData } from '../../context/PlatformDataContext';
import { COMPLAINT_STATUSES, VERIFICATION_STATUSES } from '../../types';

const STATUS_COLORS: Record<string, string> = {
  Submitted: '#64748B',
  'Under Review': '#102A43',
  'Additional Information Required': '#EAB308',
  Resolved: '#15966B',
  Closed: '#20B486',
};

const VER_COLORS: Record<string, string> = {
  Unverified: '#94A3B8',
  'Verification Requested': '#64748B',
  'Under Review': '#102A43',
  Verified: '#15966B',
  Rejected: '#DC2626',
};

export function TransparencyDashboardSection() {
  const { complaints, verificationRequests, auditLogs } = usePlatformData();

  const statusData = useMemo(
    () =>
      COMPLAINT_STATUSES.map((status) => ({
        name: status === 'Additional Information Required' ? 'Info Required' : status,
        fullName: status,
        count: complaints.filter((c) => c.status === status).length,
      })),
    [complaints],
  );

  const categoryData = useMemo(() => {
    const counts = new Map<string, number>();
    complaints.forEach((c) => {
      counts.set(c.category, (counts.get(c.category) ?? 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [complaints]);

  const verificationData = useMemo(
    () =>
      VERIFICATION_STATUSES.map((status) => ({
        name: status === 'Verification Requested' ? 'Requested' : status,
        fullName: status,
        count: verificationRequests.filter((v) => v.status === status).length,
      })),
    [verificationRequests],
  );

  const resolvedCount = complaints.filter((c) => c.status === 'Resolved' || c.status === 'Closed').length;
  const openCount = complaints.length - resolvedCount;

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-2.5 rounded-lg bg-[#F6F8FA] border border-[#E2E8F0] px-4 py-3 text-xs text-[#64748B]">
        <Info className="h-4 w-4 text-[#102A43] shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          All metrics and charts below display <strong>seeded demonstration data</strong> combined
          with actions performed in your browser session. They do not represent real-world impact
          statistics or audited public records.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Grievances (Demo)', value: complaints.length, note: 'Includes seeded & new' },
          { label: 'Active Queue', value: openCount, note: 'Submitted / under review' },
          { label: 'Resolved or Closed', value: resolvedCount, note: 'Recorded outcomes' },
          { label: 'Audit Log Entries', value: auditLogs.length, note: 'Moderation events' },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white border border-[#E2E8F0] rounded-xl p-5">
            <p className="text-xs text-[#64748B]">{kpi.label}</p>
            <p className="mt-1.5 text-2xl font-bold text-[#102A43] tabular-nums">{kpi.value}</p>
            <p className="mt-1 text-[11px] text-[#64748B]">{kpi.note}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-[#102A43]">Complaint Status Distribution (Demo)</h3>
            <p className="text-xs text-[#64748B]">Current breakdown across all five grievance states.</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData} margin={{ top: 8, right: 12, left: -18, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 11 }} />
                <Tooltip
                  cursor={{ fill: '#F6F8FA' }}
                  contentStyle={{ borderRadius: 8, borderColor: '#E2E8F0', fontSize: 12 }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {statusData.map((entry) => (
                    <Cell key={entry.fullName} fill={STATUS_COLORS[entry.fullName] ?? '#102A43'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-[#102A43]">Reports by Category (Demo)</h3>
            <p className="text-xs text-[#64748B]">Volume across attribution, safety, and fraud categories.</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryData}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fill: '#64748B', fontSize: 11 }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={132}
                  tick={{ fill: '#172B3A', fontSize: 11 }}
                />
                <Tooltip
                  cursor={{ fill: '#F6F8FA' }}
                  contentStyle={{ borderRadius: 8, borderColor: '#E2E8F0', fontSize: 12 }}
                />
                <Bar dataKey="count" fill="#15966B" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Verification & Workflow */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-[#102A43]">Verification Queue Status (Demo)</h3>
            <p className="text-xs text-[#64748B]">Simulated verification requests by current state.</p>
          </div>
          <div className="space-y-3">
            {verificationData.map((row) => (
              <div key={row.fullName} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#172B3A] font-medium">{row.fullName}</span>
                  <span className="font-mono text-[#102A43] tabular-nums">{row.count}</span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#F6F8FA] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${verificationRequests.length ? Math.round((row.count / verificationRequests.length) * 100) : 0}%`,
                      backgroundColor: VER_COLORS[row.fullName] ?? '#64748B',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-[#102A43]">Recent Moderation Activity (Audit Sample)</h3>
            <p className="text-xs text-[#64748B]">Every status transition and verification action is logged.</p>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {auditLogs.slice(0, 5).map((entry) => (
              <div key={entry.id} className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 text-xs">
                <div className="min-w-0">
                  <p className="font-semibold text-[#102A43]">{entry.action}</p>
                  <p className="text-[#64748B] mt-0.5 truncate">{entry.detail}</p>
                </div>
                <span className="font-mono text-[#64748B] whitespace-nowrap shrink-0 tabular-nums">
                  {entry.targetRef} · {entry.timestamp}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Resolution workflow diagram */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-[#102A43]">Resolution Workflow</h3>
          <p className="text-xs text-[#64748B]">How each grievance moves from submission to recorded outcome.</p>
        </div>
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {[
            { step: '01', label: 'Submitted', desc: 'Unique GRV ref issued.' },
            { step: '02', label: 'Under Review', desc: 'Moderator reviews evidence.' },
            { step: '03', label: 'Info Required', desc: 'Optional reporter follow-up.' },
            { step: '04', label: 'Resolved', desc: 'Outcome note recorded.' },
            { step: '05', label: 'Closed', desc: 'Archived in audit log.' },
          ].map((node, idx, arr) => (
            <React.Fragment key={node.step}>
              <div className="flex-1 rounded-lg bg-[#F6F8FA] border border-[#E2E8F0] p-3.5">
                <p className="font-mono text-[11px] text-[#15966B] tabular-nums">{node.step}</p>
                <p className="text-sm font-semibold text-[#102A43] mt-0.5">{node.label}</p>
                <p className="text-[11px] text-[#64748B] mt-0.5">{node.desc}</p>
              </div>
              {idx < arr.length - 1 && (
                <ArrowRight className="hidden md:block h-4 w-4 text-[#94A3B8] shrink-0" aria-hidden="true" />
              )}
            </React.Fragment>
          ))}
        </div>
      </section>
    </div>
  );
}
