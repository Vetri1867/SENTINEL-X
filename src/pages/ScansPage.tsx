import { Link } from 'react-router-dom';
import { Activity, Eye, Plus } from 'lucide-react';
import { sentinelApi } from '@/services/apiAdapter';
import { useSentinelQuery } from '@/hooks/useSentinelApi';
import { DataTable, type DataColumn } from '@/components/ui/DataTable';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/StateViews';
import type { ScanSummary } from '@/types/sentinel';

function StatusBadge({ status }: { status: ScanSummary['status'] }) {
  const map: Record<ScanSummary['status'], { label: string; color: string }> = {
    queued: { label: 'Queued', color: 'text-[#60A5FA] border-[#60A5FA]/40 bg-[#60A5FA]/10' },
    running: { label: 'Running', color: 'text-[#EAB308] border-[#EAB308]/40 bg-[#EAB308]/10' },
    completed: { label: 'Completed', color: 'text-[#22C55E] border-[#22C55E]/40 bg-[#22C55E]/10' },
    cancelled: { label: 'Cancelled', color: 'text-[#777777] border-[#292929] bg-[#191919]' },
    failed: { label: 'Failed', color: 'text-[#EF4444] border-[#EF4444]/40 bg-[#EF4444]/10' },
  };
  const cfg = map[status] ?? map.failed;
  return (
    <span
      className={`inline-block rounded border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${cfg.color}`}
    >
      {cfg.label}
    </span>
  );
}

export function ScansPage() {
  const { data: scans, loading, error, reload } = useSentinelQuery(() => sentinelApi.getScans(), []);

  const columns: DataColumn<ScanSummary>[] = [
    { key: 'name', header: 'Name', render: (s: ScanSummary) => (
      <Link to={`/scans/${s.id}`} className="font-medium text-[#FFFFFF] underline-offset-2 hover:underline">
        {s.name}
      </Link>
    )},
    { key: 'targetUrl', header: 'Target', render: (s: ScanSummary) => (
      <span className="font-mono text-xs text-[#B5B5B5]">{s.targetUrl}</span>
    )},
    { key: 'status', header: 'Status', render: (s: ScanSummary) => <StatusBadge status={s.status} /> },
    { key: 'findings', header: 'Findings', render: (s: ScanSummary) => (
      <div className="flex items-center gap-2 font-mono text-xs">
        {s.vulnerabilityCounts.critical > 0 && (
          <span className="text-[#EF4444]">C:{s.vulnerabilityCounts.critical}</span>
        )}
        {s.vulnerabilityCounts.high > 0 && (
          <span className="text-[#F97316]">H:{s.vulnerabilityCounts.high}</span>
        )}
        {s.vulnerabilityCounts.medium > 0 && (
          <span className="text-[#EAB308]">M:{s.vulnerabilityCounts.medium}</span>
        )}
        {s.vulnerabilityCounts.low > 0 && (
          <span className="text-[#22C55E]">L:{s.vulnerabilityCounts.low}</span>
        )}
        {Object.values(s.vulnerabilityCounts).every((v) => v === 0) && (
          <span className="text-[#777777]">—</span>
        )}
      </div>
    )},
    { key: 'startedAt', header: 'Started', render: (s: ScanSummary) => (
      <span className="font-mono text-xs text-[#777777]">
        {new Date(s.startedAt).toLocaleString()}
      </span>
    )},
    { key: 'actions', header: '', render: (s: ScanSummary) => (
      <div className="flex items-center gap-2">
        <Link
          to={`/scans/${s.id}`}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-[#292929] bg-[#191919] px-3 py-1.5 text-xs font-medium text-[#FFFFFF] transition hover:border-[#FFFFFF]/40"
        >
          <Eye className="h-3 w-3" /> Details
        </Link>
        {(s.status === 'running' || s.status === 'queued') && (
          <Link
            to={`/scans/${s.id}/monitor`}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-[#EAB308]/40 bg-[#EAB308]/10 px-3 py-1.5 text-xs font-medium text-[#EAB308] transition hover:bg-[#EAB308]/20"
          >
            <Activity className="h-3 w-3" /> Monitor
          </Link>
        )}
      </div>
    )},
  ];

  return (
    <div className="px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#777777]">01 / SCAN CENTER</span>
          <h1 className="mt-1 font-display text-2xl font-black text-[#FFFFFF]">Scan Center</h1>
          <p className="mt-1 text-sm text-[#B5B5B5]">All backend scan executions retrieved from the API.</p>
        </div>
        <Link
          to="/scans/new"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#FFFFFF] px-5 py-2.5 font-display text-sm font-bold uppercase tracking-wider text-[#050505] transition hover:bg-[#E5E5E5]"
        >
          <Plus className="h-4 w-4" /> New Scan
        </Link>
      </div>

      {loading && <LoadingState label="Fetching scans from backend..." />}
      {error && !loading && (
        <ErrorState
          message={error}
          onRetry={reload}
        />
      )}
      {!loading && !error && scans && scans.length === 0 && (
        <EmptyState
          title="No Scans Found"
          description="No scan executions have been returned by the backend API. Configure the backend in Settings and launch a new scan."
          action={
            <Link
              to="/scans/new"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#FFFFFF] px-5 py-2.5 font-display text-sm font-bold uppercase tracking-wider text-[#050505]"
            >
              <Plus className="h-4 w-4" /> New Scan
            </Link>
          }
        />
      )}
      {!loading && !error && scans && scans.length > 0 && (
        <DataTable
          data={scans}
          columns={columns}
          rowKey={(s) => s.id}
          mobileCardRender={(s: ScanSummary) => (
            <div className="space-y-2 p-4">
              <div className="flex items-start justify-between gap-3">
                <Link to={`/scans/${s.id}`} className="font-medium text-[#FFFFFF] hover:underline">
                  {s.name}
                </Link>
                <StatusBadge status={s.status} />
              </div>
              <p className="font-mono text-xs text-[#B5B5B5]">{s.targetUrl}</p>
              <p className="font-mono text-xs text-[#777777]">{new Date(s.startedAt).toLocaleString()}</p>
              <div className="flex gap-2 pt-1">
                <Link
                  to={`/scans/${s.id}`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded border border-[#292929] bg-[#191919] px-3 text-xs font-medium text-[#FFFFFF]"
                >
                  <Eye className="h-3 w-3" /> Details
                </Link>
                {(s.status === 'running' || s.status === 'queued') && (
                  <Link
                    to={`/scans/${s.id}/monitor`}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded border border-[#EAB308]/40 bg-[#EAB308]/10 px-3 text-xs font-medium text-[#EAB308]"
                  >
                    <Activity className="h-3 w-3" /> Monitor
                  </Link>
                )}
              </div>
            </div>
          )}
        />
      )}
    </div>
  );
}
