import { ShieldCheck, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { EmptyState, IntegrationPendingState, LoadingState } from '@/components/ui/StateViews';
import { useSentinelQuery } from '@/hooks/useSentinelApi';
import { sentinelApi } from '@/services/apiAdapter';
import type { SecurityHeaderCheck } from '@/types/sentinel';

const CATEGORY_LABELS: Record<SecurityHeaderCheck['category'], string> = {
  https: 'HTTPS / TLS',
  headers: 'Security Headers',
  cookies: 'Cookie Security',
};

const STATUS_CONFIG = {
  pass: { label: 'Pass', color: '#22C55E', icon: CheckCircle2 },
  warning: { label: 'Warning', color: '#EAB308', icon: AlertTriangle },
  fail: { label: 'Fail', color: '#EF4444', icon: XCircle },
  not_checked: { label: 'Not Checked', color: '#777777', icon: ShieldCheck },
} as const;

export function SecurityAnalysisPage() {
  const { data: checks, loading, error } = useSentinelQuery(
    () => sentinelApi.getSecurityChecks(),
    [],
  );

  if (loading) return <LoadingState label="Loading security analysis from backend..." />;
  if (error) {
    return (
      <IntegrationPendingState
        feature="Security Configuration Analysis"
        description={error}
        expectedContract="GET /api/security-analysis"
      />
    );
  }

  if (!checks || checks.length === 0) {
    return (
      <EmptyState
        title="No Security Checks Available"
        description="No security configuration checks have been returned by the backend API. Run a scan with security analysis enabled."
      />
    );
  }

  const byCategory = checks.reduce(
    (acc, check) => {
      if (!acc[check.category]) acc[check.category] = [];
      acc[check.category].push(check);
      return acc;
    },
    {} as Record<string, SecurityHeaderCheck[]>,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#292929] pb-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#777777]">
            SECURITY ANALYSIS · BACKEND TELEMETRY
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#FFFFFF]">
            Security Configuration Analysis
          </h1>
        </div>
        <span className="font-mono text-xs text-[#777777]">
          {checks.length} checks across {Object.keys(byCategory).length} categories
        </span>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-4">
        {(['pass', 'warning', 'fail', 'not_checked'] as const).map((status) => {
          const count = checks.filter((c) => c.status === status).length;
          const cfg = STATUS_CONFIG[status];
          const Icon = cfg.icon;
          return (
            <div key={status} className="rounded-xl border border-[#292929] bg-[#111111] p-5">
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4" style={{ color: cfg.color }} />
                <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: cfg.color }}>
                  {cfg.label}
                </span>
              </div>
              <div className="mt-4">
                <span className="font-display text-3xl font-bold tabular-nums text-[#FFFFFF]">
                  {count}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Checks by Category */}
      <div className="space-y-6">
        {(Object.entries(byCategory) as [string, SecurityHeaderCheck[]][]).map(([category, items]) => (
          <div key={category} className="rounded-xl border border-[#292929] bg-[#111111] overflow-hidden">
            <div className="border-b border-[#292929] bg-[#050505] px-4 py-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#777777]" />
                <h2 className="font-display text-lg font-semibold text-[#FFFFFF]">
                  {CATEGORY_LABELS[category as SecurityHeaderCheck['category']] ?? category}
                </h2>
              </div>
            </div>

            <div className="divide-y divide-[#292929] p-4">
              {items.map((check) => {
                const cfg = STATUS_CONFIG[check.status];
                const Icon = cfg.icon;
                return (
                  <div
                    key={check.id}
                    className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon className="h-5 w-5 shrink-0" style={{ color: cfg.color }} />
                      <div className="min-w-0">
                        <h3 className="font-display text-sm font-medium text-[#FFFFFF] truncate">
                          {check.checkName}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#B5B5B5] truncate">{check.details}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span
                        className={`rounded border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider ${
                          check.status === 'pass'
                            ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#22C55E]'
                            : check.status === 'warning'
                              ? 'border-[#EAB308]/40 bg-[#EAB308]/10 text-[#EAB308]'
                              : check.status === 'fail'
                                ? 'border-[#EF4444]/40 bg-[#EF4444]/10 text-[#EF4444]'
                                : 'border-[#292929] bg-[#191919] text-[#777777]'
                        }`}
                      >
                        {cfg.label}
                      </span>
                      <div className="text-right min-w-[160px]">
                        <p className="font-mono text-xs text-[#B5B5B5]">Observed</p>
                        <code className="font-mono text-xs text-[#FFFFFF] break-all">
                          {check.observedValue ?? '(not present)'}
                        </code>
                      </div>
                      <div className="text-right min-w-[160px]">
                        <p className="font-mono text-xs text-[#B5B5B5]">Expected</p>
                        <code className="font-mono text-xs text-[#22C55E] break-all">
                          {check.expectedConfiguration}
                        </code>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Target URL */}
      {checks.length > 0 && (
        <div className="rounded-xl border border-[#292929] bg-[#111111] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#777777]">
            Target Analyzed
          </p>
          <code className="mt-1 block font-mono text-xs text-[#B5B5B5]">{checks[0].targetUrl}</code>
        </div>
      )}
    </div>
  );
}