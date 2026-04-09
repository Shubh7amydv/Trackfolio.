import { Droppable } from '@hello-pangea/dnd';
import ApplicationCard from './ApplicationCard';
import type { ApplicationStatus, JobApplication } from '../types';

const columnStyles: Record<ApplicationStatus, string> = {
  Applied: 'from-slate-500/10 to-slate-500/5',
  'Phone Screen': 'from-sky-500/10 to-sky-500/5',
  Interview: 'from-violet-500/10 to-violet-500/5',
  Offer: 'from-emerald-500/10 to-emerald-500/5',
  Rejected: 'from-rose-500/10 to-rose-500/5',
};

export default function KanbanColumn({
  status,
  applications,
  onApplicationClick,
}: {
  status: ApplicationStatus;
  applications: JobApplication[];
  onApplicationClick: (application: JobApplication) => void;
}): JSX.Element {
  return (
    <Droppable droppableId={status}>
      {(provided, snapshot) => (
        <section
          ref={provided.innerRef}
          {...provided.droppableProps}
          className={`glass-panel-strong flex min-h-[420px] w-full flex-col rounded-[28px] p-4 transition ${
            snapshot.isDraggingOver ? 'ring-2 ring-red-400/25' : ''
          }`}
        >
          <div className={`rounded-3xl border border-white/10 bg-gradient-to-br ${columnStyles[status]} p-4`}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-white">{status}</h2>
                <p className="mt-1 text-sm text-slate-300">{applications.length} application{applications.length === 1 ? '' : 's'}</p>
              </div>
              <div className="h-3 w-3 rounded-full bg-white/80" />
            </div>
          </div>

          <div className="mt-4 flex flex-1 flex-col gap-3">
            {applications.length > 0 ? (
              applications.map((application, index) => (
                <ApplicationCard key={application.id} application={application} index={index} onClick={onApplicationClick} />
              ))
            ) : (
              <div className="flex flex-1 items-center justify-center rounded-3xl border border-dashed border-white/10 bg-white/3 px-5 py-8 text-center text-sm text-slate-400">
                Drop a card here or add a new application.
              </div>
            )}
          </div>

          {provided.placeholder}
        </section>
      )}
    </Droppable>
  );
}
