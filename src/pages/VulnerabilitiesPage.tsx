import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import {
  FindingStatusBadge,
  SeverityBadge,
} from '@/components/security/SeverityBadge';
import { DataTable, type DataColumn } from '@/components/ui/DataTable';
import { ErrorState, LoadingState } from '@/components/ui/StateViews';
import { useSentinelQuery } from '@/hooks/useSentinelApi';
import { sentinelApi } from '@/services/apiAdapter';
import type {
  FindingStatus,
  Severity,
  VulnerabilityFinding,
} from '@/types/sentinel';

const SEVERITY_ORDER: Record<Severity, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
  info: 0,
};

export function VulnerabilitiesPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';

  const setQuery = (next: string) => {
    setSearchParams(next ? { q: next } : {}, { replace: true });
  };

  const { data: findings, loading, error, reload } = useSentinelQuery(
    () => sentinelApi.getFindings(),
    [],
  );

  const [severityFilter, setSeverityFilter] = useState<'ALL' | Severity>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | FindingStatus>('ALL');

  const filtered = useMemo(() => {
    if (!findings) return [];
    const q = query.trim().toLowerCase();
    return findings.filter((item) => {
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.id.toLowerCase().includes(q) &&
        !item.cwe?.toLowerCase().includes(q) &&
        !item.affectedUrl.toLowerCase().includes(q) &&
        !item.parameter.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (severityFilter !== 'ALL' && item.severity !== severityFilter) return false;
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
      return true;
    });
  }, [findings, query, severityFilter, statusFilter]);

  if (loading) return <LoadingState label="Loading vulnerability queue (demo)..." />;
  if (error || !findings) {
    return (
      <ErrorState
        message={error ?? 'Failed to load vulnerabilities.'}
        onRetry={reload}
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
          <div className="flex items-center gap-2 font-mono text-[11px] text-[#B5B5B5]">
            <span>{row.id}</span>
            <span>·</span>
            <span>{row.cwe}</span>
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
      sortValue: (row) => SEVERITY_ORDER[row.severity],
      render: (row) => <SeverityBadge severity={row.severity} />,
    },
    {
      key: 'url',
      header: 'Affected URL',
      sortValue: (row) => row.affectedUrl,
      render: (row) => (
        <div className="max-w-xs truncate font-mono text-xs text-[#B5B5B5]">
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
      key: 'discoveredAt',
      header: 'Discovered',
      sortValue: (row) => new Date(row.discoveredAt).getTime(),
      render: (row) => (
        <span className="font-mono text-xs text-[#B5B5B5]">
          {new Date(row.discoveredAt).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (row) => row.status,
      render: (row) => <FindingStatusBadge status={row.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#292929] pb-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#B5B5B5]">
            VULNERABILITY TRIAGE · DEMO TELEMETRY
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#FFFFFF]">
            Discovered Vulnerabilities
          </h1>
        </div>
        <span className="font-mono text-xs text-[#B5B5B5]">
          {filtered.length} of {findings.length} demo findings
        </span>
      </div>

      {/* Search & Filter Controls */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#292929] bg-[#111111] p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B5B5B5]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search finding name, ID, CWE, URL, or parameter..."
            aria-label="Search vulnerabilities"
            className="w-full rounded-md border border-[#292929] bg-[#050505] py-2 pl-9 pr-3 font-mono text-xs text-[#FFFFFF] placeholder:text-[#B5B5B5]/60 focus:border-[#FFFFFF] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['ALL', 'critical', 'high', 'medium', 'low'] as const).map((sev) => (
            <button
              key={sev}
              type="button"
              onClick={() => setSeverityFilter(sev)}
              className={`rounded-md border px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider transition ${
                severityFilter === sev
                  ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#050505]'
                  : 'border-[#292929] bg-[#050505] text-[#B5B5B5] hover:text-[#FFFFFF]'
              }`}
            >
              {sev}
            </button>
          ))}

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | FindingStatus)}
            aria-label="Filter by finding status"
            className="rounded-md border border-[#292929] bg-[#050505] px-3 py-1.5 font-mono text-xs text-[#FFFFFF] focus:border-[#FFFFFF] focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="open">Open</option>
            <option value="triaged">Triaged</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="false_positive">False Positive</option>
          </select>
        </div>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        rowKey={(row) => row.id}
        onRowClick={(row) => navigate(`/app/vulnerabilities/${row.id}`)}
        emptyTitle="No vulnerabilities match your filters"
        emptyDescription="Reset the severity, status, or keyword filters to review all demo findings."
      />
    </div>
  );
}
