import { Link } from 'react-router';
import { useAuth } from '../../auth/hooks/useAuth';

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <main className="relative overflow-hidden px-4 py-8 sm:px-6 lg:px-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(239,68,68,0.18),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(59,130,246,0.18),transparent_30%)]" />

      <section className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative z-10">
          <span className="inline-flex items-center rounded-full border border-cyan-300/40 bg-cyan-400/15 px-5 py-2 text-sm font-bold uppercase tracking-[0.3em] text-cyan-100 shadow-[0_0_0_1px_rgba(103,232,249,0.2),0_10px_30px_rgba(14,116,144,0.22)]">
            TrackFolio
          </span>
          <h1 className="mt-6 max-w-3xl text-5xl font-black tracking-tight text-white sm:text-6xl lg:text-7xl">
            From application to offer — tracked in one place.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
            Keep your job search organized, parse JDs into structured application records, and generate tailored resume bullet suggestions without switching tools.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link to={user ? '/app' : '/register'} className="app-button-primary">
              {user ? 'Open dashboard' : 'Start Tracking Today'}
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              ['Zero friction', 'Parse a JD and populate the card automatically'],
              ['Persistent auth', 'Stay signed in after refresh'],
              ['Simple workflow', 'Drag, edit, and review without clutter'],
            ].map(([title, text]) => (
              <article key={title} className="glass-panel p-5 transition duration-200 hover:-translate-y-1 hover:border-white/20">
                <div className="text-sm font-semibold uppercase tracking-[0.18em] text-red-200">{title}</div>
                <p className="mt-2 text-sm leading-6 text-slate-300">{text}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="relative z-10">
          <div className="glass-panel-strong p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Pipeline snapshot</p>
                <h2 className="mt-2 text-2xl font-bold text-white">How your applications look after adding them</h2>
              </div>
              <div className="status-pill bg-emerald-400/15 text-emerald-300">Live</div>
            </div>

            <div className="mt-6 space-y-3">
              {[
                {
                  company: 'Google',
                  role: 'Frontend Engineer',
                  status: 'Applied',
                  statusTone: 'bg-sky-500/20 text-sky-200',
                  date: 'Apr 06, 2026',
                  skill: 'React + TypeScript',
                },
                {
                  company: 'Amazon',
                  role: 'SDE - Web Platform',
                  status: 'Interview',
                  statusTone: 'bg-amber-500/20 text-amber-200',
                  date: 'Apr 02, 2026',
                  skill: 'Node + REST APIs',
                },
                {
                  company: 'Stripe',
                  role: 'Product Engineer',
                  status: 'Offer',
                  statusTone: 'bg-emerald-500/20 text-emerald-200',
                  date: 'Mar 28, 2026',
                  skill: 'System Design',
                },
              ].map((application) => (
                <article key={application.company} className="rounded-3xl border border-white/10 bg-slate-950/75 p-4 transition duration-200 hover:-translate-y-0.5 hover:border-white/20">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-500">{application.date}</p>
                      <h3 className="mt-2 text-lg font-semibold text-white">{application.company}</h3>
                      <p className="mt-1 text-sm text-slate-300">{application.role}</p>
                    </div>
                    <span className={`status-pill ${application.statusTone}`}>{application.status}</span>
                  </div>

                  <div className="mt-3 inline-flex rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">{application.skill}</div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-8 max-w-7xl">
        <article className="rounded-3xl border border-cyan-300/25 bg-linear-to-r from-cyan-500/12 via-sky-500/8 to-emerald-500/12 p-6 shadow-[0_20px_60px_rgba(2,132,199,0.15)] backdrop-blur-xl sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-cyan-200">Problem to Solution</p>
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-rose-300/25 bg-rose-500/10 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-200">Problem</p>
              <div className="mt-3 space-y-2 text-sm text-slate-100">
                <p>Lost track of applications</p>
                <p>Copy-pasting the same resume bullets</p>
                <p>No visibility into pipeline progress</p>
              </div>
            </div>
            <div className="rounded-2xl border border-emerald-300/25 bg-emerald-500/10 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200">Solution</p>
              <div className="mt-3 space-y-2 text-sm text-slate-100">
                <p>One dashboard for every application</p>
                <p>AI parses job descriptions and drafts bullets</p>
                <p>A clear pipeline from Applied to Offer</p>
              </div>
            </div>
          </div>
        </article>
      </section>

      <section className="mx-auto mt-8 max-w-7xl">
        <div className="flex flex-col gap-5 rounded-3xl border border-amber-300/30 bg-linear-to-r from-amber-500/18 via-orange-500/10 to-red-500/16 px-6 py-8 shadow-[0_24px_70px_rgba(234,88,12,0.2)] backdrop-blur-xl sm:px-8 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-100">How it works</p>
            <h2 className="mt-3 text-2xl font-bold text-white">Paste, parse, track, and apply.</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-4 md:max-w-3xl md:flex-1">
            {['Paste JD', 'AI extracts details', 'Track in board', 'Apply + update'].map((step, index) => (
              <div key={step} className="rounded-2xl border border-amber-200/25 bg-slate-900/50 px-4 py-3 text-sm text-slate-100 transition duration-200 hover:-translate-y-0.5 hover:border-amber-100/40">
                <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-amber-200">0{index + 1}</span>
                {step}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto mt-8 max-w-7xl">
        <div className="glass-panel-strong flex flex-col items-start justify-between gap-4 px-6 py-8 sm:px-8 md:flex-row md:items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Ready to organize your job search?</p>
            <h2 className="mt-3 text-2xl font-bold text-white">TrackFolio keeps the process clear from day one.</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to={user ? '/app' : '/register'} className="app-button-primary">
              Start Tracking Today
            </Link>
            <Link to="/login" className="app-button-secondary">
              Sign in
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
