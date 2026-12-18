import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Bookmark, FileText, MessageSquare, Plus } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { InputField, TextareaField } from '../../components/ui/FormControls';
import { InnovationCard } from '../../components/innovations/InnovationCard';
import { InnovationDetailModal } from '../../components/innovations/InnovationDetailModal';
import { SubmitInnovationModal } from '../../components/innovations/SubmitInnovationModal';
import { useAuth } from '../../context/AuthContext';
import { usePlatformData } from '../../context/PlatformDataContext';
import { useToast } from '../../context/ToastContext';
import { Innovation } from '../../types';
import { getRoleDefinition } from '../../data/mockData';

export function DashboardInnovationsPage() {
  const { user } = useAuth();
  const { innovations, savedInnovationIds, toggleSaveInnovation } = usePlatformData();
  const { addToast } = useToast();
  const [submitOpen, setSubmitOpen] = useState(false);

  if (!user) return <Navigate to="/login" replace />;
  const isCreator = getRoleDefinition(user.role).dashboardGroup === 'creator';
  const items = isCreator
    ? innovations.filter((i) => i.authorId === user.id || i.authorName === user.name)
    : innovations;

  return (
    <DashboardLayout
      title={isCreator ? 'My Innovations & Drafts' : 'Innovation Catalog'}
      breadcrumb="Workspace"
      headerAction={
        <Button variant="primary" size="sm" onClick={() => setSubmitOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Innovation
        </Button>
      }
    >
      {items.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No innovation dossiers yet"
          description="Submit your first concept or prototype to receive a timestamped attribution reference."
          actionLabel="Publish Innovation"
          onAction={() => setSubmitOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <InnovationCard
              key={item.id}
              innovation={item}
              saved={savedInnovationIds.includes(item.id)}
              showStatusMeta={isCreator}
              onToggleSave={(id) => {
                const saved = toggleSaveInnovation(id);
                addToast({ type: 'success', title: saved ? 'Saved' : 'Removed', description: item.title });
              }}
            />
          ))}
        </div>
      )}
      <SubmitInnovationModal open={submitOpen} onClose={() => setSubmitOpen(false)} />
    </DashboardLayout>
  );
}

export function DashboardSavedPage() {
  const { user } = useAuth();
  const {
    innovations,
    opportunities,
    trackedOpportunities,
    savedInnovationIds,
    savedOpportunityIds,
    toggleSaveInnovation,
    toggleSaveOpportunity,
  } = usePlatformData();
  const { addToast } = useToast();
  const [selected, setSelected] = useState<Innovation | null>(null);

  if (!user) return <Navigate to="/login" replace />;

  const savedInn = innovations.filter((i) => savedInnovationIds.includes(i.id));
  const savedOpp = opportunities.filter((o) => savedOpportunityIds.includes(o.id));

  return (
    <DashboardLayout title="Saved Items" breadcrumb="Workspace">
      <div className="space-y-8">
        <section className="space-y-4">
          <h2 className="text-base font-semibold text-[#102A43]">Saved Innovations ({savedInn.length})</h2>
          {savedInn.length === 0 ? (
            <EmptyState
              icon={Bookmark}
              title="No saved innovations"
              description="Bookmark dossiers in Explore Innovations to track them here."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedInn.map((item) => (
                <InnovationCard
                  key={item.id}
                  innovation={item}
                  saved
                  onToggleSave={(id) => {
                    toggleSaveInnovation(id);
                    addToast({ type: 'info', title: 'Removed from saved', description: item.title });
                  }}
                  onViewDetails={setSelected}
                />
              ))}
            </div>
          )}
        </section>

        <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-[#102A43]">Saved Opportunities ({savedOpp.length})</h2>
            <Link to="/opportunities" className="text-xs font-semibold text-[#15966B] hover:underline whitespace-nowrap">
              Open tracker
            </Link>
          </div>
          {savedOpp.length === 0 ? (
            <p className="text-sm text-[#64748B]">No saved opportunities yet.</p>
          ) : (
            <div className="divide-y divide-[#E2E8F0]">
              {savedOpp.map((opp) => {
                const tracked = trackedOpportunities.find((t) => t.opportunityId === opp.id);
                return (
                  <div key={opp.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#102A43]">{opp.title}</p>
                      <p className="text-xs text-[#64748B]">
                        {opp.organization} · {opp.type} · Due <span className="font-mono tabular-nums">{opp.deadline}</span>
                      </p>
                      <p className="mt-0.5 text-xs text-[#15966B]">
                        {tracked?.status ?? 'Saved'}
                        {tracked?.reminderEnabled ? ' · Reminder enabled' : ''}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        toggleSaveOpportunity(opp.id);
                        addToast({ type: 'info', title: 'Removed opportunity', description: opp.title });
                      }}
                    >
                      Remove
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
      <InnovationDetailModal innovation={selected} onClose={() => setSelected(null)} />
    </DashboardLayout>
  );
}

export function DashboardRequestsPage() {
  const { user } = useAuth();
  const { requests, updateRequestStatus } = usePlatformData();
  const { addToast } = useToast();

  if (!user) return <Navigate to="/login" replace />;

  return (
    <DashboardLayout title="Requests & Inquiries" breadcrumb="Workspace">
      {requests.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No requests recorded yet"
          description="Incoming collaboration requests, purchase inquiries, and investor messages appear here."
        />
      ) : (
        <div className="bg-white border border-[#E2E8F0] rounded-xl divide-y divide-[#E2E8F0]">
          {requests.map((req) => (
            <div key={req.id} className="p-6 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
              <div className="space-y-1.5 max-w-3xl">
                <p className="text-xs text-[#64748B]">
                  {req.type} · <span className="font-mono tabular-nums">{req.createdAt}</span> · From{' '}
                  <span className="font-medium text-[#102A43]">{req.senderName}</span>
                </p>
                <h2 className="text-base font-semibold text-[#102A43]">{req.targetTitle}</h2>
                <p className="text-sm text-[#64748B] leading-relaxed">{req.message}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <span className="text-xs font-semibold text-[#15966B] mr-1">{req.status}</span>
                {req.status !== 'Accepted' && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      updateRequestStatus(req.id, 'Accepted');
                      addToast({ type: 'success', title: 'Marked accepted', description: req.senderName });
                    }}
                  >
                    Accept
                  </Button>
                )}
                {req.status !== 'Declined' && req.status !== 'Accepted' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      updateRequestStatus(req.id, 'Declined');
                      addToast({ type: 'info', title: 'Marked declined', description: req.senderName });
                    }}
                  >
                    Decline
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

export function DashboardProfilePage() {
  const { user, updateProfile } = useAuth();
  const { addToast } = useToast();

  const [name, setName] = useState(user?.name ?? '');
  const [organization, setOrganization] = useState(user?.organization ?? '');
  const [location, setLocation] = useState(user?.location ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [skills, setSkills] = useState(user?.skills.join(', ') ?? '');

  if (!user) return <Navigate to="/login" replace />;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || user.name,
      organization: organization.trim(),
      location: location.trim(),
      bio: bio.trim(),
      skills: skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    addToast({
      type: 'success',
      title: 'Profile updated',
      description: 'Saved locally in your demo session.',
    });
  };

  return (
    <DashboardLayout title="Profile & Settings" breadcrumb="Account">
      <form
        onSubmit={handleSave}
        className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-5 max-w-2xl"
      >
        <div className="pb-4 border-b border-[#E2E8F0]">
          <p className="text-xs font-medium text-[#15966B]">
            {getRoleDefinition(user.role).label} · Demo Account · Profile {user.profileCompletion}% complete
          </p>
          <p className="text-xs text-[#64748B] mt-1 font-mono">{user.email}</p>
        </div>

        <InputField id="prof-name" label="Full name" required value={name} onChange={(e) => setName(e.target.value)} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField id="prof-org" label="Organization / University" value={organization} onChange={(e) => setOrganization(e.target.value)} />
          <InputField id="prof-loc" label="Location" value={location} onChange={(e) => setLocation(e.target.value)} />
        </div>
        <TextareaField id="prof-bio" label="Bio" rows={4} value={bio} onChange={(e) => setBio(e.target.value)} />
        <InputField id="prof-skills" label="Skills (comma-separated)" value={skills} onChange={(e) => setSkills(e.target.value)} />

        <div className="pt-3 border-t border-[#E2E8F0] flex justify-end">
          <Button variant="primary" type="submit">
            Save Changes
          </Button>
        </div>
      </form>
    </DashboardLayout>
  );
}
