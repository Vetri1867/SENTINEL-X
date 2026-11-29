import { AlertCircle, Inbox, Plug, RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Spinner } from '@/components/spinner';

export function LoadingState({ label = 'Loading backend telemetry...' }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center rounded-xl border border-[#292929] bg-[#111111] px-5 py-14 text-center"
    >
      <Spinner size="md" className="text-[#FFFFFF]" />
      <p className="mt-4 font-mono text-xs uppercase tracking-widest text-[#B5B5B5]">
        {label}
      </p>
    </div>
  );
}

export function ErrorState({
  title = 'Backend Telemetry Unavailable',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-xl border border-[#EF4444]/40 bg-[#111111] px-5 py-12 text-center"
    >
      <AlertCircle className="h-7 w-7 text-[#EF4444]" />
      <p className="mt-3 font-display text-base font-semibold text-[#FFFFFF]">{title}</p>
      <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-[#B5B5B5]">{message}</p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#292929] bg-[#191919] px-4 py-2 text-xs font-medium text-[#FFFFFF] transition hover:border-[#FFFFFF]/40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Retry Request
          </button>
        )}
        <Link
          to="/settings"
          className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#FFFFFF] px-4 py-2 font-display text-xs font-semibold uppercase tracking-wider text-[#050505]"
        >
          Configure Backend API
        </Link>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#292929] bg-[#111111] px-5 py-12 text-center">
      <Inbox className="h-7 w-7 text-[#777777]" />
      <p className="mt-3 font-display text-base font-semibold text-[#FFFFFF]">{title}</p>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#B5B5B5]">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function IntegrationPendingState({
  feature,
  description,
  expectedContract,
}: {
  feature: string;
  description: string;
  expectedContract: string;
}) {
  return (
    <div className="rounded-xl border border-[#292929] bg-[#111111] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#292929] pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#292929] bg-[#191919]">
            <Plug className="h-4 w-4 text-[#FFFFFF]" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-[#FFFFFF]">
              {feature}
            </h2>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#777777]">
              Integration Pending
            </p>
          </div>
        </div>
        <span className="rounded border border-[#292929] bg-[#191919] px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-[#B5B5B5]">
          Awaiting Backend Endpoint
        </span>
      </div>

      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#B5B5B5]">
        {description}
      </p>

      <div className="mt-5 rounded-lg border border-[#292929] bg-[#050505] p-4">
        <p className="font-mono text-[10px] uppercase tracking-widest text-[#777777]">
          Expected Backend Contract
        </p>
        <code className="mt-1.5 block break-all font-mono text-xs text-[#FFFFFF]">
          {expectedContract}
        </code>
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <Link
          to="/settings"
          className="inline-flex min-h-[42px] items-center rounded-md bg-[#FFFFFF] px-4 py-2 font-display text-xs font-semibold uppercase tracking-wider text-[#050505]"
        >
          Check API Configuration
        </Link>
        <Link
          to="/dashboard"
          className="inline-flex min-h-[42px] items-center rounded-md border border-[#292929] bg-[#191919] px-4 py-2 text-xs font-medium text-[#FFFFFF]"
        >
          Return to Operations Hub
        </Link>
      </div>
    </div>
  );
}
