import { useEffect, useMemo, useState, type FormEvent } from 'react';
import type { ApplicationFormPayload, ApplicationStatus, JobApplication, ParsedJobDetails } from '../types';
import { getResumeSuggestions, parseJobDescription } from '../services/board.api';

interface FormState {
  company: string;
  role: string;
  jdLink: string;
  jdText: string;
  notes: string;
  dateApplied: string;
  status: ApplicationStatus;
  salaryMin: string;
  salaryMax: string;
  salaryCurrency: string;
  location: string;
  seniority: string;
  requiredSkills: string;
  niceToHaveSkills: string;
}

const statusOptions: ApplicationStatus[] = ['Applied', 'Phone Screen', 'Interview', 'Offer', 'Rejected'];

function emptyForm(): FormState {
  return {
    company: '',
    role: '',
    jdLink: '',
    jdText: '',
    notes: '',
    dateApplied: new Date().toISOString().slice(0, 10),
    status: 'Applied',
    salaryMin: '',
    salaryMax: '',
    salaryCurrency: 'USD',
    location: '',
    seniority: '',
    requiredSkills: '',
    niceToHaveSkills: '',
  };
}

function splitSkills(value: string): string[] {
  return value
    .split(',')
    .map((skill) => skill.trim())
    .filter(Boolean);
}

function toCommaSeparated(skills: string[]): string {
  return skills.join(', ');
}

function toPayload(formState: FormState, resumeSuggestions: string[]): ApplicationFormPayload {
  const salaryMin = formState.salaryMin.trim() ? Number(formState.salaryMin) : undefined;
  const salaryMax = formState.salaryMax.trim() ? Number(formState.salaryMax) : undefined;
  const salaryRange =
    salaryMin || salaryMax
      ? {
          min: salaryMin,
          max: salaryMax,
          currency: formState.salaryCurrency.trim() || 'USD',
        }
      : null;

  return {
    company: formState.company.trim(),
    role: formState.role.trim(),
    jdLink: formState.jdLink.trim() || undefined,
    jdText: formState.jdText.trim() || undefined,
    notes: formState.notes.trim() || undefined,
    dateApplied: `${formState.dateApplied}T00:00:00.000Z`,
    status: formState.status,
    salaryRange,
    location: formState.location.trim() || undefined,
    seniority: formState.seniority.trim() || undefined,
    requiredSkills: splitSkills(formState.requiredSkills),
    niceToHaveSkills: splitSkills(formState.niceToHaveSkills),
    resumeSuggestions,
  };
}

export default function ApplicationModal({
  open,
  mode,
  application,
  onClose,
  onSave,
  onDelete,
}: {
  open: boolean;
  mode: 'create' | 'edit';
  application: JobApplication | null;
  onClose: () => void;
  onSave: (payload: ApplicationFormPayload, id?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}): JSX.Element | null {
  const [formState, setFormState] = useState<FormState>(emptyForm());
  const [resumeSuggestions, setResumeSuggestions] = useState<string[]>([]);
  const [isParsing, setIsParsing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!open) {
      return;
    }

    if (!application) {
      setFormState(emptyForm());
      setResumeSuggestions([]);
      setErrorMessage('');
      return;
    }

    setFormState({
      company: application.company,
      role: application.role,
      jdLink: application.jdLink || '',
      jdText: application.jdText || '',
      notes: application.notes || '',
      dateApplied: application.dateApplied.slice(0, 10),
      status: application.status,
      salaryMin: application.salaryRange?.min ? String(application.salaryRange.min) : '',
      salaryMax: application.salaryRange?.max ? String(application.salaryRange.max) : '',
      salaryCurrency: application.salaryRange?.currency || 'USD',
      location: application.location || '',
      seniority: application.seniority || '',
      requiredSkills: toCommaSeparated(application.requiredSkills),
      niceToHaveSkills: toCommaSeparated(application.niceToHaveSkills),
    });
    setResumeSuggestions(application.resumeSuggestions);
    setErrorMessage('');
  }, [application, open]);

  const modalTitle = useMemo(() => (mode === 'create' ? 'Add Application' : 'Application Details'), [mode]);

  async function handleParse(): Promise<void> {
    if (!formState.jdText.trim()) {
      setErrorMessage('Paste a job description before parsing.');
      return;
    }

    setErrorMessage('');
    setIsParsing(true);

    try {
      const parsedJob: ParsedJobDetails = await parseJobDescription(formState.jdText);
      const suggestions = await getResumeSuggestions(formState.jdText, parsedJob);
      setFormState((current) => ({
        ...current,
        company: parsedJob.companyName,
        role: parsedJob.role,
        location: parsedJob.location,
        seniority: parsedJob.seniority,
        requiredSkills: toCommaSeparated(parsedJob.requiredSkills),
        niceToHaveSkills: toCommaSeparated(parsedJob.niceToHaveSkills),
      }));
      setResumeSuggestions(suggestions);
    } catch {
      setErrorMessage('Unable to parse this job description. Try again with a fuller JD.');
    } finally {
      setIsParsing(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setErrorMessage('');
    setIsSaving(true);

    try {
      await onSave(toPayload(formState, resumeSuggestions), application?.id);
      onClose();
    } catch {
      setErrorMessage('Unable to save this application. Please check your data and try again.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(): Promise<void> {
    if (!application) {
      return;
    }

    setIsSaving(true);
    try {
      await onDelete(application.id);
      onClose();
    } finally {
      setIsSaving(false);
    }
  }

  async function copySuggestion(suggestion: string): Promise<void> {
    await navigator.clipboard.writeText(suggestion);
  }

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 py-6 backdrop-blur-sm">
      <div className="glass-panel-strong flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div>
            <p className="brand-chip">{mode === 'create' ? 'New application' : 'Saved application'}</p>
            <h2 className="mt-3 text-2xl font-bold text-white">{modalTitle}</h2>
          </div>

          <button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm text-slate-200 hover:bg-white/5" onClick={onClose}>
            Close
          </button>
        </div>

        <form className="grid flex-1 gap-6 overflow-y-auto p-6 lg:grid-cols-[1.15fr_0.85fr]" onSubmit={handleSubmit}>
          <div className="space-y-5">
            <section className="glass-panel p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-white">Job description</h3>
                  <p className="mt-1 text-sm text-slate-400">Paste the full JD to auto-fill the card.</p>
                </div>
                <button type="button" className="app-button-secondary" onClick={handleParse} disabled={isParsing}>
                  {isParsing ? 'Parsing...' : 'Parse JD'}
                </button>
              </div>

              <div className="mt-4 space-y-4">
                <div>
                  <label className="label-text" htmlFor="jdText">
                    Job description
                  </label>
                  <textarea
                    id="jdText"
                    className="input-field min-h-[180px] resize-y"
                    value={formState.jdText}
                    onChange={(event) => setFormState((current) => ({ ...current, jdText: event.target.value }))}
                    placeholder="Paste a job description here"
                  />
                </div>

                <div>
                  <label className="label-text" htmlFor="jdLink">
                    JD link
                  </label>
                  <input
                    id="jdLink"
                    className="input-field"
                    value={formState.jdLink}
                    onChange={(event) => setFormState((current) => ({ ...current, jdLink: event.target.value }))}
                    placeholder="https://company.com/jobs/..."
                  />
                </div>
              </div>
            </section>

            <section className="glass-panel p-5">
              <h3 className="text-lg font-semibold text-white">Application details</h3>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div>
                  <label className="label-text" htmlFor="company">
                    Company
                  </label>
                  <input
                    id="company"
                    className="input-field"
                    value={formState.company}
                    onChange={(event) => setFormState((current) => ({ ...current, company: event.target.value }))}
                  />
                </div>

                <div>
                  <label className="label-text" htmlFor="role">
                    Role
                  </label>
                  <input
                    id="role"
                    className="input-field"
                    value={formState.role}
                    onChange={(event) => setFormState((current) => ({ ...current, role: event.target.value }))}
                  />
                </div>

                <div>
                  <label className="label-text" htmlFor="dateApplied">
                    Date applied
                  </label>
                  <input
                    id="dateApplied"
                    type="date"
                    className="input-field"
                    value={formState.dateApplied}
                    onChange={(event) => setFormState((current) => ({ ...current, dateApplied: event.target.value }))}
                  />
                </div>

                <div>
                  <label className="label-text" htmlFor="status">
                    Status
                  </label>
                  <select
                    id="status"
                    className="input-field"
                    value={formState.status}
                    onChange={(event) => setFormState((current) => ({ ...current, status: event.target.value as ApplicationStatus }))}
                  >
                    {statusOptions.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label-text" htmlFor="location">
                    Location
                  </label>
                  <input
                    id="location"
                    className="input-field"
                    value={formState.location}
                    onChange={(event) => setFormState((current) => ({ ...current, location: event.target.value }))}
                  />
                </div>

                <div>
                  <label className="label-text" htmlFor="seniority">
                    Seniority
                  </label>
                  <input
                    id="seniority"
                    className="input-field"
                    value={formState.seniority}
                    onChange={(event) => setFormState((current) => ({ ...current, seniority: event.target.value }))}
                  />
                </div>
              </div>
            </section>

            <section className="glass-panel p-5">
              <h3 className="text-lg font-semibold text-white">Salary and notes</h3>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                <div>
                  <label className="label-text" htmlFor="salaryMin">
                    Min salary
                  </label>
                  <input
                    id="salaryMin"
                    className="input-field"
                    inputMode="numeric"
                    value={formState.salaryMin}
                    onChange={(event) => setFormState((current) => ({ ...current, salaryMin: event.target.value }))}
                  />
                </div>

                <div>
                  <label className="label-text" htmlFor="salaryMax">
                    Max salary
                  </label>
                  <input
                    id="salaryMax"
                    className="input-field"
                    inputMode="numeric"
                    value={formState.salaryMax}
                    onChange={(event) => setFormState((current) => ({ ...current, salaryMax: event.target.value }))}
                  />
                </div>

                <div>
                  <label className="label-text" htmlFor="salaryCurrency">
                    Currency
                  </label>
                  <input
                    id="salaryCurrency"
                    className="input-field"
                    value={formState.salaryCurrency}
                    onChange={(event) => setFormState((current) => ({ ...current, salaryCurrency: event.target.value }))}
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="label-text" htmlFor="notes">
                  Notes
                </label>
                <textarea
                  id="notes"
                  className="input-field min-h-[120px] resize-y"
                  value={formState.notes}
                  onChange={(event) => setFormState((current) => ({ ...current, notes: event.target.value }))}
                  placeholder="Interviewers, follow-up tasks, comp notes..."
                />
              </div>
            </section>

            {errorMessage ? <p className="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">{errorMessage}</p> : null}

            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" className="app-button-primary" disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save application'}
              </button>

              {application ? (
                <button type="button" className="app-button-secondary text-rose-200 hover:border-rose-400/30 hover:bg-rose-500/10" onClick={handleDelete} disabled={isSaving}>
                  Delete application
                </button>
              ) : null}
            </div>
          </div>

          <aside className="space-y-5">
            <section className="glass-panel p-5">
              <h3 className="text-lg font-semibold text-white">Parsed insights</h3>
              <p className="mt-1 text-sm text-slate-400">AI suggestions stay editable, but they give you a fast starting point.</p>

              <div className="mt-4 space-y-4">
                <div>
                  <label className="label-text" htmlFor="requiredSkills">
                    Required skills
                  </label>
                  <textarea
                    id="requiredSkills"
                    className="input-field min-h-[96px] resize-y"
                    value={formState.requiredSkills}
                    onChange={(event) => setFormState((current) => ({ ...current, requiredSkills: event.target.value }))}
                    placeholder="React, TypeScript, Node.js"
                  />
                </div>

                <div>
                  <label className="label-text" htmlFor="niceToHaveSkills">
                    Nice-to-have skills
                  </label>
                  <textarea
                    id="niceToHaveSkills"
                    className="input-field min-h-[96px] resize-y"
                    value={formState.niceToHaveSkills}
                    onChange={(event) => setFormState((current) => ({ ...current, niceToHaveSkills: event.target.value }))}
                    placeholder="Testing, CI/CD, AWS"
                  />
                </div>
              </div>
            </section>

            <section className="glass-panel p-5">
              <h3 className="text-lg font-semibold text-white">Resume suggestions</h3>
              <p className="mt-1 text-sm text-slate-400">Generate 3 to 5 role-specific bullets, then copy the ones you want.</p>

              <div className="mt-4 space-y-3">
                {resumeSuggestions.length > 0 ? (
                  resumeSuggestions.map((suggestion) => (
                    <div key={suggestion} className="rounded-2xl border border-white/10 bg-slate-950/70 p-4 text-sm leading-6 text-slate-200">
                      <p>{suggestion}</p>
                      <button type="button" className="mt-3 text-xs font-semibold uppercase tracking-[0.18em] text-red-200" onClick={() => copySuggestion(suggestion)}>
                        Copy
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-white/10 bg-white/3 p-5 text-sm text-slate-400">
                    Parse a job description to generate tailored resume bullets.
                  </div>
                )}
              </div>
            </section>
          </aside>
        </form>
      </div>
    </div>
  );
}
