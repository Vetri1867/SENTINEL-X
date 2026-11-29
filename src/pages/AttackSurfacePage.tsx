import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, LockOpen, Search } from 'lucide-react';
import { CopyButton } from '@/components/copy-button';
import { SeverityBadge } from '@/components/security/SeverityBadge';
import { DataTable, type DataColumn } from '@/components/ui/DataTable';
import { Modal } from '@/components/ui/Modal';
import { ErrorState, LoadingState } from '@/components/ui/StateViews';
import { useSentinelQuery } from '@/hooks/useSentinelApi';
import { useToast } from '@/hooks/useToast';
import { sentinelApi } from '@/services/apiAdapter';
import type { DiscoveredEndpoint, HttpMethod, Severity } from '@/types/sentinel';

export function AttackSurfacePage() {
  const { pushToast } = useToast();
  const { data: endpoints, loading, error, reload } = useSentinelQuery(
    () => sentinelApi.getEndpoints(),
    [],
  );

  const [query, setQuery] = useState('');
  const [methodFilter, setMethodFilter] = useState<'ALL' | HttpMethod>('ALL');
  const [authFilter, setAuthFilter] = useState<'ALL' | 'AUTH' | 'PUBLIC'>('ALL');
  const [riskFilter, setRiskFilter] = useState<'ALL' | Severity>('ALL');
  const [selectedEndpoint, setSelectedEndpoint] =
    useState<DiscoveredEndpoint | null>(null);

  const filtered = useMemo(() => {
    if (!endpoints) return [];
    const q = query.trim().toLowerCase();
    return endpoints.filter((ep) => {
      if (
        q &&
        !ep.path.toLowerCase().includes(q) &&
        !ep.fullUrl.toLowerCase().includes(q) &&
        !ep.parameters.some((p) => p.name.toLowerCase().includes(q))
      ) {
        return false;
      }
      if (methodFilter !== 'ALL' && !ep.methods.includes(methodFilter)) {
        return false;
      }
      if (authFilter === 'AUTH' && !ep.authRequired) return false;
      if (authFilter === 'PUBLIC' && ep.authRequired) return false;
      if (riskFilter !== 'ALL' && ep.riskLevel !== riskFilter) return false;
      return true;
    });
  }, [authFilter, endpoints, methodFilter, query, riskFilter]);

  if (loading) return <LoadingState label="Mapping demo attack surface..." />;
  if (error || !endpoints) {
    return (
      <ErrorState
        message={error ?? 'Failed to load discovered endpoints.'}
        onRetry={reload}
      />
    );
  }

  const columns: DataColumn<DiscoveredEndpoint>[] = [
    {
      key: 'path',
      header: 'Endpoint',
      sortValue: (row) => row.path,
      render: (row) => (
        <div className="min-w-0">
          <p className="font-mono text-xs font-medium text-[#FFFFFF]">{row.path}</p>
          <p className="mt-0.5 truncate font-mono text-[11px] text-[#B5B5B5]">
            {row.fullUrl}
          </p>
        </div>
      ),
    },
    {
      key: 'methods',
      header: 'Methods',
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.methods.map((m) => (
            <span
              key={m}
              className="rounded border border-[#292929] bg-[#050505] px-1.5 py-0.5 font-mono text-[10px] text-[#FFFFFF]"
            >
              {m}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: 'params',
      header: 'Params',
      sortValue: (row) => row.parameters.length,
      render: (row) => (
        <span className="font-mono text-xs tabular-nums text-[#B5B5B5]">
          {row.parameters.length} vectors
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (row) => row.statusCode ?? 0,
      render: (row) => (
        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#FFFFFF]">
          {row.statusCode ?? '—'}
          {row.authRequired ? (
            <Lock className="h-3 w-3 text-[#B5B5B5]" aria-label="Auth required" />
          ) : (
            <LockOpen className="h-3 w-3 text-[#EAB308]" aria-label="Public endpoint" />
          )}
        </span>
      ),
    },
    {
      key: 'risk',
      header: 'Exposure',
      sortValue: (row) => row.findingsCount ?? 0,
      render: (row) => <SeverityBadge severity={row.riskLevel ?? 'info'} />,
    },
    {
      key: 'latency',
      header: 'Latency',
      align: 'right',
      sortValue: (row) => row.responseTimeMs ?? 0,
      render: (row) => (
        <span className="font-mono text-xs tabular-nums text-[#B5B5B5]">
          {row.responseTimeMs ?? '—'}ms
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#292929] pb-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#B5B5B5]">
            SURFACE INVENTORY · DEMO TELEMETRY
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#FFFFFF]">
            Discovered Attack Surface
          </h1>
        </div>
        <span className="font-mono text-xs text-[#B5B5B5]">
          Showing {filtered.length} of {endpoints.length} endpoints
        </span>
      </div>

      {/* Filters Toolbar */}
      <div className="grid gap-3 rounded-xl border border-[#292929] bg-[#111111] p-4 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B5B5B5]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by route path, URL, or parameter..."
            aria-label="Filter discovered endpoints"
            className="w-full rounded-md border border-[#292929] bg-[#050505] py-2 pl-9 pr-3 font-mono text-xs text-[#FFFFFF] placeholder:text-[#B5B5B5]/60 focus:border-[#FFFFFF] focus:outline-none"
          />
        </div>

        <select
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value as 'ALL' | HttpMethod)}
          aria-label="Filter by HTTP method"
          className="rounded-md border border-[#292929] bg-[#050505] px-3 py-2 font-mono text-xs text-[#FFFFFF] focus:border-[#FFFFFF] focus:outline-none md:col-span-2"
        >
          <option value="ALL">All Methods</option>
          <option value="GET">GET</option>
          <option value="POST">POST</option>
          <option value="PATCH">PATCH</option>
          <option value="OPTIONS">OPTIONS</option>
        </select>

        <select
          value={authFilter}
          onChange={(e) =>
            setAuthFilter(e.target.value as 'ALL' | 'AUTH' | 'PUBLIC')
          }
          aria-label="Filter by authentication requirement"
          className="rounded-md border border-[#292929] bg-[#050505] px-3 py-2 font-mono text-xs text-[#FFFFFF] focus:border-[#FFFFFF] focus:outline-none md:col-span-2"
        >
          <option value="ALL">All Access</option>
          <option value="AUTH">Auth Required</option>
          <option value="PUBLIC">Public Surface</option>
        </select>

        <select
          value={riskFilter}
          onChange={(e) => setRiskFilter(e.target.value as 'ALL' | Severity)}
          aria-label="Filter by risk level"
          className="rounded-md border border-[#292929] bg-[#050505] px-3 py-2 font-mono text-xs text-[#FFFFFF] focus:border-[#FFFFFF] focus:outline-none md:col-span-3"
        >
          <option value="ALL">All Risk Tiers</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        rowKey={(row) => row.id}
        onRowClick={(row) => setSelectedEndpoint(row)}
        emptyTitle="No endpoints match current filters"
        emptyDescription="Clear or broaden your search and method filters to inspect the full demo inventory."
      />

      {/* Endpoint Detail Modal */}
      <Modal
        open={Boolean(selectedEndpoint)}
        onClose={() => setSelectedEndpoint(null)}
        title={selectedEndpoint?.path ?? 'Endpoint Detail'}
        subtitle={
          selectedEndpoint
            ? `${selectedEndpoint.id} · ${selectedEndpoint.contentType}`
            : undefined
        }
      >
        {selectedEndpoint && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3 rounded-lg border border-[#292929] bg-[#050505] p-3">
              <code className="truncate font-mono text-xs text-[#FFFFFF]">
                {selectedEndpoint.fullUrl}
              </code>
              <CopyButton
                value={selectedEndpoint.fullUrl}
                size="sm"
                className="shrink-0 border border-[#292929] bg-[#111111] text-[#B5B5B5]"
                onClick={() =>
                  pushToast({
                    variant: 'info',
                    title: 'URL copied',
                    description: selectedEndpoint.fullUrl,
                  })
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg border border-[#292929] bg-[#050505] p-3">
                <span className="font-mono text-[10px] uppercase text-[#B5B5B5]">
                  Status
                </span>
                <p className="mt-1 font-mono text-sm font-semibold text-[#FFFFFF]">
                  HTTP {selectedEndpoint.statusCode}
                </p>
              </div>
              <div className="rounded-lg border border-[#292929] bg-[#050505] p-3">
                <span className="font-mono text-[10px] uppercase text-[#B5B5B5]">
                  Auth
                </span>
                <p className="mt-1 font-mono text-sm font-semibold text-[#FFFFFF]">
                  {selectedEndpoint.authRequired ? 'Required' : 'Public'}
                </p>
              </div>
              <div className="rounded-lg border border-[#292929] bg-[#050505] p-3">
                <span className="font-mono text-[10px] uppercase text-[#B5B5B5]">
                  Latency
                </span>
                <p className="mt-1 font-mono text-sm font-semibold text-[#FFFFFF]">
                  {selectedEndpoint.responseTimeMs}ms
                </p>
              </div>
              <div className="rounded-lg border border-[#292929] bg-[#050505] p-3">
                <span className="font-mono text-[10px] uppercase text-[#B5B5B5]">
                  Findings
                </span>
                <p className="mt-1 font-mono text-sm font-semibold text-[#EF4444]">
                  {selectedEndpoint.findingsCount}
                </p>
              </div>
            </div>

            <div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-[#B5B5B5]">
                Profiled Parameters ({selectedEndpoint.parameters.length})
              </h3>
              <div className="mt-2 divide-y divide-[#292929] rounded-lg border border-[#292929] bg-[#050505]">
                {selectedEndpoint.parameters.map((param) => (
                  <div
                    key={`${param.location}-${param.name}`}
                    className="flex items-center justify-between px-4 py-2.5 font-mono text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-[#FFFFFF]">{param.name}</span>
                      <span className="rounded bg-[#191919] px-1.5 py-0.5 text-[10px] uppercase text-[#B5B5B5]">
                        {param.location}
                      </span>
                      <span className="text-[11px] text-[#B5B5B5]">{param.type}</span>
                    </div>
                    <span className="text-[10px] uppercase text-[#22C55E]">
                      {param.tested ? 'Tested' : 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end border-t border-[#292929] pt-4">
              <Link
                to={`/app/vulnerabilities?q=${encodeURIComponent(selectedEndpoint.path)}`}
                className="rounded-md bg-[#FFFFFF] px-4 py-2 font-display text-xs font-semibold uppercase tracking-wider text-[#050505]"
              >
                View Related Findings →
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
