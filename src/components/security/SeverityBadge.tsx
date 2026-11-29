import { cn } from '@/lib/utils';
import type { FindingStatus, ScanStatus, Severity } from '@/types/sentinel';

const SEVERITY_STYLES: Record<Severity, string> = {
  critical: 'border-[#EF4444]/45 bg-[#EF4444]/10 text-[#EF4444]',
  high: 'border-[#F97316]/45 bg-[#F97316]/10 text-[#F97316]',
  medium: 'border-[#EAB308]/45 bg-[#EAB308]/10 text-[#EAB308]',
  low: 'border-[#22C55E]/45 bg-[#22C55E]/10 text-[#22C55E]',
  info: 'border-[#60A5FA]/45 bg-[#60A5FA]/10 text-[#60A5FA]',
};

const FINDING_STATUS_LABELS: Record<FindingStatus, { label: string; style: string }> = {
  open: {
    label: 'Open',
    style: 'border-[#EF4444]/40 bg-[#EF4444]/10 text-[#FFFFFF]',
  },
  triaged: {
    label: 'Triaged',
    style: 'border-[#60A5FA]/40 bg-[#60A5FA]/10 text-[#FFFFFF]',
  },
  in_progress: {
    label: 'In Progress',
    style: 'border-[#EAB308]/40 bg-[#EAB308]/10 text-[#FFFFFF]',
  },
  resolved: {
    label: 'Resolved',
    style: 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#22C55E]',
  },
  false_positive: {
    label: 'False Positive',
    style: 'border-[#292929] bg-[#191919] text-[#B5B5B5]',
  },
};

const SCAN_STATUS_STYLES: Record<ScanStatus, { label: string; style: string }> = {
  queued: {
    label: 'Queued',
    style: 'border-[#292929] bg-[#191919] text-[#B5B5B5]',
  },
  running: {
    label: 'Running',
    style: 'border-[#FFFFFF]/45 bg-[#FFFFFF]/10 text-[#FFFFFF]',
  },
  completed: {
    label: 'Completed',
    style: 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#22C55E]',
  },
  cancelled: {
    label: 'Cancelled',
    style: 'border-[#F97316]/40 bg-[#F97316]/10 text-[#F97316]',
  },
  failed: {
    label: 'Failed',
    style: 'border-[#EF4444]/45 bg-[#EF4444]/10 text-[#EF4444]',
  },
};

export function SeverityBadge({
  severity,
  className,
}: {
  severity: Severity;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider',
        SEVERITY_STYLES[severity],
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {severity}
    </span>
  );
}

export function FindingStatusBadge({
  status,
  className,
}: {
  status: FindingStatus;
  className?: string;
}) {
  const cfg = FINDING_STATUS_LABELS[status];
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-sm border px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider',
        cfg.style,
        className,
      )}
    >
      {cfg.label}
    </span>
  );
}

export function ScanStatusBadge({
  status,
  className,
}: {
  status: ScanStatus;
  className?: string;
}) {
  const cfg = SCAN_STATUS_STYLES[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider',
        cfg.style,
        className,
      )}
    >
      {status === 'running' && (
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FFFFFF]" />
      )}
      {cfg.label}
    </span>
  );
}
