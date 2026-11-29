import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  CircleDashed,
  FileText,
  RotateCcw,
  ShieldAlert,
  Square,
  XCircle,
} from 'lucide-react';
import { Spinner } from '@/components/spinner';
import { ScanStatusBadge } from '@/components/security/SeverityBadge';
import { Modal } from '@/components/ui/Modal';
import { ErrorState, LoadingState } from '@/components/ui/StateViews';
import { useScanMonitor } from '@/hooks/useScanMonitor';
import { useToast } from '@/hooks/useToast';
import { sentinelApi } from '@/services/apiAdapter';
import type { LiveScanState, ScanStageKey } from '@/types/sentinel';
import { SCAN_PIPELINE_STAGES } from '@/data/mockData';

const STAGE_LABELS: Record<ScanStageKey, string> = {
  initializing: 'Initializing',
  target_validation: 'Target Validation',
  endpoint_discovery: 'Endpoint Discovery',
  parameter_analysis: 'Parameter Analysis',
  security_testing: 'Security Testing',
  result_analysis: 'Result Analysis',
  report_generation: 'Report Generation',
};

const STAGE_DESCRIPTIONS: Record<ScanStageKey, string> = {
  initializing: 'Backend allocates a scanner worker and validates job payload.',
  target_validation: 'Verifies target host reachability, scheme, and authorized scope.',
  endpoint_discovery: 'Crawls routes, forms, and API endpoints on the target server.',
  parameter_analysis: 'Identifies query, form, path, and header parameters for inspection.',
  security_testing: 'Executes XSS, Path Traversal, and supported vulnerability probes.',
  result_analysis: 'Correlates responses, verifies evidence, and assigns severity.',
  report_generation: 'Persists findings, HTTP evidence, and exportable report artifacts.',
};

export function LiveScanPage() {
  const { scanId } = useParams<{ scanId?: string }>();
  const location = useLocation();

  // Check if we have an initial scan from navigation state (for "latest" route)
  const initialScanFromState =
    (location.state as { liveScan?: LiveScanState } | null)?.liveScan ?? null;

  const effectiveScanId = scanId ?? (initialScanFromState ? 'latest' : undefined);

  return (
    <LiveScanContent
      key={effectiveScanId ?? 'no-scan'}
      scanId={effectiveScanId}
      initialScan={initialScanFromState}
    />
  );
}

function LiveScanContent({
  scanId,
  initialScan,
}: {
  scanId: string | undefined;
  initialScan: LiveScanState | null;
}) {
  const navigate = useNavigate();
  const { pushToast } = useToast();
  const { scan, error, refresh, cancel } = useScanMonitor(scanId);

  const [logFilter, setLogFilter] = useState<'all' | 'info' | 'finding' | 'warn' | 'error'>('all');
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

  // Use initial scan data if backend is not available yet
  const displayScan = scan ?? initialScan;

  // Derived state: show backend unavailable when there's an error and no scan data (neither live nor initial)
  const showBackendUnavailable = Boolean(error && !scan && !initialScan);

  const visibleLogs = displayScan?.logs
    ?.filter((entry) =>
      logFilter === 'all' ? true : entry.level === logFilter,
    ) ?? [];

  const stages = displayScan?.stages ?? SCAN_PIPELINE_STAGES.map((s) => ({
    ...s,
    status: 'pending' as const,
    progress: 0,
  }));

  const currentStageKey = (displayScan?.currentStage ?? stages[0]?.key ?? 'initializing') as ScanStageKey;
  const activeStageInfo = stages.find((s) => s.key === currentStageKey) ?? stages[0];

  const handleConfirmCancel = async () => {
    if (!displayScan) return;
    await cancel();
    setConfirmCancelOpen(false);
    pushToast({
      variant: 'warning',
      title: 'Scan cancelled',
      description: 'Backend scan job cancelled by operator.',
    });
  };

  const handleGenerateReport = async () => {
    if (!displayScan) return;
    try {
      const report = await sentinelApi.generateReport(displayScan.scanId, 'JSON');
      pushToast({
        variant: 'success',
        title: 'Report generated',
        description: `${report.id} (${report.format}) added to Reports.`,
      });
      navigate('/reports');
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Failed to generate report',
        description: err instanceof Error ? err.message : 'Unknown error',
      });
    }
  };

  if (!displayScan) {
    return (
      <div className="space-y-6">
        <LoadingState label="Loading scan monitoring data from backend..." />
        {showBackendUnavailable && (
          <ErrorState
            message={error ?? 'Unable to connect to backend scanner API.'}
            onRetry={refresh}
          />
        )}
      </div>
    );
  }

  const overallProgress = displayScan.overallProgress ?? 0;
  const isRunning = displayScan.status === 'running' || displayScan.status === 'queued';
  const isCompleted = displayScan.status === 'completed';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#292929] pb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-xs text-[#777777]">{displayScan.scanId}</span>
            <ScanStatusBadge status={displayScan.status} />
            {!scan && initialScan && (
              <span className="rounded border border-[#EAB308]/40 bg-[#EAB308]/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#EAB308]">
                FALLBACK: INITIAL STATE
              </span>
            )}
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#FFFFFF] sm:text-3xl">
            {displayScan.name}
          </h1>
          <p className="mt-1 font-mono text-xs text-[#777777]">
            Target: {displayScan.targetUrl} · Profile: {displayScan.profile?.toUpperCase() ?? 'UNKNOWN'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isRunning && scan ? (
            <button
              type="button"
              onClick={() => setConfirmCancelOpen(true)}
              className="inline-flex items-center gap-2 rounded-md border border-[#EF4444]/50 bg-[#EF4444]/10 px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#EF4444] transition hover:bg-[#EF4444]/20"
            >
              <Square className="h-3.5 w-3.5" />
              Cancel Scan
            </button>
          ) : !scan && initialScan ? (
            <button
              type="button"
              onClick={refresh}
              className="inline-flex items-center gap-2 rounded-md border border-[#292929] bg-[#191919] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#FFFFFF] transition hover:border-[#FFFFFF]/40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Refresh Status
            </button>
          ) : null}
        </div>
      </div>

      {/* Overall Progress & Summary KPIs */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-[#292929] bg-[#111111] p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isRunning && <Spinner size="sm" className="text-[#FFFFFF]" />}
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#777777]">
                  CURRENT STAGE
                </p>
                <p className="font-display text-lg font-semibold text-[#FFFFFF]">
                  {STAGE_LABELS[currentStageKey] ?? activeStageInfo?.label ?? 'Unknown'}
                </p>
              </div>
            </div>
            <span className="font-display text-3xl font-bold tabular-nums text-[#FFFFFF]">
              {overallProgress}%
            </span>
          </div>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#191919]">
            <div
              className={`h-full transition-all duration-500 ${
                displayScan.status === 'cancelled'
                  ? 'bg-[#F97316]'
                  : displayScan.status === 'completed'
                    ? 'bg-[#22C55E]'
                    : 'bg-[#FFFFFF]'
              }`}
              style={{ width: `${overallProgress}%` }}
            />
          </div>
          <p className="mt-3 text-xs text-[#777777]">
            {STAGE_DESCRIPTIONS[currentStageKey] ?? activeStageInfo?.description ?? ''}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 lg:col-span-6">
          <div className="rounded-xl border border-[#292929] bg-[#111111] p-5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#777777]">
              Endpoints
            </span>
            <p className="mt-3 font-display text-3xl font-bold tabular-nums text-[#FFFFFF]">
              {displayScan.endpointsDiscovered ?? 0}
            </p>
            <p className="mt-1 font-mono text-[10px] text-[#777777]">
              {scan ? 'FROM BACKEND' : 'INITIAL STATE'}
            </p>
          </div>
          <div className="rounded-xl border border-[#292929] bg-[#111111] p-5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#777777]">
              Requests Sent
            </span>
            <p className="mt-3 font-display text-3xl font-bold tabular-nums text-[#FFFFFF]">
              {(displayScan.requestsSent ?? 0).toLocaleString()}
            </p>
            <p className="mt-1 font-mono text-[10px] text-[#777777]">
              {scan ? 'FROM BACKEND' : 'INITIAL STATE'}
            </p>
          </div>
          <div className="rounded-xl border border-[#292929] bg-[#111111] p-5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#777777]">
              Findings
            </span>
            <p className="mt-3 font-display text-3xl font-bold tabular-nums text-[#EF4444]">
              {displayScan.findingsDetected ?? 0}
            </p>
            <p className="mt-1 font-mono text-[10px] text-[#777777]">
              {scan ? 'FROM BACKEND' : 'INITIAL STATE'}
            </p>
          </div>
        </div>
      </div>

      {/* Timeline + Event Log */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Stage Timeline */}
        <div className="rounded-xl border border-[#292929] bg-[#111111] p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between border-b border-[#292929] pb-3">
            <h2 className="font-display text-base font-semibold text-[#FFFFFF]">
              Stage Timeline
            </h2>
            <span className="font-mono text-[10px] uppercase text-[#777777]">
              {SCAN_PIPELINE_STAGES.length} STAGES
            </span>
          </div>

          <ol className="space-y-4">
            {stages.map((stage, idx) => (
              <li key={stage.key} className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0">
                  {stage.status === 'completed' && (
                    <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
                  )}
                  {stage.status === 'active' && <Spinner size="sm" className="text-[#FFFFFF]" />}
                  {stage.status === 'cancelled' && (
                    <XCircle className="h-4 w-4 text-[#F97316]" />
                  )}
                  {stage.status === 'pending' && (
                    <CircleDashed className="h-4 w-4 text-[#777777]/50" />
                  )}
                  {stage.status === 'failed' && (
                    <XCircle className="h-4 w-4 text-[#EF4444]" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-display text-sm font-medium ${
                        stage.status === 'pending'
                          ? 'text-[#777777]'
                          : 'text-[#FFFFFF]'
                      }`}
                    >
                      0{idx + 1}. {stage.label}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-[#777777]">
                      {stage.status === 'completed'
                        ? `${stage.durationMs ?? 0}ms`
                        : `${stage.progress ?? 0}%`}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#777777]">{stage.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Event Log */}
        <div className="flex flex-col rounded-xl border border-[#292929] bg-[#111111] p-6 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#292929] pb-3">
            <h2 className="font-display text-base font-semibold text-[#FFFFFF]">
              Telemetry Event Log
            </h2>

            <div className="flex items-center gap-1 rounded-md border border-[#292929] bg-[#050505] p-1">
              {(['all', 'info', 'finding', 'warn', 'error'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLogFilter(lvl)}
                  className={`rounded px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                    logFilter === lvl
                      ? 'bg-[#FFFFFF] text-[#050505]'
                      : 'text-[#777777] hover:text-[#FFFFFF]'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-96 flex-1 space-y-2 overflow-y-auto rounded-lg border border-[#292929] bg-[#050505] p-4 font-mono text-xs">
            {visibleLogs.length === 0 ? (
              <p className="text-[#777777]">No log entries match this filter.</p>
            ) : (
              visibleLogs.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-col gap-1 border-b border-[#292929]/50 pb-2 last:border-0 sm:flex-row sm:gap-3"
                >
                  <span className="shrink-0 text-[#777777]">
                    {new Date(entry.timestamp).toLocaleTimeString()}
                  </span>
                  <span
                    className={`shrink-0 uppercase ${
                      entry.level === 'finding'
                        ? 'text-[#EF4444]'
                        : entry.level === 'warn'
                          ? 'text-[#F97316]'
                          : entry.level === 'error'
                            ? 'text-[#EF4444]'
                            : 'text-[#60A5FA]'
                    }`}
                  >
                    [{entry.level.toUpperCase()}]
                  </span>
                  <span className="text-[#FFFFFF]/90">{entry.message}</span>
                </div>
              ))
            )}
          </div>

          {isCompleted && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#22C55E]/35 bg-[#22C55E]/10 p-4">
              <div>
                <p className="font-display text-sm font-semibold text-[#FFFFFF]">
                  Scan Completed
                </p>
                <p className="text-xs text-[#777777]">
                  Inspect generated findings or compile a report from backend data.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to="/vulnerabilities"
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#292929] bg-[#191919] px-3 py-2 text-xs font-medium text-[#FFFFFF] hover:border-[#FFFFFF]/50"
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  View Findings
                </Link>
                <button
                  type="button"
                  onClick={handleGenerateReport}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#FFFFFF] px-3 py-2 font-display text-xs font-semibold uppercase tracking-wider text-[#050505]"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Generate Report
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <Modal
        open={confirmCancelOpen}
        onClose={() => setConfirmCancelOpen(false)}
        title="Cancel Scan?"
        subtitle={displayScan.scanId}
        maxWidthClass="max-w-md"
      >
        <p className="text-sm text-[#B5B5B5]">
          Halting now will stop the backend scan job and record this run as{' '}
          <span className="font-mono text-[#F97316]">cancelled</span> in scan history.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setConfirmCancelOpen(false)}
            className="rounded-md border border-[#292929] bg-[#191919] px-4 py-2 text-xs font-medium text-[#FFFFFF]"
          >
            Continue Running
          </button>
          <button
            type="button"
            onClick={handleConfirmCancel}
            className="rounded-md bg-[#EF4444] px-4 py-2 text-xs font-semibold text-white"
          >
            Confirm Cancel
          </button>
        </div>
      </Modal>
    </div>
  );
}