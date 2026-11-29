import { useState } from 'react';
import { Search } from 'lucide-react';
import { EmptyState, IntegrationPendingState, LoadingState } from '@/components/ui/StateViews';
import { useSentinelQuery } from '@/hooks/useSentinelApi';
import { sentinelApi } from '@/services/apiAdapter';
import { EvidenceViewer } from '@/components/security/EvidenceViewer';

export function HttpInspectorPage() {
  const { data: transactions, loading, error } = useSentinelQuery(
    () => sentinelApi.getHttpTransactions(),
    [],
  );

  const [query, setQuery] = useState('');

  const filtered = transactions?.filter((tx) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      tx.endpoint.toLowerCase().includes(q) ||
      tx.method.toLowerCase().includes(q) ||
      tx.requestBody.toLowerCase().includes(q) ||
      tx.responseBody.toLowerCase().includes(q) ||
      tx.statusCode.toString().includes(q)
    );
  }) ?? [];

  if (loading) return <LoadingState label="Loading HTTP transactions from backend..." />;
  if (error) {
    return (
      <IntegrationPendingState
        feature="HTTP Inspector"
        description={error}
        expectedContract="GET /api/http-inspector"
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#292929] pb-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#777777]">
            HTTP INSPECTOR · BACKEND TELEMETRY
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#FFFFFF]">
            HTTP Request / Response Inspector
          </h1>
        </div>
        <span className="font-mono text-xs text-[#777777]">
          Showing {filtered.length} of {transactions?.length ?? 0} transactions
        </span>
      </div>

      {/* Search Filter */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#292929] bg-[#111111] p-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by endpoint, method, status code, or body content..."
            aria-label="Filter HTTP transactions"
            className="w-full rounded-md border border-[#292929] bg-[#050505] py-2 pl-9 pr-3 font-mono text-xs text-[#FFFFFF] placeholder:text-[#777777]/60 focus:border-[#FFFFFF] focus:outline-none"
          />
        </div>
      </div>

      {/* Transactions List */}
      {filtered.length === 0 ? (
        <EmptyState
          title={transactions?.length ? 'No transactions match filter' : 'No HTTP Transactions'}
          description={
            transactions?.length
              ? 'Clear or broaden your search filter to inspect all captured transactions.'
              : 'No HTTP transactions have been returned by the backend API. Run a scan to capture request/response evidence.'
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((tx) => (
            <div
              key={tx.id}
              className="rounded-xl border border-[#292929] bg-[#111111] overflow-hidden"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#292929] bg-[#050505] px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-[#777777]">{tx.id}</span>
                  <span
                    className={`rounded bg-[#191919] px-2 py-0.5 font-mono text-xs font-semibold text-[#FFFFFF] ${
                      tx.method === 'GET' ? 'text-[#60A5FA]' :
                      tx.method === 'POST' ? 'text-[#22C55E]' :
                      tx.method === 'PUT' ? 'text-[#F97316]' :
                      tx.method === 'PATCH' ? 'text-[#EAB308]' :
                      tx.method === 'DELETE' ? 'text-[#EF4444]' : ''
                    }`}
                  >
                    {tx.method}
                  </span>
                  <code className="truncate max-w-xs font-mono text-xs text-[#B5B5B5]">{tx.endpoint}</code>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`font-mono text-xs font-semibold ${
                      tx.statusCode >= 200 && tx.statusCode < 300 ? 'text-[#22C55E]' :
                      tx.statusCode >= 300 && tx.statusCode < 400 ? 'text-[#60A5FA]' :
                      tx.statusCode >= 400 && tx.statusCode < 500 ? 'text-[#F97316]' :
                      'text-[#EF4444]'
                    }`}
                  >
                    {tx.statusCode}
                  </span>
                  <span className="font-mono text-[10px] text-[#777777]">
                    {new Date(tx.capturedAt).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="p-4 space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <EvidenceViewer
                    title="Request Headers"
                    badge="REQUEST"
                    content={JSON.stringify(tx.requestHeaders, null, 2)}
                  />
                  <EvidenceViewer
                    title="Response Headers"
                    badge="RESPONSE"
                    content={JSON.stringify(tx.responseHeaders, null, 2)}
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <EvidenceViewer
                    title="Request Body"
                    badge={tx.method}
                    content={tx.requestBody || '(empty)'}
                  />
                  <EvidenceViewer
                    title="Response Body"
                    badge={`HTTP ${tx.statusCode}`}
                    content={tx.responseBody || '(empty)'}
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2 border-t border-[#292929] pt-4">
                  <EvidenceViewer
                    title="Raw Request"
                    badge="RAW"
                    content={tx.rawRequest || '(empty)'}
                  />
                  <EvidenceViewer
                    title="Raw Response"
                    badge="RAW"
                    content={tx.rawResponse || '(empty)'}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}