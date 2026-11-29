import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Info, Lock } from 'lucide-react';
import { RichButton } from '@/components/rich-button';
import { useToast } from '@/hooks/useToast';

export function SignInPage() {
  const navigate = useNavigate();
  const { pushToast } = useToast();

  const [email, setEmail] = useState('secops-demo@sentinel-x.local');
  const [passcode, setPasscode] = useState('demo-workspace-access');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid operator email address.');
      return;
    }
    if (!passcode.trim() || passcode.trim().length < 6) {
      setError('Enter a placeholder passphrase (at least 6 characters).');
      return;
    }

    pushToast({
      variant: 'info',
      title: 'Authentication Placeholder',
      description: 'Sign-in is a frontend placeholder. Backend SSO/OIDC integration pending.',
    });
    navigate('/dashboard');
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#050505] px-6 py-8 text-[#FFFFFF]">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#B5B5B5] transition hover:text-[#FFFFFF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to SENTINEL X
        </Link>
        <span className="rounded border border-[#EAB308]/40 bg-[#EAB308]/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-[#EAB308]">
          INTEGRATION PENDING · NO BACKEND AUTH
        </span>
      </div>

      <div className="mx-auto my-12 w-full max-w-md rounded-xl border border-[#292929] bg-[#111111] p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#FFFFFF] font-display text-sm font-bold text-[#050505]">
            SX
          </span>
          <div>
            <h1 className="font-display text-xl font-bold tracking-tight text-[#FFFFFF]">
              Operator Sign In
            </h1>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#B5B5B5]">
              SENTINEL X WORKSPACE
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-[#292929] bg-[#050505] p-3.5 text-xs text-[#B5B5B5]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]" />
          <p className="leading-relaxed">
            This sign-in view is a <strong className="text-[#FFFFFF]">UI placeholder</strong>.
            No credentials are transmitted or verified. Connect OIDC/SAML in the backend
            phase.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="signin-email"
              className="block font-mono text-xs uppercase tracking-wider text-[#B5B5B5]"
            >
              Operator Email
            </label>
            <input
              id="signin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#292929] bg-[#050505] px-3.5 py-2.5 font-mono text-sm text-[#FFFFFF] focus:border-[#FFFFFF] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="signin-password"
              className="block font-mono text-xs uppercase tracking-wider text-[#B5B5B5]"
            >
              Workspace Passphrase (Demo)
            </label>
            <input
              id="signin-password"
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#292929] bg-[#050505] px-3.5 py-2.5 font-mono text-sm text-[#FFFFFF] focus:border-[#FFFFFF] focus:outline-none"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-md border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-2 text-xs text-[#EF4444]"
            >
              {error}
            </p>
          )}

          <RichButton
            type="submit"
            size="lg"
            className="mt-2 h-11 w-full rounded-md bg-[#FFFFFF] font-display text-xs font-semibold uppercase tracking-wider text-[#050505]"
          >
            <Lock className="h-3.5 w-3.5" />
            Continue to Demo Workspace
            <ArrowRight className="h-4 w-4" />
          </RichButton>
        </form>
      </div>

      <p className="text-center font-mono text-[11px] text-[#B5B5B5]">
        SENTINEL X · Frontend Demonstration Environment
      </p>
    </div>
  );
}
