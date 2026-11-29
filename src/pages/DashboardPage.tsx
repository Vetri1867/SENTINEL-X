import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  FileText,
  GitCompare,
  Globe,
  History,
  Network,
  Plus,
  RotateCcw,
  Server,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EmptyState } from '@/components/ui/StateViews';
import {
  SECURITY_OPERATIONS_CATALOG,
  type HubFeatureId,
} from '@/data/mockData';
import { useBackendHealth } from '@/hooks/useBackendHealth';
import { useSentinelQuery } from '@/hooks/useSentinelApi';
import { sentinelApi } from '@/services/apiAdapter';

const FEATURE_ICONS: Record<HubFeatureId, typeof Network> = {
  'scan-center': Network,
  'attack-surface': Globe,
  vulnerabilities: ShieldAlert,
  'scan-monitoring': Activity,
  'http-inspector': Terminal,
  'security-analysis': ShieldCheck,
  'scan-comparison': GitCompare,
  retesting: RotateCcw,
  reports: FileText,
  history: History,
  assets: Server,
  settings: Settings,
};

export function DashboardPage() {
  const navigate = useNavigate();
  const { health, refresh: refreshHealth } = useBackendHealth();
  const { data: overview, loading, error, reload } = useSentinelQuery(
    () => sentinelApi.getOverview(),
    [],
  );

  const hasBackendData = Boolean(overview && health.connected);

  const metricCards = [
    { label: 'Total Scans', value: overview?.metrics.totalScans },
    { label: 'Completed Scans', value: overview?.metrics.completedScans },
    { label: 'Running Scans', value: overview?.metrics.runningScans },
    { label: 'Failed Scans', value: overview?.metrics.failedScans },
    { label: 'Confirmed Findings', value: overview?.metrics.totalConfirmedFindings },
    {
      label: 'Critical Findings',
      value: overview?.metrics.criticalFindings,
      tone: 'critical' as const,
    },
    {
      label: 'High-Risk Findings',
      value: overview?.metrics.highFindings,
      tone: 'high' as const,
    },
    { label: 'Registered Apps', value: overview?.metrics.registeredApplications },
  ];

  const getFeatureAvailability = (id: HubFeatureId) => {
    if (id === 'settings') {
      return { label: 'Available', ready: true };
    }
    if (!health.connected) {
      return { label: 'Backend Offline', ready: false };
    }
    if (
      health.supportedCapabilities &&
      health.supportedCapabilities.length > 0 &&
      !health.supportedCapabilities.includes(id)
    ) {
      return { label: 'Integration Pending', ready: false };
    }
    return { label: 'Ready', ready: true };
  };

  return (
    <div className="space-y-10">
      {/* Header + Quick Actions */}
      <section className="flex flex-col justify-between gap-5 border-b border-[#292929] pb-6 lg:flex-row lg:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#777777]">
            CENTRAL CONTROL PANEL · SENTINEL X
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#FFFFFF] sm:text-4xl">
            Security Operations Hub
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#B5B5B5]">
            Select a dedicated operational module below or monitor real-time backend
            telemetry from connected DAST assessments.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/scans/new')}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#FFFFFF] px-4 py-2 font-display text-xs font-semibold uppercase tracking-wider text-[#050505] transition hover:bg-[#B5B5B5]"
          >
            <Plus className="h-3.5 w-3.5" />
            Start New Scan
          </button>
          <Link
            to="/vulnerabilities"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#292929] bg-[#111111] px-3.5 py-2 text-xs font-medium text-[#FFFFFF] transition hover:border-[#FFFFFF]/40"
          >
            View Findings
          </Link>
          <Link
            to="/attack-surface"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#292929] bg-[#111111] px-3.5 py-2 text-xs font-medium text-[#FFFFFF] transition hover:border-[#FFFFFF]/40"
          >
            View Attack Surface
          </Link>
          <Link
            to="/reports"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#292929] bg-[#111111] px-3.5 py-2 text-xs font-medium text-[#FFFFFF] transition hover:border-[#FFFFFF]/40"
          >
            Generate Report
          </Link>
        </div>
      </section>

      {/* Honest Backend Connection Banner when Offline */}
      {!health.connected && (
        <div
          role="status"
          className="flex flex-col justify-between gap-4 rounded-xl border border-[#292929] bg-[#111111] p-5 sm:flex-row sm:items-center"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[#EF4444]">
              Backend Scanner Not Connected ({health.baseUrl})
            </p>
            <p className="mt-1 text-sm text-[#B5B5B5]">
              {error ?? health.message} Overview statistics remain blank until your
              friend&apos;s Python backend API responds.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                refreshHealth();
                reload();
              }}
              className="min-h-[40px] rounded-md border border-[#292929] bg-[#191919] px-3.5 py-2 font-mono text-xs text-[#FFFFFF] hover:border-[#FFFFFF]/40"
            >
              Retry Health Check
            </button>
            <Link
              to="/settings"
              className="inline-flex min-h-[40px] items-center rounded-md bg-[#FFFFFF] px-3.5 py-2 font-display text-xs font-semibold uppercase tracking-wider text-[#050505]"
            >
              Configure API
            </Link>
          </div>
        </div>
      )}

      {/* B. Overview Section — Real Backend Telemetry Only */}
      <section aria-labelledby="overview-metrics-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="overview-metrics-heading"
            className="font-mono text-xs uppercase tracking-[0.2em] text-[#B5B5B5]"
          >
            LIVE BACKEND METRICS
          </h2>
          <span className="font-mono text-[11px] text-[#777777]">
            {loading
              ? 'Querying /api/overview...'
              : hasBackendData
                ? 'Source: Connected Scanner API'
                : 'Unavailable (No fabricated counts)'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {metricCards.map((card) => (
            <div
              key={card.label}
              className="flex flex-col justify-between rounded-xl border border-[#292929] bg-[#111111] p-4 sm:p-5"
            >
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#777777] sm:text-[11px]">
                {card.label}
              </span>
              <div className="mt-4">
                <span
                  className={`font-display text-3xl font-bold tabular-nums sm:text-4xl ${
                    card.value === undefined
                      ? 'text-[#777777]'
                      : card.tone === 'critical'
                        ? 'text-[#EF4444]'
                        : card.tone === 'high'
                          ? 'text-[#F97316]'
                          : 'text-[#FFFFFF]'
                  }`}
                >
                  {card.value !== undefined ? card.value : '—'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* C. Feature Selection Section — SECURITY OPERATIONS */}
      <section aria-labelledby="security-ops-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#292929] pb-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#777777]">
              DEDICATED MODULES
            </p>
            <h2
              id="security-ops-heading"
              className="mt-1 font-display text-2xl font-bold uppercase tracking-tight text-[#FFFFFF] sm:text-3xl"
            >
              SECURITY OPERATIONS
            </h2>
          </div>
          <span className="font-mono text-xs text-[#777777]">
            12 WORKSPACE MODULES
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {SECURITY_OPERATIONS_CATALOG.map((feature) => {
            const Icon = FEATURE_ICONS[feature.id];
            const status = getFeatureAvailability(feature.id);
            return (
              <Link
                key={feature.id}
                to={feature.route}
                className="group flex flex-col justify-between rounded-xl border border-[#292929] bg-[#111111] p-5 transition-colors hover:border-[#FFFFFF]/50 hover:bg-[#191919]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-md border border-[#292929] bg-[#050505] text-[#FFFFFF]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="font-mono text-xs text-[#777777]">
                        {feature.index}
                      </span>
                    </div>

                    <span
                      className={`rounded border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                        status.ready
                          ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#22C55E]'
                          : 'border-[#292929] bg-[#050505] text-[#B5B5B5]'
                      }`}
                    >
                      {status.label}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-lg font-semibold text-[#FFFFFF]">
                    {feature.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#B5B5B5]">
                    {feature.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#292929] pt-3.5">
                  <span className="font-mono text-[10px] text-[#777777]">
                    {feature.backendRequirement}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-wider text-[#FFFFFF] transition-transform group-hover:translate-x-0.5">
                    Open
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* D & E. Recent Activity + Risk Overview */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-[#292929] bg-[#111111] p-5 sm:p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between border-b border-[#292929] pb-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#777777]">
                RECENT ACTIVITY
              </p>
              <h2 className="mt-0.5 font-display text-lg font-semibold text-[#FFFFFF]">
                Backend Execution Feed
              </h2>
            </div>
            <Link
              to="/history"
              className="font-mono text-xs text-[#B5B5B5] hover:text-[#FFFFFF]"
            >
              Scan History →
            </Link>
          </div>

          {overview && overview.recentActivity.length > 0 ? (
            <div className="divide-y divide-[#292929]">
              {overview.recentActivity.map((item) => (
                <Link
                  key={item.id}
                  to={item.href}
                  className="flex flex-col justify-between gap-2 py-3.5 transition hover:bg-[#191919] sm:flex-row sm:items-center sm:px-2"
                >
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-medium text-[#FFFFFF]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-xs text-[#B5B5B5]">
                      {item.subtitle}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-[#777777]">
                    {new Date(item.timestamp).toLocaleString()}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No Backend Activity Recorded"
              description="Connect your backend scanner and run an authorized scan against DVWS (http://localhost:8081) to view real activity."
            />
          )}
        </section>

        <section className="rounded-xl border border-[#292929] bg-[#111111] p-5 sm:p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between border-b border-[#292929] pb-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#777777]">
                RISK OVERVIEW
              </p>
              <h2 className="mt-0.5 font-display text-lg font-semibold text-[#FFFFFF]">
                Confirmed Severity Distribution
              </h2>
            </div>
            <Link
              to="/vulnerabilities"
              className="font-mono text-xs text-[#B5B5B5] hover:text-[#FFFFFF]"
            >
              Findings →
            </Link>
          </div>

          {overview &&
          overview.severityDistribution.some((item) => item.count > 0) ? (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={overview.severityDistribution}
                  margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                >
                  <CartesianGrid stroke="#292929" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="severity"
                    stroke="#B5B5B5"
                    tick={{ fill: '#B5B5B5', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                    axisLine={{ stroke: '#292929' }}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#B5B5B5"
                    tick={{ fill: '#B5B5B5', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                    contentStyle={{
                      backgroundColor: '#050505',
                      border: '1px solid #292929',
                      borderRadius: '8px',
                      fontFamily: 'JetBrains Mono',
                      fontSize: '12px',
                      color: '#FFFFFF',
                    }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={44}>
                    {overview.severityDistribution.map((entry) => (
                      <Cell key={entry.key} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              title="No Severity Chart Data"
              description="Severity distribution renders once the connected backend returns confirmed vulnerability findings."
            />
          )}
        </section>
      </div>
    </div>
  );
}
