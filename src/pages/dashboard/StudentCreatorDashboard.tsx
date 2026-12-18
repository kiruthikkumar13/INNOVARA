import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Plus } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Button } from '../../components/ui/Button';
import { SubmitInnovationModal } from '../../components/innovations/SubmitInnovationModal';
import { InnovationDetailModal } from '../../components/innovations/InnovationDetailModal';
import { useAuth } from '../../context/AuthContext';
import { usePlatformData } from '../../context/PlatformDataContext';
import { useToast } from '../../context/ToastContext';
import { Innovation } from '../../types';

export function StudentCreatorDashboard() {
  const { user } = useAuth();
  const {
    innovations,
    evaluations,
    requests,
    opportunities,
    trackedOpportunities,
    teamProjects,
    teamApplications,
    complaints,
    savedOpportunityIds,
    notifications,
    activities,
    updateRequestStatus,
    updateTeamApplicationStatus,
    markNotificationRead,
  } = usePlatformData();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [submitOpen, setSubmitOpen] = useState(false);
  const [selectedInnovation, setSelectedInnovation] = useState<Innovation | null>(null);

  if (!user) return null;

  const myInnovations = innovations.filter(
    (item) => item.authorId === user.id || item.authorName === user.name,
  );
  const savedOpps = opportunities.filter((opp) => savedOpportunityIds.includes(opp.id));
  const pendingRequests = requests.filter((r) => r.status === 'Pending' || r.status === 'Under Review');
  const pendingTeamApps = teamApplications.filter((a) => a.status === 'Pending');
  const myComplaints = complaints.filter((c) => c.submittedById === user.id || c.submittedByName === user.name);

  return (
    <DashboardLayout
      title={`Welcome, ${user.name.split(' ')[0]}`}
      breadcrumb="Creator Workspace"
      headerAction={
        <Button variant="primary" size="sm" onClick={() => setSubmitOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Launch Idea</span>
          <span className="sm:hidden">New</span>
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Top Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'My Innovations', value: myInnovations.length, note: 'Sample & saved drafts' },
            { label: 'Team Applications', value: teamApplications.length, note: `${pendingTeamApps.length} pending review` },
            { label: 'Open Requests', value: pendingRequests.length, note: 'Awaiting response' },
            { label: 'Tracked Opportunities', value: savedOpps.length, note: 'Deadlines & reminders' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white border border-[#E2E8F0] rounded-xl p-5">
              <p className="text-xs text-[#64748B]">{stat.label}</p>
              <p className="mt-1.5 text-2xl font-bold text-[#102A43] tabular-nums">{stat.value}</p>
              <p className="mt-1 text-[11px] text-[#64748B]">{stat.note}</p>
            </div>
          ))}
        </div>

        {/* Profile Completion */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-sm font-semibold text-[#102A43]">Profile Completion</p>
              <span className="font-mono text-xs font-medium text-[#15966B] tabular-nums">
                {user.profileCompletion}%
              </span>
            </div>
            <div className="mt-2 h-2 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#15966B] transition-all duration-300"
                style={{ width: `${user.profileCompletion}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-[#64748B]">
              Add your institutional bio, skills, and project interests to improve collaborator matches.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => navigate('/dashboard/profile')}>
            Edit Profile
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-6">
            {/* My Innovations */}
            <section className="bg-white border border-[#E2E8F0] rounded-xl p-6">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
                <h2 className="text-base font-semibold text-[#102A43]">My Innovations</h2>
                <Link
                  to="/dashboard/innovations"
                  className="text-xs font-semibold text-[#15966B] hover:underline whitespace-nowrap"
                >
                  View all
                </Link>
              </div>
              {myInnovations.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-sm text-[#64748B]">You have not submitted an innovation dossier yet.</p>
                  <div className="mt-4">
                    <Button variant="navy" size="sm" onClick={() => setSubmitOpen(true)}>
                      Submit First Innovation
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-[#E2E8F0]">
                  {myInnovations.map((item) => (
                    <div key={item.id} className="py-3.5 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <Link
                          to={`/innovation/${item.id}`}
                          className="text-sm font-semibold text-[#102A43] hover:text-[#15966B] block"
                        >
                          {item.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-[#64748B]">
                          {item.publicationStatus} · {item.visibility} · {item.stage} ·{' '}
                          <span className="font-mono tabular-nums">{item.timestampRef}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <Link
                          to={`/publish/${item.id}`}
                          className="text-xs font-medium text-[#64748B] hover:text-[#102A43]"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => setSelectedInnovation(item)}
                          className="text-xs font-medium text-[#15966B] hover:text-[#117d59] inline-flex items-center gap-1 cursor-pointer"
                        >
                          Quick view
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Collaboration Requests */}
            <section className="bg-white border border-[#E2E8F0] rounded-xl p-6">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
                <h2 className="text-base font-semibold text-[#102A43]">Collaboration & Inquiry Requests</h2>
                <Link to="/dashboard/requests" className="text-xs font-semibold text-[#15966B] hover:underline">
                  Manage all
                </Link>
              </div>
              <div className="divide-y divide-[#E2E8F0]">
                {requests.slice(0, 3).map((req) => (
                  <div key={req.id} className="py-4 space-y-2">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-sm font-semibold text-[#102A43]">{req.senderName}</p>
                      <span className="text-xs text-[#64748B] tabular-nums">
                        {req.type} · {req.status} · {req.createdAt}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-[#15966B]">{req.targetTitle}</p>
                    <p className="text-sm text-[#64748B] leading-relaxed">{req.message}</p>
                    {req.status !== 'Accepted' && req.status !== 'Declined' && (
                      <div className="flex items-center gap-2 pt-1">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => {
                            updateRequestStatus(req.id, 'Accepted');
                            addToast({ type: 'success', title: 'Request accepted', description: req.senderName });
                          }}
                        >
                          Accept
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            updateRequestStatus(req.id, 'Declined');
                            addToast({ type: 'info', title: 'Request declined', description: req.senderName });
                          }}
                        >
                          Decline
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* AI Evaluation Reports */}
            <section className="bg-white border border-[#E2E8F0] rounded-xl p-6">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
                <h2 className="text-base font-semibold text-[#102A43]">AI Evaluation Reports (Sample)</h2>
                <Link to="/ai-lab" className="text-xs font-semibold text-[#15966B] hover:underline">
                  New brief
                </Link>
              </div>
              <div className="divide-y divide-[#E2E8F0]">
                {evaluations.map((rep) => (
                  <div key={rep.id} className="py-3.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm font-semibold text-[#102A43]">{rep.innovationTitle}</p>
                      <span className="text-xs text-[#64748B] font-mono tabular-nums">{rep.createdAt}</span>
                    </div>
                    <p className="mt-1 text-xs text-[#64748B] leading-relaxed">{rep.executiveSummary}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-5 space-y-6">
            {/* Team Finder Applications */}
            <section className="bg-white border border-[#E2E8F0] rounded-xl p-6">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
                <h2 className="text-base font-semibold text-[#102A43]">Team Finder Applications</h2>
                <Link to="/team-finder" className="text-xs font-semibold text-[#15966B] hover:underline whitespace-nowrap">
                  Open Team Finder
                </Link>
              </div>
              {teamApplications.length === 0 ? (
                <p className="py-6 text-sm text-[#64748B]">No team applications yet.</p>
              ) : (
                <div className="divide-y divide-[#E2E8F0]">
                  {teamApplications.slice(0, 3).map((app) => {
                    const project = teamProjects.find((p) => p.id === app.projectId);
                    return (
                      <div key={app.id} className="py-3.5 space-y-2">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="text-sm font-semibold text-[#102A43]">{app.applicantName}</p>
                          <span className="text-xs text-[#64748B] tabular-nums">
                            {app.status} · {app.createdAt}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-[#15966B]">
                          {project?.title ?? app.projectTitle} · {app.skills.slice(0, 3).join(', ')}
                        </p>
                        {app.status === 'Pending' && (
                          <div className="flex items-center gap-2 pt-1">
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => {
                                updateTeamApplicationStatus(app.id, 'Accepted');
                                addToast({ type: 'success', title: 'Applicant accepted', description: app.applicantName });
                              }}
                            >
                              Accept
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                updateTeamApplicationStatus(app.id, 'Rejected');
                                addToast({ type: 'info', title: 'Applicant declined', description: app.applicantName });
                              }}
                            >
                              Decline
                            </Button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* My Complaints & Idea Protection */}
            <section className="bg-white border border-[#E2E8F0] rounded-xl p-6">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
                <h2 className="text-base font-semibold text-[#102A43]">Trust & Idea Protection</h2>
                <Link to="/idea-protection" className="text-xs font-semibold text-[#15966B] hover:underline whitespace-nowrap">
                  Idea Vault
                </Link>
              </div>
              {myComplaints.length === 0 ? (
                <div className="py-5 space-y-2">
                  <p className="text-xs text-[#64748B]">No grievances filed by this account.</p>
                  <Link to="/trust-safety" className="inline-block text-xs font-semibold text-[#15966B] hover:underline">
                    Open Trust & Safety Centre
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-[#E2E8F0]">
                  {myComplaints.slice(0, 3).map((c) => (
                    <div key={c.id} className="py-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-mono text-xs text-[#102A43] tabular-nums">{c.referenceCode}</span>
                        <span className="text-xs font-medium text-[#15966B]">{c.status}</span>
                      </div>
                      <p className="text-xs text-[#64748B] mt-0.5 truncate">{c.title}</p>
                    </div>
                  ))}
                  <div className="pt-3">
                    <Link to="/trust-safety" className="text-xs font-semibold text-[#15966B] hover:underline">
                      Track all complaints
                    </Link>
                  </div>
                </div>
              )}
            </section>

            {/* Saved Opportunities */}
            <section className="bg-white border border-[#E2E8F0] rounded-xl p-6">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
                <h2 className="text-base font-semibold text-[#102A43]">Saved Opportunities</h2>
                <Link to="/opportunities" className="text-xs font-semibold text-[#15966B] hover:underline">
                  Manage tracker
                </Link>
              </div>
              {savedOpps.length === 0 ? (
                <p className="py-6 text-sm text-[#64748B]">No saved opportunities yet.</p>
              ) : (
                <div className="divide-y divide-[#E2E8F0]">
                  {savedOpps.map((opp) => {
                    const tracked = trackedOpportunities.find((t) => t.opportunityId === opp.id);
                    return (
                      <div key={opp.id} className="py-3.5">
                        <p className="text-sm font-semibold text-[#102A43]">{opp.title}</p>
                        <p className="mt-0.5 text-xs text-[#64748B]">
                          {opp.type} · Due <span className="font-mono tabular-nums">{opp.deadline}</span>
                        </p>
                        <p className="mt-1 text-xs text-[#15966B]">
                          {tracked?.status ?? 'Saved'}
                          {tracked?.reminderEnabled ? ' · Reminder on' : ''}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Notifications */}
            <section className="bg-white border border-[#E2E8F0] rounded-xl p-6">
              <h2 className="text-base font-semibold text-[#102A43] pb-3 border-b border-[#E2E8F0]">
                Notifications
              </h2>
              <div className="divide-y divide-[#E2E8F0]">
                {notifications.slice(0, 4).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      markNotificationRead(n.id);
                      navigate(n.linkTo);
                    }}
                    className="w-full py-3 text-left hover:bg-[#F6F8FA] -mx-2 px-2 rounded-lg transition-colors cursor-pointer"
                  >
                    <p className={`text-sm ${n.read ? 'font-medium text-[#172B3A]' : 'font-semibold text-[#102A43]'}`}>
                      {n.title}
                    </p>
                    <p className="text-xs text-[#64748B] mt-0.5">{n.timestamp}</p>
                  </button>
                ))}
              </div>
            </section>

            {/* Recent Activity */}
            <section className="bg-white border border-[#E2E8F0] rounded-xl p-6">
              <h2 className="text-base font-semibold text-[#102A43] pb-3 border-b border-[#E2E8F0]">
                Recent Activity
              </h2>
              <div className="divide-y divide-[#E2E8F0]">
                {activities.slice(0, 4).map((act) => (
                  <div key={act.id} className="py-3">
                    <p className="text-sm font-medium text-[#102A43]">{act.title}</p>
                    <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">{act.detail}</p>
                    <p className="mt-1 font-mono text-[11px] text-[#94A3B8] tabular-nums">{act.timestamp}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>

      <SubmitInnovationModal open={submitOpen} onClose={() => setSubmitOpen(false)} />
      <InnovationDetailModal
        innovation={selectedInnovation}
        onClose={() => setSelectedInnovation(null)}
      />
    </DashboardLayout>
  );
}
