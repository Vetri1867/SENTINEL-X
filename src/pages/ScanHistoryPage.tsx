import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Search } from 'lucide-react';
import { ScanStatusBadge } from '@/components/security/SeverityBadge';
import { DataTable, type DataColumn } from '@/components/ui/DataTable';
import { Modal } from '@/components/ui/Modal';
import { ErrorState, LoadingState } from '@/components/ui/StateViews';
import { useSentinelQuery } from '@/hooks/useSentinelApi';
import { sentinelApi } from '@/services/apiAdapter';
import type { ScanStatus, ScanSummary } from '@/types/sentinel';

export function ScanHistoryPage() {
  const { data: scans, loading, error, reload } = useSentinelQuery(
    () => sentinelApi.getScans(),
    [],
  );

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ScanStatus>('ALL');
  const [selectedScan, setSelectedScan] = useState<ScanSummary | null>(null);

  const filtered = useMemo(() => {
    if (!scans) return [];
    const q = query.trim().toLowerCase();
    return scans.filter((scan) => {
      if (
        q &&
        !scan.name.toLowerCase().includes(q) &&
        !scan.targetUrl.toLowerCase().includes(q) &&
        !scan.id.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (statusFilter !== 'ALL' && scan.status !== statusFilter) return false;
      return true;
    });
  }, [query, scans, statusFilter]);

  if (loading) return <LoadingState label="Loading scan history (demo)..." />;
  if (error || !scans) {
    return (
      <ErrorState
        message={error ?? 'Failed to load scan history.'}
        onRetry={reload}
      />
    );
  }

  const columns: DataColumn<ScanSummary>[] = [
    {
      key: 'name',
      header: 'Scan Name',
      sortValue: (row) => row.name,
      render: (row) => (
        <div>
          <span className="font-mono text-[11px] text-[#B5B5B5]">{row.id}</span>
          <p className="font-display text-sm font-semibold text-[#FFFFFF]">
            {row.name}
          </p>
        </div>
      ),
    },
    {
      key: 'target',
      header: 'Target',
      sortValue: (row) => row.targetUrl,
      render: (row) => (
        <span className="font-mono text-xs text-[#B5B5B5]">{row.targetUrl}</span>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      sortValue: (row) => new Date(row.startedAt).getTime(),
      render: (row) => (
        <span className="font-mono text-xs text-[#B5B5B5]">
          {new Date(row.startedAt).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (row) => row.status,
      render: (row) => <ScanStatusBadge status={row.status} />,
    },
    {
      key: 'counts',
      header: 'Findings (C/H/M/L)',
      sortValue: (row) =>
        row.vulnerabilityCounts.critical * 100 + row.vulnerabilityCounts.high,
      render: (row) => (
        <div className="flex items-center gap-1 font-mono text-[11px]">
          <span className="rounded bg-[#EF4444]/15 px-1.5 py-0.5 text-[#EF4444]">
            {row.vulnerabilityCounts.critical}
          </span>
          <span className="rounded bg-[#F97316]/15 px-1.5 py-0.5 text-[#F97316]">
            {row.vulnerabilityCounts.high}
          </span>
          <span className="rounded bg-[#EAB308]/15 px-1.5 py-0.5 text-[#EAB308]">
            {row.vulnerabilityCounts.medium}
          </span>
          <span className="rounded bg-[#22C55E]/15 px-1.5 py-0.5 text-[#22C55E]">
            {row.vulnerabilityCounts.low}
          </span>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Details',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedScan(row);
          }}
          className="inline-flex items-center gap-1.5 rounded border border-[#292929] bg-[#050505] px-2.5 py-1 font-mono text-[11px] text-[#FFFFFF] transition hover:border-[#FFFFFF]/40"
        >
          <Eye className="h-3 w-3" />
          View Details
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#292929] pb-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#B5B5B5]">
            EXECUTION LEDGER · DEMO TELEMETRY
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#FFFFFF]">
            Scan History
          </h1>
        </div>
        <Link
          to="/app/scans/new"
          className="rounded-md bg-[#FFFFFF] px-4 py-2 font-display text-xs font-semibold uppercase tracking-wider text-[#050505]"
        >
          New Demo Scan
        </Link>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-[#292929] bg-[#111111] p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B5B5B5]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by scan name, ID, or target URL..."
            aria-label="Search scan history"
            className="w-full rounded-md border border-[#292929] bg-[#050505] py-2 pl-9 pr-3 font-mono text-xs text-[#FFFFFF] placeholder:text-[#B5B5B5]/60 focus:border-[#FFFFFF] focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'ALL' | ScanStatus)}
          aria-label="Filter by scan status"
          className="rounded-md border border-[#292929] bg-[#050505] px-3 py-2 font-mono text-xs text-[#FFFFFF]"
        >
          <option value="ALL">All Statuses</option>
          <option value="completed">Completed</option>
          <option value="running">Running</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        rowKey={(row) => row.id}
        onRowClick={(row) => setSelectedScan(row)}
        emptyTitle="No scan runs match your filters"
        emptyDescription="Clear the filter criteria to view all recorded demonstration scans."
      />

      <Modal
        open={Boolean(selectedScan)}
        onClose={() => setSelectedScan(null)}
        title={selectedScan?.name ?? 'Scan Details'}
        subtitle={
          selectedScan
            ? `${selectedScan.id} · ${(selectedScan.profile ?? 'standard').toUpperCase()} PROFILE`
            : undefined
        }
      >
        {selectedScan && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-[#292929] bg-[#050505] p-3">
                <span className="font-mono text-[10px] uppercase text-[#B5B5B5]">
                  Status
                </span>
                <div className="mt-1.5">
                  <ScanStatusBadge status={selectedScan.status} />
                </div>
              </div>
              <div className="rounded-lg border border-[#292929] bg-[#050505] p-3">
                <span className="font-mono text-[10px] uppercase text-[#B5B5B5]">
                  Endpoints
                </span>
                <p className="mt-1 font-display text-xl font-bold text-[#FFFFFF]">
                  {selectedScan.endpointsDiscovered}
                </p>
              </div>
              <div className="rounded-lg border border-[#292929] bg-[#050505] p-3">
                <span className="font-mono text-[10px] uppercase text-[#B5B5B5]">
                  Requests
                </span>
                <p className="mt-1 font-display text-xl font-bold text-[#FFFFFF]">
                  {(selectedScan.requestsSent ?? 0).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-[#292929] bg-[#050505] p-4 font-mono text-xs text-[#B5B5B5]">
              <p>
                <span className="text-[#FFFFFF]">Target:</span> {selectedScan.targetUrl}
              </p>
              <p className="mt-1">
                <span className="text-[#FFFFFF]">Started:</span>{' '}
                {new Date(selectedScan.startedAt).toLocaleString()}
              </p>
              {selectedScan.completedAt && (
                <p className="mt-1">
                  <span className="text-[#FFFFFF]">Completed:</span>{' '}
                  {new Date(selectedScan.completedAt).toLocaleString()}
                </p>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-3 border-t border-[#292929] pt-4">
              <Link
                to="/app/vulnerabilities"
                className="rounded-md border border-[#292929] bg-[#191919] px-4 py-2 font-mono text-xs text-[#FFFFFF]"
              >
                Inspect Findings
              </Link>
              <Link
                to="/app/reports"
                className="rounded-md bg-[#FFFFFF] px-4 py-2 font-display text-xs font-semibold uppercase tracking-wider text-[#050505]"
              >
                View Reports
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
