import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { usePlatformData } from '../../context/PlatformDataContext';
import { useToast } from '../../context/ToastContext';
import { getRoleDefinition } from '../../data/mockData';

export function AdminDashboard() {
  const { user, allUsers } = useAuth();
  const {
    innovations,
    complaints,
    verificationRequests,
    auditLogs,
    updateComplaintAdmin,
  } = usePlatformData();
  const { addToast } = useToast();

  const openComplaints = complaints.filter((c) => c.status !== 'Resolved' && c.status !== 'Closed');
  const pendingVerifications = verificationRequests.filter(
    (v) => v.status === 'Verification Requested' || v.status === 'Under Review',
  );

  return (
    <DashboardLayout
      title="Governance & Platform Administration"
      breadcrumb="Administrator"
      headerAction={
        <Link to="/admin/moderation">
          <Button variant="primary" size="sm">
            Moderation Console
          </Button>
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Active Complaints', value: openComplaints.length, note: `${complaints.length} total demo cases` },
            { label: 'Pending Verifications', value: pendingVerifications.length, note: 'Simulated demo queue' },
            { label: 'Audit Log Entries', value: auditLogs.length, note: 'Admin actions tracked' },
            { label: 'Innovation Dossiers', value: innovations.length, note: `${allUsers.length} demo accounts` },
          ].map((stat) => (
            <div key={stat.label} className="bg-white border border-[#E2E8F0] rounded-xl p-5">
              <p className="text-xs text-[#64748B]">{stat.label}</p>
              <p className="mt-1.5 text-2xl font-bold text-[#102A43] tabular-nums">{stat.value}</p>
              <p className="mt-1 text-[11px] text-[#64748B]">{stat.note}</p>
            </div>
          ))}
        </div>

        {/* Grievance Queue Preview */}
        <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
            <div>
              <h2 className="text-base font-semibold text-[#102A43]">Recent Complaints Awaiting Action</h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Every update records an entry inside the immutable administrator audit log.
              </p>
            </div>
            <Link
              to="/admin/moderation"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#15966B] hover:underline whitespace-nowrap"
            >
              Full queue
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {complaints.slice(0, 4).map((c) => (
              <div key={c.id} className="py-4 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="space-y-1 max-w-3xl">
                  <p className="text-xs text-[#64748B]">
                    <span className="font-mono tabular-nums text-[#102A43]">{c.referenceCode}</span> ·{' '}
                    {c.category} · Filed by {c.submittedByName} · {c.createdAt}
                  </p>
                  <h3 className="text-sm font-semibold text-[#102A43]">{c.title}</h3>
                  <p className="text-xs text-[#64748B] leading-relaxed">{c.description}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span className="text-xs font-semibold text-[#15966B] mr-1">{c.status}</span>
                  {c.status === 'Submitted' && user && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        updateComplaintAdmin({
                          id: c.id,
                          status: 'Under Review',
                          actorName: user.name,
                          actorRole: user.role,
                        });
                        addToast({ type: 'info', title: `${c.referenceCode} Under Review` });
                      }}
                    >
                      Start Review
                    </Button>
                  )}
                  {c.status !== 'Resolved' && c.status !== 'Closed' && user && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        updateComplaintAdmin({
                          id: c.id,
                          status: 'Resolved',
                          resolutionNote: 'Resolved from admin quick queue (demo action).',
                          actorName: user.name,
                          actorRole: user.role,
                        });
                        addToast({ type: 'success', title: `${c.referenceCode} resolved` });
                      }}
                    >
                      Resolve
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Verification Overview */}
          <section className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-3">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
              <h2 className="text-base font-semibold text-[#102A43]">Verification Queue (Simulated Demo)</h2>
              <Link to="/admin/moderation" className="text-xs font-semibold text-[#15966B] hover:underline">
                Manage
              </Link>
            </div>
            <div className="divide-y divide-[#E2E8F0]">
              {verificationRequests.slice(0, 4).map((v) => (
                <div key={v.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-[#102A43] flex items-center gap-1.5">
                      <span className="truncate">{v.subjectName}</span>
                      {v.status === 'Verified' && <BadgeCheck className="h-4 w-4 text-[#15966B] shrink-0" />}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      <span className="font-mono tabular-nums">{v.referenceCode}</span> · {v.subjectType}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#15966B] shrink-0">{v.status}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Audit Log Preview */}
          <section className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-6">
            <h2 className="text-base font-semibold text-[#102A43] pb-3 border-b border-[#E2E8F0]">
              Recent Audit Log
            </h2>
            <div className="divide-y divide-[#E2E8F0]">
              {auditLogs.slice(0, 5).map((entry) => (
                <div key={entry.id} className="py-3">
                  <p className="text-sm font-medium text-[#102A43]">{entry.action}</p>
                  <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">{entry.detail}</p>
                  <p className="font-mono text-[11px] text-[#94A3B8] mt-1 tabular-nums">
                    {entry.targetRef} · {entry.timestamp}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* User Overview */}
        <section className="bg-white border border-[#E2E8F0] rounded-xl p-6">
          <h2 className="text-base font-semibold text-[#102A43] pb-3 border-b border-[#E2E8F0]">
            Demo User Directory
          </h2>
          <div className="overflow-x-auto mt-2">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-xs font-medium text-[#64748B]">
                  <th className="py-2.5 pr-4">Name</th>
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5 pr-4">Location</th>
                  <th className="py-2.5 text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {allUsers.map((acct) => (
                  <tr key={acct.id}>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-[#102A43]">{acct.name}</p>
                      <p className="text-xs text-[#64748B] truncate max-w-[200px]">{acct.email}</p>
                    </td>
                    <td className="py-3 pr-4 text-xs text-[#172B3A] whitespace-nowrap">
                      {getRoleDefinition(acct.role).shortLabel}
                    </td>
                    <td className="py-3 pr-4 text-xs text-[#64748B] whitespace-nowrap">{acct.location}</td>
                    <td className="py-3 text-right font-mono text-xs text-[#15966B] tabular-nums">
                      {acct.profileCompletion}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
