import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Eye, FileText, RotateCcw } from 'lucide-react';
import { ScanStatusBadge } from '@/components/security/SeverityBadge';
import { ErrorState, IntegrationPendingState, LoadingState } from '@/components/ui/StateViews';
import { useSentinelQuery } from '@/hooks/useSentinelApi';
import { sentinelApi } from '@/services/apiAdapter';

export function ScanDetailPage() {
  const { scanId = '' } = useParams();

  const { data: scan, loading, error, reload } = useSentinelQuery(
    () => sentinelApi.getScanById(scanId),
    [scanId],
  );

  if (loading) return <LoadingState label="Loading scan details from backend..." />;
  if (error || !scan) {
    return (
      <ErrorState
        message={error ?? `Scan "${scanId}" not found in backend.`}
        onRetry={reload}
      />
    );
  }

  const durationDisplay = scan.durationSeconds
    ? `${Math.floor(scan.durationSeconds / 60)}m ${scan.durationSeconds % 60}s`
    : scan.completedAt
      ? '—'
      : 'In progress';

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/scans"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#777777] transition hover:text-[#FFFFFF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Scan Center
        </Link>
      </div>

      {/* Scan Header */}
      <div className="rounded-xl border border-[#292929] bg-[#111111] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-xs text-[#777777]">{scan.id}</span>
              <ScanStatusBadge status={scan.status} />
              {scan.profile && (
                <span className="rounded border border-[#292929] bg-[#191919] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#B5B5B5]">
                  {scan.profile.toUpperCase()}
                </span>
              )}
            </div>

            <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#FFFFFF] sm:text-3xl">
              {scan.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-[#292929] bg-[#050505] px-3.5 py-2.5">
              <code className="min-w-0 flex-1 truncate font-mono text-xs text-[#B5B5B5]">
                {scan.targetUrl}
              </code>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              to={`/scans/${scan.id}/monitor`}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#292929] bg-[#191919] px-3 py-2 text-xs font-medium text-[#FFFFFF] transition hover:border-[#FFFFFF]/40"
            >
              <Eye className="h-3.5 w-3.5" />
              Monitor
            </Link>
            {(scan.status === 'running' || scan.status === 'queued') && (
              <Link
                to={`/scans/${scan.id}/monitor`}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#EAB308]/40 bg-[#EAB308]/10 px-3 py-2 text-xs font-medium text-[#EAB308] transition hover:bg-[#EAB308]/20"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Live Monitor
              </Link>
            )}
            <Link
              to="/reports"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#FFFFFF] px-3.5 py-2 font-display text-xs font-semibold uppercase tracking-wider text-[#050505] transition hover:bg-[#E5E5E5]"
            >
              <FileText className="h-3.5 w-3.5" />
              Generate Report
            </Link>
          </div>
        </div>
      </div>

      {/* Scan Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col justify-between rounded-xl border border-[#292929] bg-[#111111] p-5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#777777]">
            Endpoints Discovered
          </span>
          <div className="mt-4">
            <span className="font-display text-3xl font-bold tabular-nums text-[#FFFFFF]">
              {scan.endpointsDiscovered ?? 0}
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#292929] bg-[#111111] p-5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#777777]">
            Requests Sent
          </span>
          <div className="mt-4">
            <span className="font-display text-3xl font-bold tabular-nums text-[#FFFFFF]">
              {(scan.requestsSent ?? 0).toLocaleString()}
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#292929] bg-[#111111] p-5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#777777]">
            Duration
          </span>
          <div className="mt-4">
            <span className="font-display text-3xl font-bold tabular-nums text-[#FFFFFF]">
              {durationDisplay}
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#292929] bg-[#111111] p-5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#777777]">
            Progress
          </span>
          <div className="mt-4">
            <span className="font-display text-3xl font-bold tabular-nums text-[#FFFFFF]">
              {scan.progressPercent ?? 0}%
            </span>
          </div>
        </div>
      </div>

      {/* Vulnerability Breakdown */}
      <div className="rounded-xl border border-[#292929] bg-[#111111] p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#777777]">
              VULNERABILITY BREAKDOWN
            </p>
            <h2 className="mt-0.5 font-display text-lg font-semibold text-[#FFFFFF]">
              Findings by Severity
            </h2>
          </div>
          <Link
            to="/vulnerabilities"
            className="font-mono text-xs text-[#B5B5B5] hover:text-[#FFFFFF]"
          >
            View All Findings →
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {[
            { key: 'critical', label: 'Critical', count: scan.vulnerabilityCounts.critical, color: '#EF4444' },
            { key: 'high', label: 'High', count: scan.vulnerabilityCounts.high, color: '#F97316' },
            { key: 'medium', label: 'Medium', count: scan.vulnerabilityCounts.medium, color: '#EAB308' },
            { key: 'low', label: 'Low', count: scan.vulnerabilityCounts.low, color: '#22C55E' },
            { key: 'info', label: 'Info', count: scan.vulnerabilityCounts.info ?? 0, color: '#60A5FA' },
          ].map((item) => (
            <div
              key={item.key}
              className="flex items-center gap-2 rounded-lg border bg-[#050505] px-4 py-2.5"
              style={{ borderColor: `${item.color}40`, backgroundColor: `${item.color}10` }}
            >
              <span className="font-display text-xl font-bold" style={{ color: item.color }}>
                {item.count}
              </span>
              <span className="font-mono text-xs uppercase tracking-wider" style={{ color: item.color }}>
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Timeline / Stages */}
      <div className="rounded-xl border border-[#292929] bg-[#111111] p-6">
        <div className="mb-4 flex items-center justify-between border-b border-[#292929] pb-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#777777]">
              EXECUTION TIMELINE
            </p>
            <h2 className="mt-0.5 font-display text-lg font-semibold text-[#FFFFFF]">
              Scan Stage Progress
            </h2>
          </div>
          <span className="font-mono text-xs text-[#777777]">
            {scan.currentStage ? `Current: ${scan.currentStage}` : 'Not started'}
          </span>
        </div>

        <div className="space-y-3">
          {[
            'initializing',
            'target_validation',
            'endpoint_discovery',
            'parameter_analysis',
            'security_testing',
            'result_analysis',
            'report_generation',
          ].map((stageKey, idx) => {
            const isCurrent = scan.currentStage === stageKey;
            const isCompleted = scan.status === 'completed' || (scan.status !== 'running' && !isCurrent);
            const progress = isCompleted ? 100 : isCurrent ? (scan.progressPercent ?? 0) : 0;

            return (
              <div key={stageKey} className="flex items-center gap-4">
                <div className="flex items-center justify-center w-8 h-8 shrink-0 rounded-full border font-mono text-xs font-medium">
                  {isCompleted ? (
                    <span className="text-[#22C55E]">✓</span>
                  ) : isCurrent ? (
                    <span className="text-[#FFFFFF] animate-pulse">{idx + 1}</span>
                  ) : (
                    <span className="text-[#777777]">{idx + 1}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className={`font-display text-sm ${
                      isCompleted ? 'text-[#FFFFFF]' : isCurrent ? 'text-[#FFFFFF]' : 'text-[#777777]'
                    }`}>
                      {stageKey.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                    </span>
                    <span className="font-mono text-xs text-[#777777]">{progress}%</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#050505]">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isCompleted ? 'bg-[#22C55E]' : isCurrent ? 'bg-[#FFFFFF]' : 'bg-[#292929]'
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Backend Integration Status for Missing Features */}
      <div className="grid gap-6 md:grid-cols-2">
        <IntegrationPendingState
          feature="HTTP Inspector"
          description="Raw HTTP request/response evidence for this scan requires the /api/http-inspector endpoint."
          expectedContract="GET /api/http-inspector?scanId={scanId}"
        />
        <IntegrationPendingState
          feature="Security Analysis"
          description="HTTPS, CSP, HSTS, and cookie security configuration requires the /api/security-analysis endpoint."
          expectedContract="GET /api/security-analysis?scanId={scanId}"
        />
      </div>
    </div>
  );
}