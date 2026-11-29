import { Link, useNavigate } from 'react-router-dom';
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
import { ArrowRight, Globe, Plus, ShieldAlert } from 'lucide-react';
import { ErrorState, LoadingState } from '@/components/ui/StateViews';
import { useSentinelQuery } from '@/hooks/useSentinelApi';
import { sentinelApi } from '@/services/apiAdapter';

export function OverviewPage() {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useSentinelQuery(
    () => sentinelApi.getOverview(),
    [],
  );

  if (loading) return <LoadingState label="Loading overview telemetry from backend..." />;
  if (error || !data) {
    return (
      <ErrorState
        message={error ?? 'Failed to load dashboard overview.'}
        onRetry={reload}
      />
    );
  }

  const criticalAndHigh = data.metrics.criticalFindings + data.metrics.highFindings;

  const metricCards = [
    {
      label: 'Total Scans',
      value: data.metrics.totalScans,
      sub: 'Cumulative demo & baseline runs',
    },
    {
      label: 'Completed Scans',
      value: data.metrics.completedScans,
      sub: 'Finished without cancellation',
    },
    {
      label: 'Confirmed Findings',
      value: data.metrics.totalConfirmedFindings,
      sub: 'Deduplicated across surfaces',
    },
    {
      label: 'Critical & High Findings',
      value: criticalAndHigh,
      sub: 'Immediate remediation priority',
      highlight: true,
    },
  ];

  // Use recentActivity for recent scans display
  const recentScans = data.recentActivity.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Editorial Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#292929] pb-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#B5B5B5]">
            WORKSPACE OVERVIEW &middot; BACKEND TELEMETRY
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#FFFFFF]">
            Security Posture & Scan Activity
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/app/vulnerabilities"
            className="inline-flex items-center gap-2 rounded-md border border-[#292929] bg-[#111111] px-3.5 py-2 text-xs font-medium text-[#FFFFFF] transition hover:border-[#FFFFFF]/40"
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            Review Findings
          </Link>
          <button
            type="button"
            onClick={() => navigate('/app/scans/new')}
            className="inline-flex items-center gap-2 rounded-md bg-[#FFFFFF] px-4 py-2 font-display text-xs font-semibold uppercase tracking-wider text-[#050505] transition hover:bg-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Initialize Demo Scan
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((card) => (
          <div
            key={card.label}
            className="flex flex-col justify-between rounded-xl border border-[#292929] bg-[#111111] p-5"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#B5B5B5]">
                {card.label}
              </span>
              <span className="rounded border border-[#292929] bg-[#191919] px-1.5 py-0.5 font-mono text-[9px] uppercase text-[#B5B5B5]">
                DEMO
              </span>
            </div>
            <div className="mt-5">
              <span
                className={`font-display text-4xl font-bold tabular-nums tracking-tight ${
                  card.highlight ? 'text-[#EF4444]' : 'text-[#FFFFFF]'
                }`}
              >
                {card.value}
              </span>
              <p className="mt-1.5 text-xs text-[#B5B5B5]">{card.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Vulnerability Severity Chart (Recharts) */}
        <div className="rounded-xl border border-[#292929] bg-[#111111] p-6 lg:col-span-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#B5B5B5]">
                SEVERITY DISTRIBUTION (DEMO)
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold text-[#FFFFFF]">
                Findings by Risk Tier
              </h2>
            </div>
            <Link
              to="/app/vulnerabilities"
              className="font-mono text-xs text-[#B5B5B5] hover:text-[#FFFFFF]"
            >
              Inspect All &rarr;
            </Link>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.severityDistribution}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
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
                  cursor={{ fill: 'rgba(244,245,248,0.04)' }}
                  contentStyle={{
                    backgroundColor: '#050505',
                    border: '1px solid #292929',
                    borderRadius: '8px',
                    fontFamily: 'JetBrains Mono',
                    fontSize: '12px',
                    color: '#FFFFFF',
                  }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={52}>
                  {data.severityDistribution.map((entry) => (
                    <Cell key={entry.key} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Interactive Discovery Trend (Spell UI Chart) */}
        <div className="flex flex-col justify-between rounded-xl border border-[#292929] bg-[#111111] p-6 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#B5B5B5]">
                RECENT ACTIVITY TIMELINE
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold text-[#FFFFFF]">
                Latest Security Events
              </h2>
            </div>
            <span className="font-mono text-xs text-[#60A5FA]">REAL-TIME FEED</span>
          </div>

          <div className="h-60 w-full">
            {data.recentActivity.length > 0 ? (
              <div className="h-full overflow-y-auto space-y-3">
                {data.recentActivity.map((item, idx) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 rounded-lg border border-[#292929] bg-[#050505] p-3"
                  >
                    <div className="flex-shrink-0 w-8 h-8 rounded-full border border-[#292929] flex items-center justify-center">
                      <span className="font-mono text-[10px] text-[#B5B5B5]">{idx + 1}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-display text-sm font-semibold text-[#FFFFFF]">{item.title}</p>
                      <p className="mt-0.5 text-xs text-[#B5B5B5]">{item.subtitle}</p>
                      <p className="mt-1 font-mono text-[10px] text-[#777777]">
                        {new Date(item.timestamp).toLocaleString()}
                      </p>
                    </div>
                    <a
                      href={item.href}
                      className="font-mono text-xs text-[#60A5FA] hover:underline"
                    >
                      View
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-[#777777]">
                No recent activity
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Scan Activity + Supported Capabilities */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#292929] bg-[#111111] p-6 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#B5B5B5]">
                RECENT SCAN ACTIVITY
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold text-[#FFFFFF]">
                Latest Assessments
              </h2>
            </div>
            <Link
              to="/app/history"
              className="inline-flex items-center gap-1 font-mono text-xs text-[#B5B5B5] hover:text-[#FFFFFF]"
            >
              Full History
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-[#292929]">
            {recentScans.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs text-[#B5B5B5]">{item.id}</span>
                    <span className="truncate font-display text-sm font-semibold text-[#FFFFFF]">
                      {item.title}
                    </span>
                  </div>
                  <p className="mt-1 truncate font-mono text-xs text-[#B5B5B5]">
                    {item.subtitle}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="font-mono text-[11px] text-[#B5B5B5]">
                    {item.type.replace('_', ' ').toUpperCase()}
                  </span>
                  <Link
                    to={item.href}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#292929] bg-[#191919] px-3 py-1.5 font-mono text-xs text-[#FFFFFF] transition hover:border-[#FFFFFF]/40"
                  >
                    Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Supported Capabilities */}
        <div className="flex flex-col justify-between rounded-xl border border-[#292929] bg-[#111111] p-6 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#B5B5B5]">
                BACKEND CAPABILITIES
              </p>
              <Globe className="h-4 w-4 text-[#B5B5B5]" />
            </div>
            <h2 className="mt-1 font-display text-lg font-semibold text-[#FFFFFF]">
              Available Endpoints
            </h2>

            <div className="mt-5 space-y-2">
              {data.supportedCapabilities.length > 0 ? (
                data.supportedCapabilities.map((cap) => (
                  <div key={cap} className="flex items-center gap-2 rounded-lg border border-[#292929] bg-[#050505] p-3">
                    <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
                    <span className="font-mono text-xs text-[#B5B5B5]">{cap}</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#777777]">
                  No capabilities advertised by backend
                </p>
              )}
            </div>
          </div>

          <Link
            to="/app/attack-surface"
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#292929] bg-[#191919] px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-[#FFFFFF] transition hover:border-[#FFFFFF]/40"
          >
            Explore Attack Surface
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}