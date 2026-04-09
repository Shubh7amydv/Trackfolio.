import { DragDropContext, type DropResult } from '@hello-pangea/dnd';
import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../auth/hooks/useAuth';
import ApplicationModal from '../components/ApplicationModal';
import KanbanColumn from '../components/KanbanColumn';
import {
  createApplication,
  deleteApplication,
  fetchApplications,
  fetchStats,
  updateApplication,
  updateApplicationStatus,
} from '../services/board.api';
import type { ApplicationFormPayload, ApplicationStatus, JobApplication } from '../types';

const statusOrder: ApplicationStatus[] = ['Applied', 'Phone Screen', 'Interview', 'Offer', 'Rejected'];

function formatCount(value: number): string {
  return String(value).padStart(2, '0');
}

export default function DashboardPage(): JSX.Element {
  const queryClient = useQueryClient();
  const { user, logout } = useAuth();
  const [editorApplication, setEditorApplication] = useState<JobApplication | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const applicationsQuery = useQuery({
    queryKey: ['applications'],
    queryFn: fetchApplications,
  });

  const statsQuery = useQuery({
    queryKey: ['application-stats'],
    queryFn: fetchStats,
  });

  const createMutation = useMutation({
    mutationFn: createApplication,
    onSuccess: async () => {
      await Promise.all([queryClient.invalidateQueries({ queryKey: ['applications'] }), queryClient.invalidateQueries({ queryKey: ['application-stats'] })]);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<ApplicationFormPayload> }) => updateApplication(id, payload),
    onSuccess: async () => {
      await Promise.all([queryClient.invalidateQueries({ queryKey: ['applications'] }), queryClient.invalidateQueries({ queryKey: ['application-stats'] })]);
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ApplicationStatus }) => updateApplicationStatus(id, status),
    onSuccess: async () => {
      await Promise.all([queryClient.invalidateQueries({ queryKey: ['applications'] }), queryClient.invalidateQueries({ queryKey: ['application-stats'] })]);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteApplication,
    onSuccess: async () => {
      await Promise.all([queryClient.invalidateQueries({ queryKey: ['applications'] }), queryClient.invalidateQueries({ queryKey: ['application-stats'] })]);
    },
  });

  const groupedApplications = useMemo(() => {
    const applications = applicationsQuery.data || [];
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return statusOrder.reduce<Record<ApplicationStatus, JobApplication[]>>((accumulator, status) => {
      accumulator[status] = applications.filter((application) => {
        const matchesStatus = application.status === status;

        if (!normalizedSearch) {
          return matchesStatus;
        }

        const searchable = [application.company, application.role, application.location || '', application.seniority || '', ...(application.requiredSkills || [])]
          .join(' ')
          .toLowerCase();

        return matchesStatus && searchable.includes(normalizedSearch);
      });

      return accumulator;
    }, {} as Record<ApplicationStatus, JobApplication[]>);
  }, [applicationsQuery.data, searchTerm]);

  async function handleDragEnd(result: DropResult): Promise<void> {
    const destination = result.destination;

    if (!destination) {
      return;
    }

    const sourceStatus = result.source.droppableId as ApplicationStatus;
    const destinationStatus = destination.droppableId as ApplicationStatus;

    if (sourceStatus === destinationStatus) {
      return;
    }

    const applicationId = result.draggableId;
    await statusMutation.mutateAsync({ id: applicationId, status: destinationStatus });
  }

  async function handleSaveApplication(payload: ApplicationFormPayload, id?: string): Promise<void> {
    if (id) {
      await updateMutation.mutateAsync({ id, payload });
      return;
    }

    await createMutation.mutateAsync(payload);
  }

  async function handleDeleteApplication(id: string): Promise<void> {
    await deleteMutation.mutateAsync(id);
  }

  async function handleLogout(): Promise<void> {
    await logout();
  }

  const isLoading = applicationsQuery.isLoading || statsQuery.isLoading;
  const isError = applicationsQuery.isError || statsQuery.isError;

  return (
    <main className="mx-auto flex min-h-screen max-w-[1800px] flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="glass-panel-strong flex flex-col gap-4 px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <span className="brand-chip">{user?.email}</span>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-4xl">Job Application Tracker</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
            Keep your pipeline visible, drag cards between stages, and use AI to parse job descriptions into structured cards and tailored resume guidance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
            {applicationsQuery.data?.length || 0} tracked applications
          </div>
          <button type="button" className="app-button-secondary" onClick={() => { setEditorApplication(null); setIsEditorOpen(true); }}>
            Add Application
          </button>
          <button type="button" className="app-button-primary" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {statusOrder.map((status) => (
          <article key={status} className="glass-panel p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{status}</p>
            <div className="mt-3 flex items-end justify-between gap-3">
              <strong className="text-3xl font-black text-white">{formatCount(statsQuery.data?.[status] || 0)}</strong>
              <span className="text-sm text-slate-400">cards</span>
            </div>
          </article>
        ))}
      </section>

      <section className="glass-panel-strong p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">Applications</h2>
            <p className="mt-1 text-sm text-slate-400">Drag cards between stages or click a card to edit it.</p>
          </div>

          <div className="w-full max-w-xl">
            <input
              className="input-field"
              placeholder="Search by company, role, skill, or location"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
        </div>
      </section>

      {isError ? (
        <section className="glass-panel-strong px-6 py-10 text-center text-slate-200">
          <h2 className="text-2xl font-bold text-white">Unable to load your board</h2>
          <p className="mt-2 text-sm text-slate-300">Check your backend connection and refresh the page.</p>
        </section>
      ) : null}

      {isLoading ? (
        <section className="glass-panel-strong px-6 py-16 text-center text-slate-300">Loading your board...</section>
      ) : applicationsQuery.data && applicationsQuery.data.length > 0 ? (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="grid gap-5 xl:grid-cols-5">
            {statusOrder.map((status) => (
              <KanbanColumn
                key={status}
                status={status}
                applications={groupedApplications[status]}
                onApplicationClick={(application) => {
                  setEditorApplication(application);
                  setIsEditorOpen(true);
                }}
              />
            ))}
          </div>
        </DragDropContext>
      ) : (
        <section className="glass-panel-strong flex min-h-[45vh] flex-col items-center justify-center px-6 py-16 text-center">
          <div className="max-w-2xl">
            <span className="brand-chip">Empty board</span>
            <h2 className="mt-6 text-3xl font-bold text-white">Add your first job application</h2>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              Click Add Application, paste a JD, let AI fill the company and role, and start tracking the pipeline in Applied.
            </p>
            <button type="button" className="app-button-primary mt-6" onClick={() => setIsEditorOpen(true)}>
              Add Application
            </button>
          </div>
        </section>
      )}

      <ApplicationModal
        open={isEditorOpen}
        mode={editorApplication ? 'edit' : 'create'}
        application={editorApplication}
        onClose={() => setIsEditorOpen(false)}
        onSave={handleSaveApplication}
        onDelete={handleDeleteApplication}
      />
    </main>
  );
}
