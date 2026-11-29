import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, RotateCcw, ShieldAlert, ShieldCheck } from 'lucide-react';
import { FindingStatusBadge, SeverityBadge } from '@/components/security/SeverityBadge';
import { DataTable, type DataColumn } from '@/components/ui/DataTable';
import { EmptyState, IntegrationPendingState, LoadingState } from '@/components/ui/StateViews';
import { useSentinelQuery } from '@/hooks/useSentinelApi';
import { useToast } from '@/hooks/useToast';
import { sentinelApi } from '@/services/apiAdapter';
import type { VulnerabilityFinding } from '@/types/sentinel';

const SEVERITY_ORDER: Record<string, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
  info: 0,
};

export function RetestingPage() {
  const { pushToast } = useToast();
  const { data: findings, loading, error, reload } = useSentinelQuery(
    () => sentinelApi.getFindings(),
    [],
  );

  const [retestingIds, setRetestingIds] = useState<Set<string>>(new Set());
  const [lastRetested, setLastRetested] = useState<string | null>(null);

  const openFindings = findings?.filter((f) => f.status === 'open' || f.status === 'in_progress') ?? [];

  const handleRetest = async (findingId: string) => {
    setRetestingIds((prev) => new Set(prev).add(findingId));
    try {
      const result = await sentinelApi.retestFinding(findingId);
      pushToast({
        variant: 'success',
        title: 'Retest initiated',
        description: `Finding queued for verification. ${result.scanId ? `New scan: ${result.scanId}` : 'Check scan monitoring for progress.'}`,
      });
      setLastRetested(findingId);
      reload();
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Retest failed',
        description: err instanceof Error ? err.message : 'Unable to initiate retest',
      });
    } finally {
      setRetestingIds((prev) => {
        const next = new Set(prev);
        next.delete(findingId);
        return next;
      });
    }
  };

  if (loading) return <LoadingState label="Loading findings from backend..." />;
  if (error) {
    return (
      <IntegrationPendingState
        feature="Vulnerability Retesting"
        description={error}
        expectedContract="GET /api/findings, POST /api/findings/:id/retest"
      />
    );
  }

  const columns: DataColumn<VulnerabilityFinding>[] = [
    {
      key: 'title',
      header: 'Finding',
      sortValue: (row) => row.title,
      render: (row) => (
        <div className="min-w-0">
          <div className="flex items-center gap-2 font-mono text-[11px] text-[#777777]">
            <span>{row.id}</span>
            <span>·</span>
            <span>{row.cwe ?? 'N/A'}</span>
            <span>·</span>
            <span>CVSS {row.cvssScore?.toFixed(1) ?? 'N/A'}</span>
          </div>
          <p className="mt-0.5 font-display text-sm font-semibold text-[#FFFFFF]">
            {row.title}
          </p>
        </div>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      sortValue: (row) => SEVERITY_ORDER[row.severity] ?? 0,
      render: (row) => <SeverityBadge severity={row.severity} />,
    },
    {
      key: 'url',
      header: 'Affected URL',
      sortValue: (row) => row.affectedUrl,
      render: (row) => (
        <div className="max-w-xs truncate font-mono text-xs text-[#777777]">
          <span className="mr-1.5 text-[#FFFFFF]">{row.method}</span>
          {row.affectedUrl}
        </div>
      ),
    },
    {
      key: 'parameter',
      header: 'Parameter',
      sortValue: (row) => row.parameter,
      render: (row) => (
        <code className="rounded border border-[#292929] bg-[#050505] px-2 py-0.5 font-mono text-xs text-[#FFFFFF]">
          {row.parameter}
        </code>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (row) => row.status,
      render: (row) => <FindingStatusBadge status={row.status} />,
    },
    {
      key: 'discoveredAt',
      header: 'Discovered',
      sortValue: (row) => new Date(row.discoveredAt).getTime(),
      render: (row) => (
        <span className="font-mono text-xs text-[#777777]">
          {new Date(row.discoveredAt).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Action',
      align: 'right',
      render: (row) => {
        const isRetesting = retestingIds.has(row.id);
        const isLastRetested = lastRetested === row.id;
        const canRetest = row.status === 'open' || row.status === 'in_progress' || row.status === 'resolved';

        return (
          <div className="flex items-center justify-end gap-2">
            {canRetest && (
              <button
                type="button"
                onClick={() => handleRetest(row.id)}
                disabled={isRetesting}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#292929] bg-[#191919] px-3 py-1.5 text-xs font-medium text-[#FFFFFF] transition hover:border-[#FFFFFF]/40 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <RotateCcw className={`h-3.5 w-3.5 ${isRetesting ? 'animate-spin' : ''}`} />
                {isRetesting ? 'Retesting...' : 'Retest'}
              </button>
            )}
            {isLastRetested && !isRetesting && (
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[#22C55E]/40 bg-[#22C55E]/10 px-2.5 py-1.5 text-xs font-medium text-[#22C55E]">
                <ShieldCheck className="h-3 w-3" />
                Retested
              </span>
            )}
            {!canRetest && (
              <span className="font-mono text-[10px] text-[#777777]">—</span>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/vulnerabilities"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#777777] transition hover:text-[#FFFFFF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Vulnerabilities
        </Link>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#292929] pb-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#777777]">
            VERIFICATION · BACKEND TELEMETRY
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#FFFFFF]">
            Vulnerability Retesting
          </h1>
        </div>
        <Link
          to="/vulnerabilities"
          className="inline-flex items-center gap-2 rounded-md border border-[#292929] bg-[#191919] px-3.5 py-2 text-xs font-medium text-[#FFFFFF] transition hover:border-[#FFFFFF]/40"
        >
          <ShieldAlert className="h-3.5 w-3.5" />
          All Findings
        </Link>
      </div>

      <div className="rounded-lg border border-[#292929] bg-[#111111] px-4 py-3 font-mono text-xs text-[#777777]">
        Target open and in-progress findings for re-verification. Retesting launches a targeted backend scan
        against the specific parameter and payload. Results appear in Scan Monitoring and update finding status.
      </div>

      {openFindings.length === 0 ? (
        <EmptyState
          title="No Findings Eligible for Retest"
          description="Retesting is available for open, in-progress, and resolved findings. All current findings are triaged as false positives or already verified."
        />
      ) : (
        <DataTable
          data={openFindings}
          columns={columns}
          rowKey={(row) => row.id}
          emptyTitle="No eligible findings"
          emptyDescription="No findings match the current criteria for retesting."
        />
      )}
    </div>
  );
}