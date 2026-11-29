import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronRight, FileCode2, GitCompare, ShieldAlert } from 'lucide-react';
import { EmptyState, IntegrationPendingState, LoadingState } from '@/components/ui/StateViews';
import { useSentinelQuery } from '@/hooks/useSentinelApi';
import { sentinelApi } from '@/services/apiAdapter';
import { useToast } from '@/hooks/useToast';
import type { VulnerabilityFinding } from '@/types/sentinel';

export function ScanComparisonPage() {
  const { pushToast } = useToast();
  const { data: scans, loading: scansLoading, error: scansError } = useSentinelQuery(
    () => sentinelApi.getScans(),
    [],
  );

  const [baseScanId, setBaseScanId] = useState('');
  const [targetScanId, setTargetScanId] = useState('');
  const [comparison, setComparison] = useState<{
    newFindings: VulnerabilityFinding[];
    resolvedFindings: VulnerabilityFinding[];
    persistentFindings: VulnerabilityFinding[];
  } | null>(null);
  const [comparing, setComparing] = useState(false);
  const [compareError, setCompareError] = useState<string | null>(null);

  const completedScans = scans?.filter((s) => s.status === 'completed') ?? [];

  const handleCompare = async () => {
    if (!baseScanId || !targetScanId || baseScanId === targetScanId) return;

    setComparing(true);
    setCompareError(null);

    try {
      const result = await sentinelApi.compareScans(baseScanId, targetScanId);
      setComparison({
        newFindings: result.newFindings,
        resolvedFindings: result.resolvedFindings,
        persistentFindings: result.persistentFindings,
      });
      pushToast({
        variant: 'success',
        title: 'Comparison complete',
        description: `${result.newFindings.length} new, ${result.resolvedFindings.length} resolved, ${result.persistentFindings.length} persistent.`,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Comparison failed';
      setCompareError(message);
      pushToast({ variant: 'error', title: 'Comparison failed', description: message });
    } finally {
      setComparing(false);
    }
  };

  if (scansLoading) return <LoadingState label="Loading scans from backend..." />;
  if (scansError) {
    return (
      <IntegrationPendingState
        feature="Scan Comparison"
        description={scansError}
        expectedContract="GET /api/scans, GET /api/scans/compare"
      />
    );
  }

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

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#292929] pb-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#777777]">
            DIFF ANALYSIS · BACKEND TELEMETRY
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#FFFFFF]">
            Scan Comparison
          </h1>
        </div>
        <Link
          to="/scans"
          className="inline-flex items-center gap-2 rounded-md border border-[#292929] bg-[#191919] px-3.5 py-2 text-xs font-medium text-[#FFFFFF] transition hover:border-[#FFFFFF]/40"
        >
          <GitCompare className="h-3.5 w-3.5" />
          View All Scans
        </Link>
      </div>

      {/* Scan Selection */}
      <div className="rounded-xl border border-[#292929] bg-[#111111] p-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label
              htmlFor="base-scan"
              className="block font-mono text-xs uppercase tracking-wider text-[#777777]"
            >
              Baseline Scan (Older)
            </label>
            <select
              id="base-scan"
              value={baseScanId}
              onChange={(e) => setBaseScanId(e.target.value)}
              className="mt-2 w-full rounded-md border border-[#292929] bg-[#050505] px-3 py-2.5 font-mono text-xs text-[#FFFFFF] focus:border-[#FFFFFF] focus:outline-none"
              disabled={completedScans.length === 0}
            >
              <option value="">Select baseline scan...</option>
              {completedScans.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} — {s.name} ({new Date(s.startedAt).toLocaleDateString()})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-center">
            <ChevronRight className="h-6 w-6 text-[#777777]" />
          </div>

          <div>
            <label
              htmlFor="target-scan"
              className="block font-mono text-xs uppercase tracking-wider text-[#777777]"
            >
              Target Scan (Newer)
            </label>
            <select
              id="target-scan"
              value={targetScanId}
              onChange={(e) => setTargetScanId(e.target.value)}
              className="mt-2 w-full rounded-md border border-[#292929] bg-[#050505] px-3 py-2.5 font-mono text-xs text-[#FFFFFF] focus:border-[#FFFFFF] focus:outline-none"
              disabled={completedScans.length === 0}
            >
              <option value="">Select target scan...</option>
              {completedScans.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} — {s.name} ({new Date(s.startedAt).toLocaleDateString()})
                </option>
              ))}
            </select>
          </div>
        </div>

        {compareError && (
          <div className="mt-4 rounded-md border border-[#EF4444]/40 bg-[#EF4444]/5 p-3 text-sm text-[#EF4444]">
            {compareError}
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={handleCompare}
            disabled={!baseScanId || !targetScanId || baseScanId === targetScanId || comparing}
            className="inline-flex items-center gap-2 rounded-md bg-[#FFFFFF] px-4 py-2 font-display text-xs font-semibold uppercase tracking-wider text-[#050505] transition hover:bg-[#E5E5E5] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <GitCompare className="h-3.5 w-3.5" />
            {comparing ? 'Comparing...' : 'Compare Scans'}
          </button>
        </div>
      </div>

      {/* Comparison Results */}
      {comparison && (
        <div className="space-y-6">
          {/* Summary */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/5 p-5">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-[#EF4444]" />
                <span className="font-mono text-xs uppercase tracking-wider text-[#EF4444]">New Findings</span>
              </div>
              <div className="mt-3">
                <span className="font-display text-4xl font-bold text-[#EF4444]">
                  {comparison.newFindings.length}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-[#22C55E]/40 bg-[#22C55E]/5 p-5">
              <div className="flex items-center gap-2">
                <FileCode2 className="h-4 w-4 text-[#22C55E]" />
                <span className="font-mono text-xs uppercase tracking-wider text-[#22C55E]">Resolved Findings</span>
              </div>
              <div className="mt-3">
                <span className="font-display text-4xl font-bold text-[#22C55E]">
                  {comparison.resolvedFindings.length}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-[#EAB308]/40 bg-[#EAB308]/5 p-5">
              <div className="flex items-center gap-2">
                <GitCompare className="h-4 w-4 text-[#EAB308]" />
                <span className="font-mono text-xs uppercase tracking-wider text-[#EAB308]">Persistent Findings</span>
              </div>
              <div className="mt-3">
                <span className="font-display text-4xl font-bold text-[#EAB308]">
                  {comparison.persistentFindings.length}
                </span>
              </div>
            </div>
          </div>

          {/* New Findings */}
          {comparison.newFindings.length > 0 && (
            <div className="rounded-xl border border-[#292929] bg-[#111111] overflow-hidden">
              <div className="border-b border-[#292929] bg-[#050505] px-4 py-3">
                <h2 className="font-display text-lg font-semibold text-[#FFFFFF] flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-[#EF4444]" />
                  New Findings in Target Scan
                </h2>
              </div>
              <div className="divide-y divide-[#292929] p-4 max-h-96 overflow-y-auto">
                {comparison.newFindings.map((finding) => (
                  <div key={finding.id} className="py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-display text-sm font-medium text-[#FFFFFF] truncate">
                          {finding.title}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-[#777777] truncate">
                          {finding.method} {finding.affectedUrl} · param: {finding.parameter}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-xs text-[#EF4444]">NEW</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Resolved Findings */}
          {comparison.resolvedFindings.length > 0 && (
            <div className="rounded-xl border border-[#292929] bg-[#111111] overflow-hidden">
              <div className="border-b border-[#292929] bg-[#050505] px-4 py-3">
                <h2 className="font-display text-lg font-semibold text-[#FFFFFF] flex items-center gap-2">
                  <FileCode2 className="h-4 w-4 text-[#22C55E]" />
                  Resolved Findings (Fixed in Target)
                </h2>
              </div>
              <div className="divide-y divide-[#292929] p-4 max-h-96 overflow-y-auto">
                {comparison.resolvedFindings.map((finding) => (
                  <div key={finding.id} className="py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-display text-sm font-medium text-[#FFFFFF] truncate">
                          {finding.title}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-[#777777] truncate">
                          {finding.method} {finding.affectedUrl} · param: {finding.parameter}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-xs text-[#22C55E]">RESOLVED</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Persistent Findings */}
          {comparison.persistentFindings.length > 0 && (
            <div className="rounded-xl border border-[#292929] bg-[#111111] overflow-hidden">
              <div className="border-b border-[#292929] bg-[#050505] px-4 py-3">
                <h2 className="font-display text-lg font-semibold text-[#FFFFFF] flex items-center gap-2">
                  <GitCompare className="h-4 w-4 text-[#EAB308]" />
                  Persistent Findings (Present in Both)
                </h2>
              </div>
              <div className="divide-y divide-[#292929] p-4 max-h-96 overflow-y-auto">
                {comparison.persistentFindings.map((finding) => (
                  <div key={finding.id} className="py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-display text-sm font-medium text-[#FFFFFF] truncate">
                          {finding.title}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-[#777777] truncate">
                          {finding.method} {finding.affectedUrl} · param: {finding.parameter}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-xs text-[#EAB308]">PERSISTENT</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {comparison.newFindings.length === 0 &&
            comparison.resolvedFindings.length === 0 &&
            comparison.persistentFindings.length === 0 && (
              <EmptyState
                title="No Differences Detected"
                description="Both scans have identical finding sets. No new, resolved, or persistent differences found."
              />
            )}
        </div>
      )}

      {completedScans.length < 2 && !comparison && (
        <EmptyState
          title="Insufficient Completed Scans"
          description="Scan comparison requires at least two completed scans. Run scans from Scan Center to enable diff analysis."
          action={
            <Link
              to="/scans/new"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#FFFFFF] px-5 py-2.5 font-display text-sm font-bold uppercase tracking-wider text-[#050505]"
            >
              New Scan
            </Link>
          }
        />
      )}
    </div>
  );
}