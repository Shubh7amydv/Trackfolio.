import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth';

function getErrorMessage(error: unknown, fallbackMessage: string): string {
  if (typeof error === 'object' && error && 'response' in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    return response?.data?.message || fallbackMessage;
  }

  return fallbackMessage;
}

export default function LoginPage(): JSX.Element {
  const { user, login, isAuthenticating } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (user) {
      navigate('/app', { replace: true });
    }
  }, [navigate, user]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setErrorMessage('');

    try {
      await login({ email, password });
      navigate('/app', { replace: true });
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Unable to sign in'));
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <section className="grid w-full max-w-6xl gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="glass-panel-strong relative overflow-hidden p-8 lg:p-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(249,115,22,0.2),transparent_35%)]" />
          <div className="relative">
            <span className="brand-chip">Job tracker</span>
            <h1 className="mt-6 text-4xl font-black tracking-tight text-white lg:text-6xl">Track every application from first touch to offer.</h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 lg:text-lg">
              Keep your pipeline organized, let AI parse job descriptions into usable data, and generate role-specific resume bullets without leaving the board.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                ['5 stages', 'Applied to Rejected'],
                ['AI parse', 'Structured JD extraction'],
                ['Resume help', 'Tailored bullets with copy buttons'],
              ].map(([title, text]) => (
                <article key={title} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-lg font-semibold text-white">{title}</div>
                  <p className="mt-1 text-sm text-slate-300">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </div>

        <div className="glass-panel-strong p-8 lg:p-10">
          <div className="mb-8">
            <span className="brand-chip">Welcome back</span>
            <h2 className="mt-5 text-3xl font-bold text-white">Sign in to your board</h2>
            <p className="mt-2 text-sm text-slate-300">Use your email and password to continue where you left off.</p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="label-text" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                className="input-field"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@company.com"
                required
              />
            </div>

            <div>
              <label className="label-text" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                className="input-field"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Your password"
                required
              />
            </div>

            {errorMessage ? <p className="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">{errorMessage}</p> : null}

            <button type="submit" className="app-button-primary w-full" disabled={isAuthenticating}>
              {isAuthenticating ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-300">
            New here?{' '}
            <Link to="/register" className="font-semibold text-white underline decoration-red-400/60 underline-offset-4">
              Create an account
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
