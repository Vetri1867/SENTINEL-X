import { Link } from 'react-router-dom';
import { ArrowLeft, Globe, Layers, FileCode2, Lock } from 'lucide-react';
import { DataTable, type DataColumn } from '@/components/ui/DataTable';
import { EmptyState, IntegrationPendingState, LoadingState } from '@/components/ui/StateViews';
import { useSentinelQuery } from '@/hooks/useSentinelApi';
import { sentinelApi } from '@/services/apiAdapter';
import type { DiscoveredEndpoint } from '@/types/sentinel';

export function AssetsPage() {
  const { data: endpoints, loading, error } = useSentinelQuery(
    () => sentinelApi.getEndpoints(),
    [],
  );

  if (loading) return <LoadingState label="Loading asset inventory from backend..." />;
  if (error) {
    return (
      <IntegrationPendingState
        feature="Asset Inventory"
        description={error}
        expectedContract="GET /api/endpoints"
      />
    );
  }

  const allEndpoints = endpoints ?? [];

  const columns: DataColumn<DiscoveredEndpoint>[] = [
    {
      key: 'path',
      header: 'Endpoint',
      sortValue: (row) => row.path,
      render: (row) => (
        <div className="min-w-0">
          <div className="flex items-center gap-2 font-mono text-[11px] text-[#777777]">
            <span className="text-[#FFFFFF]">{row.methods[0] ?? 'GET'}</span>
            <span className="truncate max-w-xs">{row.path}</span>
          </div>
          <p className="mt-0.5 text-xs text-[#B5B5B5] truncate">URL: {row.fullUrl}</p>
        </div>
      ),
    },
    {
      key: 'contentType',
      header: 'Type',
      sortValue: (row) => row.contentType ?? '',
      render: (row) => (
        <span className="rounded border border-[#292929] bg-[#050505] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#B5B5B5]">
          {row.contentType ?? 'Unknown'}
        </span>
      ),
    },
    {
      key: 'authRequired',
      header: 'Auth',
      sortValue: (row) => (row.authRequired ? 1 : 0),
      render: (row) => (
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px]">
          {row.authRequired ? (
            <span className="text-[#F97316]">
              <Lock className="h-3 w-3" /> Required
            </span>
          ) : (
            <span className="text-[#22C55E]">
              <Globe className="h-3 w-3" /> Public
            </span>
          )}
        </span>
      ),
    },
    {
      key: 'parameters',
      header: 'Parameters',
      sortValue: (row) => row.parameters.length,
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.parameters.slice(0, 3).map((p) => (
            <span key={p.name} className="rounded border border-[#292929] bg-[#050505] px-2 py-0.5 font-mono text-xs text-[#FFFFFF]">
              {p.name}
            </span>
          ))}
          {row.parameters.length > 3 && (
            <span className="rounded border border-[#292929] bg-[#050505] px-2 py-0.5 font-mono text-xs text-[#777777]">
              +{row.parameters.length - 3}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'riskLevel',
      header: 'Risk Level',
      sortValue: (row) => {
        const order: Record<string, number> = { critical: 4, high: 3, medium: 2, low: 1, info: 0 };
        return order[row.riskLevel ?? 'info'] ?? 0;
      },
      render: (row) => {
        const colors: Record<string, string> = {
          critical: '#EF4444',
          high: '#F97316',
          medium: '#EAB308',
          low: '#22C55E',
          info: '#60A5FA',
        };
        const color = colors[row.riskLevel ?? 'info'] ?? '#777777';
        return (
          <span
            className="inline-flex items-center gap-1.5 rounded border px-2 py-1 font-mono text-[10px] uppercase tracking-wider"
            style={{ borderColor: `${color}40`, backgroundColor: `${color}10`, color }}
          >
            {(row.riskLevel ?? 'info').toUpperCase()}
          </span>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <Link
          to={`/attack-surface/${row.id}`}
          className="inline-flex items-center gap-1.5 font-mono text-xs text-[#777777] hover:text-[#FFFFFF]"
        >
          <Layers className="h-3.5 w-3.5" />
          Detail
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#777777] transition hover:text-[#FFFFFF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#292929] pb-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#777777]">
            ASSET INVENTORY · BACKEND TELEMETRY
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#FFFFFF]">
            Discovered Assets
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-[#777777]">
            {allEndpoints.length} endpoints discovered
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-[#292929] bg-[#111111] p-4">
        <div className="grid gap-4 md:grid-cols-4">
          {(['rest', 'graphql', 'webhook', 'static'] as const).map((type) => {
            // Map contentType to simple categories
            const count = allEndpoints.filter((e) => {
              const ct = (e.contentType ?? '').toLowerCase();
              if (type === 'rest') return ct.includes('json') || ct.includes('api');
              if (type === 'graphql') return ct.includes('graphql');
              if (type === 'webhook') return ct.includes('webhook') || ct.includes('callback');
              return !ct.includes('json') && !ct.includes('api') && !ct.includes('graphql') && !ct.includes('webhook') && !ct.includes('callback');
            }).length;
            const icons = { rest: Globe, graphql: Layers, webhook: FileCode2, static: Lock };
            const Icon = icons[type];
            return (
              <div key={type} className="flex items-center gap-3 rounded-lg border border-[#292929] bg-[#050505] p-4">
                <Icon className="h-5 w-5 text-[#777777]" />
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#777777]">
                    {type.toUpperCase()}
                  </p>
                  <p className="font-display text-xl font-bold text-[#FFFFFF]">{count}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {allEndpoints.length === 0 ? (
        <EmptyState
          title="No Assets Discovered"
          description="No endpoints have been returned by the backend API. Run a scan to populate the asset inventory."
          action={
            <Link
              to="/scans/new"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#FFFFFF] px-5 py-2.5 font-display text-sm font-bold uppercase tracking-wider text-[#050505]"
            >
              Start New Scan
            </Link>
          }
        />
      ) : (
        <DataTable
          data={allEndpoints}
          columns={columns}
          rowKey={(row) => row.id}
          emptyTitle="No endpoints"
          emptyDescription="No endpoints match the current criteria."
        />
      )}
    </div>
  );
}