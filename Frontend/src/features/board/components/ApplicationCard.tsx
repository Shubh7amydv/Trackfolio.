import { Draggable } from '@hello-pangea/dnd';
import type { JobApplication } from '../types';

const statusColors: Record<JobApplication['status'], string> = {
  Applied: 'bg-slate-500/20 text-slate-200',
  'Phone Screen': 'bg-sky-500/20 text-sky-200',
  Interview: 'bg-violet-500/20 text-violet-200',
  Offer: 'bg-emerald-500/20 text-emerald-200',
  Rejected: 'bg-rose-500/20 text-rose-200',
};

function formatDate(dateValue: string): string {
  return new Date(dateValue).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function ApplicationCard({
  application,
  index,
  onClick,
}: {
  application: JobApplication;
  index: number;
  onClick: (application: JobApplication) => void;
}): JSX.Element {
  return (
    <Draggable draggableId={application.id} index={index}>
      {(provided, snapshot) => (
        <article
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => onClick(application)}
          className={`cursor-pointer rounded-3xl border border-white/10 bg-slate-950/75 p-4 shadow-xl shadow-black/20 transition duration-200 hover:-translate-y-0.5 hover:border-white/20 ${
            snapshot.isDragging ? 'ring-2 ring-red-400/40' : ''
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500">{formatDate(application.dateApplied)}</p>
              <h3 className="mt-2 text-lg font-semibold text-white">{application.company}</h3>
              <p className="mt-1 text-sm text-slate-300">{application.role}</p>
            </div>
            <span className={`status-pill ${statusColors[application.status]}`}>{application.status}</span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-300">
            {application.location ? <span className="rounded-full border border-white/10 px-3 py-1">{application.location}</span> : null}
            {application.seniority ? <span className="rounded-full border border-white/10 px-3 py-1">{application.seniority}</span> : null}
            {application.requiredSkills.slice(0, 2).map((skill) => (
              <span key={skill} className="rounded-full border border-white/10 px-3 py-1">
                {skill}
              </span>
            ))}
          </div>
        </article>
      )}
    </Draggable>
  );
}
