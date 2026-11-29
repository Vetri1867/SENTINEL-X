import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Lock, LockOpen } from 'lucide-react';
import { CopyButton } from '@/components/copy-button';
import { SeverityBadge } from '@/components/security/SeverityBadge';
import { EmptyState, ErrorState, IntegrationPendingState, LoadingState } from '@/components/ui/StateViews';
import { useSentinelQuery } from '@/hooks/useSentinelApi';
import { sentinelApi } from '@/services/apiAdapter';

export function AttackSurfaceEndpointPage() {
  const { endpointId = '' } = useParams();

  const { data: endpoint, loading, error, reload } = useSentinelQuery(
    () => sentinelApi.getEndpointById(endpointId),
    [endpointId],
  );

  if (loading) return <LoadingState label="Loading endpoint details from backend..." />;
  if (error || !endpoint) {
    return (
      <ErrorState
        message={error ?? `Endpoint "${endpointId}" not found in backend.`}
        onRetry={reload}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/attack-surface"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#777777] transition hover:text-[#FFFFFF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Attack Surface
        </Link>
      </div>

      {/* Endpoint Header */}
      <div className="rounded-xl border border-[#292929] bg-[#111111] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-xs text-[#777777]">{endpoint.id}</span>
              {endpoint.authRequired ? (
                <span className="inline-flex items-center gap-1 rounded border border-[#EAB308]/40 bg-[#EAB308]/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#EAB308]">
                  <Lock className="h-3 w-3" />
                  Auth Required
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded border border-[#22C55E]/40 bg-[#22C55E]/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#22C55E]">
                  <LockOpen className="h-3 w-3" />
                  Public
                </span>
              )}
              {endpoint.riskLevel && <SeverityBadge severity={endpoint.riskLevel} />}
            </div>

            <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#FFFFFF] sm:text-3xl">
              <code className="font-mono text-lg font-normal">{endpoint.path}</code>
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-[#292929] bg-[#050505] px-3.5 py-2.5">
              <span className="rounded bg-[#191919] px-2 py-0.5 font-mono text-xs font-semibold text-[#FFFFFF]">
                {endpoint.methods.join(', ')}
              </span>
              <code className="min-w-0 flex-1 truncate font-mono text-xs text-[#B5B5B5]">
                {endpoint.fullUrl}
              </code>
              <CopyButton
                value={endpoint.fullUrl}
                size="sm"
                className="shrink-0 border border-[#292929] bg-[#191919] text-[#777777]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={endpoint.fullUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#292929] bg-[#191919] px-3 py-2 text-xs font-medium text-[#FFFFFF] transition hover:border-[#FFFFFF]/40"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open in Browser
            </a>
          </div>
        </div>
      </div>

      {/* Endpoint Details Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#292929] bg-[#111111] p-5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#777777]">
            Status Code
          </span>
          <div className="mt-4">
            <span className="font-display text-3xl font-bold tabular-nums text-[#FFFFFF]">
              {endpoint.statusCode ?? '—'}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#292929] bg-[#111111] p-5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#777777]">
            Response Time
          </span>
          <div className="mt-4">
            <span className="font-display text-3xl font-bold tabular-nums text-[#FFFFFF]">
              {endpoint.responseTimeMs ?? '—'}ms
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#292929] bg-[#111111] p-5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#777777]">
            Content Type
          </span>
          <div className="mt-4">
            <span className="font-display text-3xl font-bold tabular-nums text-[#FFFFFF] text-sm">
              {endpoint.contentType ?? '—'}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#292929] bg-[#111111] p-5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#777777]">
            Findings
          </span>
          <div className="mt-4">
            <span className="font-display text-3xl font-bold tabular-nums text-[#EF4444]">
              {endpoint.findingsCount ?? 0}
            </span>
          </div>
        </div>
      </div>

      {/* Parameters */}
      <div className="rounded-xl border border-[#292929] bg-[#111111] p-6">
        <div className="mb-4 flex items-center justify-between border-b border-[#292929] pb-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#777777]">
              PROFILED PARAMETERS
            </p>
            <h2 className="mt-0.5 font-display text-lg font-semibold text-[#FFFFFF]">
              Input Vectors ({endpoint.parameters.length})
            </h2>
          </div>
          {endpoint.parameters.length === 0 && (
            <span className="font-mono text-xs text-[#777777]">No parameters profiled</span>
          )}
        </div>

        {endpoint.parameters.length > 0 ? (
          <div className="divide-y divide-[#292929]">
            {endpoint.parameters.map((param) => (
              <div
                key={`${param.location}-${param.name}`}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 font-mono text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="text-[#FFFFFF]">{param.name}</span>
                  <span className="rounded bg-[#191919] px-1.5 py-0.5 text-[10px] uppercase text-[#B5B5B5]">
                    {param.location}
                  </span>
                  {param.type && (
                    <span className="text-[11px] text-[#777777]">{param.type}</span>
                  )}
                </div>
                <span className="text-[10px] uppercase text-[#22C55E]">
                  {param.tested ? 'Tested' : 'Pending'}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No Parameters Profiled"
            description="This endpoint has no query, body, path, header, or cookie parameters identified by the scanner."
          />
        )}
      </div>

      {/* Forms */}
      {endpoint.forms && endpoint.forms.length > 0 && (
        <div className="rounded-xl border border-[#292929] bg-[#111111] p-6">
          <div className="mb-4 flex items-center justify-between border-b border-[#292929] pb-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#777777]">
                DISCOVERED FORMS
              </p>
              <h2 className="mt-0.5 font-display text-lg font-semibold text-[#FFFFFF]">
                HTML Forms ({endpoint.forms.length})
              </h2>
            </div>
          </div>

          <div className="divide-y divide-[#292929]">
            {endpoint.forms.map((form, idx) => (
              <div key={idx} className="px-4 py-3 font-mono text-xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="rounded bg-[#191919] px-2 py-0.5 text-xs font-semibold text-[#FFFFFF]">
                      {form.method}
                    </span>
                    <code className="text-[#B5B5B5]">{form.action}</code>
                  </div>
                  <span className="text-[#777777]">
                    {form.fields.length} fields: {form.fields.join(', ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Backend Integration Status */}
      <IntegrationPendingState
        feature="HTTP Inspector"
        description="Raw HTTP request/response evidence for this endpoint requires the /api/http-inspector endpoint."
        expectedContract="GET /api/http-inspector?endpointId={endpointId}"
      />
    </div>
  );
}