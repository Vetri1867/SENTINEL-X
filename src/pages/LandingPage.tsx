import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  FileCode2,
  Globe,
  Layers,
  Lock,
  ShieldCheck,
  TerminalSquare,
} from 'lucide-react';
import { BlurReveal } from '@/components/blur-reveal';
import { ShimmerText } from '@/components/shimmer-text';
import { RichButton } from '@/components/rich-button';
import { FlowButton } from '@/components/flow-button';
import { TiltCard } from '@/components/tilt-card';
import { Chart } from '@/components/chart';
import { Badge } from '@/components/badge';
import { SeverityBadge } from '@/components/security/SeverityBadge';
import { SurfaceTopologyVisual } from '@/components/security/SurfaceTopologyVisual';
import { sentinelApi } from '@/services/apiAdapter';
import { useToast } from '@/hooks/useToast';
import type { ScanProfile } from '@/types/sentinel';

const SCAN_STAGE_DEFINITIONS: Array<{
  key: string;
  label: string;
  description: string;
}> = [
  {
    key: 'initializing',
    label: 'Initializing',
    description: 'Backend allocates a scanner worker and validates job payload.',
  },
  {
    key: 'target_validation',
    label: 'Target Validation',
    description: 'Verifies target host reachability, scheme, and authorized scope.',
  },
  {
    key: 'endpoint_discovery',
    label: 'Endpoint Discovery',
    description: 'Crawls routes, forms, and API endpoints on the target server.',
  },
  {
    key: 'parameter_analysis',
    label: 'Parameter Analysis',
    description: 'Identifies query, form, path, and header parameters for inspection.',
  },
  {
    key: 'security_testing',
    label: 'Security Testing',
    description: 'Executes XSS, Path Traversal, and supported vulnerability probes.',
  },
  {
    key: 'result_analysis',
    label: 'Result Analysis',
    description: 'Correlates responses, verifies evidence, and assigns severity.',
  },
  {
    key: 'report_generation',
    label: 'Report Generation',
    description: 'Persists findings, HTTP evidence, and exportable report artifacts.',
  },
];

const VULNERABILITY_INTELLIGENCE_CATEGORIES: Array<{
  id: string;
  code: string;
  name: string;
  cwe: string;
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  summary: string;
  vectors: string[];
  sampleIndicator: string;
}> = [
  {
    id: 'xss',
    code: '01',
    name: 'Cross-Site Scripting (XSS)',
    cwe: 'CWE-79',
    severity: 'high',
    summary:
      'Identifies unencoded user input reflected or persisted into HTML/DOM contexts, tested initially against DVWS targets.',
    vectors: ['Query parameters', 'Form inputs', 'Reflected error messages'],
    sampleIndicator: 'Input marker reflected without HTML entity encoding in response body',
  },
  {
    id: 'path-traversal',
    code: '02',
    name: 'Path Traversal',
    cwe: 'CWE-22',
    severity: 'critical',
    summary:
      'Evaluates file and path parameters for missing canonicalization and directory boundary checks.',
    vectors: ['File parameter queries', 'Download/template endpoints', 'Path segments'],
    sampleIndicator: 'Relative traversal sequence resolves outside intended root directory',
  },
  {
    id: 'security-headers',
    code: '03',
    name: 'Security Configuration & Headers',
    cwe: 'CWE-693',
    severity: 'medium',
    summary:
      'Inspects HTTPS posture, CSP, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, and cookie flags when provided by the scanner.',
    vectors: ['HTTP response headers', 'Set-Cookie attributes', 'TLS/HTTPS enforcement'],
    sampleIndicator: 'Missing CSP / HSTS / HttpOnly flags observed in response headers',
  },
];

const MOCK_OVERVIEW = {
  metrics: {
    totalScans: 127,
    completedScans: 118,
    monitoredEndpoints: 369,
    discoveredVulnerabilities: 142,
    criticalAndHighFindings: 16,
  },
  trendSeries: [
    { date: 'Nov 04', total: 12 },
    { date: 'Nov 06', total: 18 },
    { date: 'Nov 09', total: 27 },
    { date: 'Nov 12', total: 35 },
    { date: 'Nov 15', total: 42 },
    { date: 'Nov 18', total: 55 },
    { date: 'Nov 21', total: 68 },
    { date: 'Nov 24', total: 81 },
    { date: 'Nov 27', total: 95 },
    { date: 'Nov 30', total: 112 },
    { date: 'Dec 03', total: 127 },
    { date: 'Dec 06', total: 142 },
  ],
};

const METHODOLOGY_STEPS = [
  {
    index: '01',
    title: 'Discover',
    summary:
      'Enumerate active routes, client-side transitions, OpenAPI endpoints, and hidden parameter boundaries across the application.',
    detail: 'Crawling · Route Indexing · Spec Ingestion',
  },
  {
    index: '02',
    title: 'Analyze',
    summary:
      'Profile HTTP methods, authentication requirements, cookies, headers, and input types to rank high-leverage entry points.',
    detail: 'Parameter Typing · Auth Context · Risk Scoring',
  },
  {
    index: '03',
    title: 'Test',
    summary:
      'Execute controlled, non-destructive DAST probes targeting injection, traversal, SSRF, XSS, and object-level access control.',
    detail: 'OWASP Top 10 · API Security · Differential Checks',
  },
  {
    index: '04',
    title: 'Report',
    summary:
      'Deliver reproducible plain-text request/response evidence, CVSS prioritization, and actionable engineering remediation.',
    detail: 'Plain-Text Evidence · SARIF / PDF · Triage Ready',
  },
];

const SURFACE_CARDS = [
  {
    index: '04.1',
    title: 'Endpoint Discovery',
    stat: '369',
    unit: 'DEMO ROUTES INDEXED',
    description:
      'Continuous mapping of REST paths, dynamic segments, auth callbacks, and undocumented internal handlers.',
    tags: ['/api/v3/documents/export', '/api/v3/search', '/oauth/callback'],
    icon: Globe,
  },
  {
    index: '04.2',
    title: 'HTTP Methods',
    stat: '06',
    unit: 'VERBS PROFILED',
    description:
      'Method-aware inspection across GET, POST, PUT, PATCH, DELETE, and CORS preflight OPTIONS behaviors.',
    tags: ['GET', 'POST', 'PATCH', 'OPTIONS'],
    icon: Layers,
  },
  {
    index: '04.3',
    title: 'Parameter Vectors',
    stat: '68+',
    unit: 'INPUT SURFACES',
    description:
      'Every query key, JSON body field, path token, custom header, and session cookie classified before probing.',
    tags: ['query:template', 'body:callbackUrl', 'path:invoiceId'],
    icon: FileCode2,
  },
  {
    index: '04.4',
    title: 'Exposure Posture',
    stat: '16',
    unit: 'CRITICAL & HIGH (DEMO)',
    description:
      'Immediate separation between public unauthenticated endpoints and privileged routes requiring token validation.',
    tags: ['Auth Required', 'Public Surface', 'Plain-Text Evidence'],
    icon: Lock,
  },
];

const MARQUEE_ITEMS = [
  'DYNAMIC APPLICATION SECURITY TESTING',
  'ENDPOINT DISCOVERY',
  'PARAMETER ANALYSIS',
  'PATH TRAVERSAL',
  'CROSS-SITE SCRIPTING',
  'BROKEN ACCESS CONTROL',
  'SSRF DETECTION',
  'REPRODUCIBLE EVIDENCE',
];

export function LandingPage() {
  const navigate = useNavigate();
  const { pushToast } = useToast();

  const [selectedVulnId, setSelectedVulnId] = useState(
    VULNERABILITY_INTELLIGENCE_CATEGORIES[0].id,
  );

  // Section 07 interactive scan configuration state
  const [targetUrl, setTargetUrl] = useState('https://staging-portal.example.internal');
  const [profile, setProfile] = useState<ScanProfile>('standard');
  const [scopePaths, setScopePaths] = useState('/api/v3/*, /oauth/*');
  const [authConfirmed, setAuthConfirmed] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedVuln =
    VULNERABILITY_INTELLIGENCE_CATEGORIES.find((v) => v.id === selectedVulnId) ??
    VULNERABILITY_INTELLIGENCE_CATEGORIES[0];

  const handleLandingScanSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    let parsed: URL;
    try {
      parsed = new URL(targetUrl.trim());
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        throw new Error('Protocol must be http or https');
      }
    } catch {
      setFormError('Enter a valid http:// or https:// target URL.');
      return;
    }

    if (!authConfirmed) {
      setFormError(
        'Authorization confirmation is required. Only assess systems you own or have written permission to test.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const liveScan = await sentinelApi.startScan({
        name: `${parsed.hostname} — Landing Scan`,
        targetUrl: parsed.toString(),
        profile,
        includePaths: scopePaths,
        excludePaths: '/logout',
        categories: ['xss', 'path-traversal', 'security-headers'],
        authConfirmed: true,
      });

      pushToast({
        variant: 'success',
        title: 'Scan started',
        description: 'Backend scan job created. Redirecting to monitoring.',
      });

      navigate(`/scans/${liveScan.id}/monitor`, {
        state: { liveScan },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to start scan';
      pushToast({
        variant: 'error',
        title: 'Cannot start scan',
        description: message,
      });
      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#FFFFFF]">
      {/* Minimal Editorial Header */}
      <header className="sticky top-0 z-40 border-b border-[#292929] bg-[#050505]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-10">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#FFFFFF]/30 bg-[#FFFFFF] font-display text-sm font-bold text-[#050505]">
              SX
            </span>
            <div className="leading-none">
              <span className="font-display text-sm font-bold tracking-[0.18em] text-[#FFFFFF]">
                SENTINEL X
              </span>
              <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-widest text-[#B5B5B5]">
                DAST PLATFORM · DEMO
              </span>
            </div>
          </Link>

          <nav
            aria-label="Primary landing navigation"
            className="hidden items-center gap-7 text-xs font-medium uppercase tracking-widest text-[#B5B5B5] lg:flex"
          >
            <a href="#intelligence" className="transition hover:text-[#FFFFFF]">
              02 Intelligence
            </a>
            <a href="#methodology" className="transition hover:text-[#FFFFFF]">
              03 Methodology
            </a>
            <a href="#surface" className="transition hover:text-[#FFFFFF]">
              04 Surface
            </a>
            <a href="#vulnerabilities" className="transition hover:text-[#FFFFFF]">
              05 Findings
            </a>
            <a href="#how-it-works" className="transition hover:text-[#FFFFFF]">
              06 How It Works
            </a>
            <a href="#configure" className="transition hover:text-[#FFFFFF]">
              07 Scan
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/signin"
              className="hidden rounded-md px-3 py-1.5 text-xs font-medium uppercase tracking-wider text-[#B5B5B5] transition hover:text-[#FFFFFF] sm:inline-flex"
            >
              Sign In
            </Link>
            <Link
              to="/app"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#292929] bg-[#111111] px-3.5 py-2 text-xs font-medium text-[#FFFFFF] transition hover:border-[#FFFFFF]/50"
            >
              Workspace
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* 01 — HERO */}
        <section className="relative border-b border-[#292929] bg-editorial-grid">
          <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-24">
            <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-[#292929] pb-5">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs tracking-[0.22em] text-[#B5B5B5]">
                  01 / 08
                </span>
                <span className="text-[#292929]">—</span>
                <ShimmerText
                  className="font-mono text-xs uppercase tracking-[0.22em] text-[#B5B5B5] [--shimmer-contrast:rgba(255,255,255,0.95)]"
                  duration={2.4}
                >
                  DYNAMIC APPLICATION SECURITY TESTING
                </ShimmerText>
              </div>
              <Badge
                variant="outline"
                className="border-[#292929] bg-[#111111] px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-[#B5B5B5]"
              >
                PRODUCT PREVIEW · ILLUSTRATIVE DATA
              </Badge>
            </div>

            <div className="grid items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <h1 className="font-display text-5xl font-bold uppercase leading-[0.94] tracking-[-0.03em] text-[#FFFFFF] sm:text-6xl lg:text-[5.25rem]">
                  <BlurReveal as="span" speedReveal={2.2} className="block">
                    SEE THE THREATS.
                  </BlurReveal>
                  <BlurReveal
                    as="span"
                    delay={0.22}
                    speedReveal={2.2}
                    className="mt-2 block text-[#B5B5B5]"
                  >
                    SECURE THE SURFACE.
                  </BlurReveal>
                </h1>

                <p className="mt-8 max-w-xl text-base leading-relaxed text-[#B5B5B5] sm:text-lg">
                  SENTINEL X is a modern DAST interface engineered for security teams to
                  map exposed endpoints, analyze parameter vectors, and triage
                  reproducible vulnerabilities with editorial clarity.
                </p>

                <div className="mt-10 flex flex-wrap items-center gap-4">
                  <RichButton
                    size="lg"
                    color="default"
                    className="h-12 rounded-md bg-[#FFFFFF] px-7 font-display text-sm font-semibold uppercase tracking-wider text-[#050505]"
                    onClick={() => navigate('/app/scans/new')}
                  >
                    Start Security Scan
                    <ArrowRight className="h-4 w-4" />
                  </RichButton>

                  <FlowButton
                    size="lg"
                    borderColor="rgba(244,245,248,0.8)"
                    className="h-12 border border-[#292929] bg-[#111111] px-7 font-display text-sm font-medium uppercase tracking-wider text-[#FFFFFF]"
                    onClick={() => navigate('/dashboard')}
                  >
                    Explore Platform
                  </FlowButton>
                </div>

                <div className="mt-12 grid grid-cols-3 gap-6 border-t border-[#292929] pt-6">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-widest text-[#B5B5B5]">
                      Architecture
                    </p>
                    <p className="mt-1 font-display text-sm font-semibold text-[#FFFFFF]">
                      7-Stage Pipeline
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-widest text-[#B5B5B5]">
                      Evidence
                    </p>
                    <p className="mt-1 font-display text-sm font-semibold text-[#FFFFFF]">
                      Escaped Plain Text
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-widest text-[#B5B5B5]">
                      Telemetry
                    </p>
                    <p className="mt-1 font-display text-sm font-semibold text-[#FFFFFF]">
                      Simulated Demo Mode
                    </p>
                  </div>
                </div>
              </div>

              <motion.div
                className="lg:col-span-5"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.15 }}
              >
                <SurfaceTopologyVisual />
              </motion.div>
            </div>
          </div>

          {/* Subtle Scrolling Editorial Marquee */}
          <div className="overflow-hidden border-t border-[#292929] bg-[#050505] py-3.5">
            <div className="animate-marquee flex w-max items-center gap-10 whitespace-nowrap">
              {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
                <span
                  key={`${item}-${idx}`}
                  className="inline-flex items-center gap-10 font-mono text-xs uppercase tracking-[0.24em] text-[#B5B5B5]"
                >
                  <span>{item}</span>
                  <span className="text-[#292929]" aria-hidden="true">
                    /
                  </span>
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 02 — SECURITY INTELLIGENCE */}
        <section id="intelligence" className="border-b border-[#292929] py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#B5B5B5]">
                  02 — SECURITY INTELLIGENCE
                </p>
                <h2 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight text-[#FFFFFF] sm:text-5xl">
                  Measured Surface Exposure.
                </h2>
              </div>
              <span className="rounded border border-[#292929] bg-[#111111] px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[#B5B5B5]">
                ALL METRICS BELOW ARE DEMONSTRATION DATA
              </span>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="grid gap-6 sm:grid-cols-3 lg:col-span-7">
                <div className="flex flex-col justify-between rounded-xl border border-[#292929] bg-[#111111] p-7">
                  <span className="font-mono text-xs uppercase tracking-widest text-[#B5B5B5]">
                    Demo Scans
                  </span>
                  <div className="mt-8">
                    <span className="font-display text-6xl font-bold tabular-nums tracking-tight text-[#FFFFFF]">
                      {MOCK_OVERVIEW.metrics.totalScans}
                    </span>
                    <p className="mt-2 text-xs text-[#B5B5B5]">
                      {MOCK_OVERVIEW.metrics.completedScans} completed baseline runs
                    </p>
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-xl border border-[#292929] bg-[#111111] p-7">
                  <span className="font-mono text-xs uppercase tracking-widest text-[#B5B5B5]">
                    Endpoints Mapped
                  </span>
                  <div className="mt-8">
                    <span className="font-display text-6xl font-bold tabular-nums tracking-tight text-[#FFFFFF]">
                      {MOCK_OVERVIEW.metrics.monitoredEndpoints}
                    </span>
                    <p className="mt-2 text-xs text-[#B5B5B5]">
                      Across public &amp; authenticated routes
                    </p>
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-xl border border-[#292929] bg-[#FFFFFF] p-7 text-[#050505]">
                  <span className="font-mono text-xs uppercase tracking-widest text-[#050505]/70">
                    Triaged Findings
                  </span>
                  <div className="mt-8">
                    <span className="font-display text-6xl font-bold tabular-nums tracking-tight text-[#050505]">
                      {MOCK_OVERVIEW.metrics.discoveredVulnerabilities}
                    </span>
                    <p className="mt-2 text-xs font-medium text-[#050505]/75">
                      {MOCK_OVERVIEW.metrics.criticalAndHighFindings} critical &amp; high
                      priority (demo)
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-[#292929] bg-[#111111] p-7 lg:col-span-5">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-widest text-[#B5B5B5]">
                      CUMULATIVE FINDINGS CURVE (DEMO)
                    </span>
                    <h3 className="mt-1 font-display text-lg font-semibold text-[#FFFFFF]">
                      24-Day Detection Cadence
                    </h3>
                  </div>
                  <span className="font-mono text-xs text-[#60A5FA]">NOV 2026</span>
                </div>
                <Chart
                  data={MOCK_OVERVIEW.trendSeries.map((pt) => pt.total)}
                  labels={MOCK_OVERVIEW.trendSeries.map((pt) => pt.date)}
                  name="Demo Findings"
                  color="#60A5FA"
                  reveal
                  tickCount={5}
                />
              </div>
            </div>
          </div>
        </section>

        {/* 03 — OUR METHODOLOGY */}
        <section
          id="methodology"
          className="border-b border-[#292929] bg-[#050505] py-20 lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="mb-14 max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#B5B5B5]">
                03 — OUR METHODOLOGY
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight text-[#FFFFFF] sm:text-5xl">
                Four Disciplined Phases.
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {METHODOLOGY_STEPS.map((step) => (
                <div
                  key={step.index}
                  className="group flex flex-col justify-between rounded-xl border border-[#292929] bg-[#111111] p-7 transition-colors duration-200 hover:border-[#FFFFFF]/40 hover:bg-[#191919]"
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-[#292929] pb-4">
                      <span className="font-display text-3xl font-bold text-[#B5B5B5] transition-colors group-hover:text-[#FFFFFF]">
                        {step.index}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-[#B5B5B5] opacity-0 transition group-hover:opacity-100" />
                    </div>
                    <h3 className="mt-6 font-display text-2xl font-bold uppercase tracking-tight text-[#FFFFFF]">
                      {step.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#B5B5B5]">
                      {step.summary}
                    </p>
                  </div>
                  <p className="mt-8 border-t border-[#292929] pt-4 font-mono text-[11px] uppercase tracking-wider text-[#B5B5B5]">
                    {step.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 04 — ATTACK SURFACE */}
        <section id="surface" className="border-b border-[#292929] py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#B5B5B5]">
                  04 — ATTACK SURFACE
                </p>
                <h2 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight text-[#FFFFFF] sm:text-5xl">
                  Every Route &amp; Parameter Accounted For.
                </h2>
              </div>
              <Link
                to="/app/attack-surface"
                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#FFFFFF] underline-offset-4 hover:underline"
              >
                Open Attack Surface Explorer
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {SURFACE_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <TiltCard
                    key={card.index}
                    tiltLimit={2.5}
                    scale={1.008}
                    spotlight
                    className="rounded-xl border border-[#292929] bg-[#111111] p-8"
                  >
                    <div className="flex items-start justify-between">
                      <span className="font-mono text-xs tracking-widest text-[#B5B5B5]">
                        {card.index}
                      </span>
                      <Icon className="h-5 w-5 text-[#B5B5B5]" />
                    </div>
                    <div className="mt-8 flex items-baseline gap-4">
                      <span className="font-display text-5xl font-bold tabular-nums text-[#FFFFFF]">
                        {card.stat}
                      </span>
                      <span className="font-mono text-[11px] uppercase tracking-widest text-[#B5B5B5]">
                        {card.unit}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-2xl font-semibold text-[#FFFFFF]">
                      {card.title}
                    </h3>
                    <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#B5B5B5]">
                      {card.description}
                    </p>
                    <div className="mt-6 flex flex-wrap gap-2">
                      {card.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded border border-[#292929] bg-[#050505] px-2.5 py-1 font-mono text-[11px] text-[#FFFFFF]/85"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </TiltCard>
                );
              })}
            </div>
          </div>
        </section>

        {/* 05 — VULNERABILITY INTELLIGENCE */}
        <section
          id="vulnerabilities"
          className="border-b border-[#292929] bg-[#050505] py-20 lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="mb-14">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#B5B5B5]">
                05 — VULNERABILITY INTELLIGENCE
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight text-[#FFFFFF] sm:text-5xl">
                Targeted Detection Categories.
              </h2>
            </div>

            <div className="grid gap-8 lg:grid-cols-12">
              <div className="space-y-2 lg:col-span-5">
                {VULNERABILITY_INTELLIGENCE_CATEGORIES.map((cat) => {
                  const active = cat.id === selectedVuln.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedVulnId(cat.id)}
                      className={`flex w-full items-center justify-between rounded-lg border px-4 py-3.5 text-left transition ${
                        active
                          ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#050505]'
                          : 'border-[#292929] bg-[#111111] text-[#FFFFFF] hover:border-[#FFFFFF]/40'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`font-mono text-xs ${
                            active ? 'text-[#050505]/70' : 'text-[#B5B5B5]'
                          }`}
                        >
                          {cat.code}
                        </span>
                        <span className="font-display text-sm font-semibold">
                          {cat.name}
                        </span>
                      </div>
                      <span
                        className={`font-mono text-[11px] uppercase ${
                          active ? 'text-[#050505]/75' : 'text-[#B5B5B5]'
                        }`}
                      >
                        {cat.cwe}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl border border-[#292929] bg-[#111111] p-8 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#292929] pb-5">
                  <div>
                    <span className="font-mono text-xs text-[#B5B5B5]">
                      CATEGORY {selectedVuln.code} · {selectedVuln.cwe}
                    </span>
                    <h3 className="mt-1 font-display text-2xl font-bold text-[#FFFFFF]">
                      {selectedVuln.name}
                    </h3>
                  </div>
                  <SeverityBadge severity={selectedVuln.severity} />
                </div>

                <p className="mt-6 text-sm leading-relaxed text-[#B5B5B5]">
                  {selectedVuln.summary}
                </p>

                <div className="mt-6">
                  <p className="font-mono text-[11px] uppercase tracking-widest text-[#B5B5B5]">
                    Inspected Vectors
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selectedVuln.vectors.map((vec) => (
                      <span
                        key={vec}
                        className="rounded border border-[#292929] bg-[#191919] px-3 py-1 font-mono text-xs text-[#FFFFFF]"
                      >
                        {vec}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 rounded-lg border border-[#292929] bg-[#050505] p-4">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-[#B5B5B5]">
                    Sample Plain-Text Detection Signature (Demo)
                  </p>
                  <pre className="mt-2 overflow-x-auto font-mono text-xs text-[#FFFFFF]">
                    <code>{selectedVuln.sampleIndicator}</code>
                  </pre>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#292929] pt-5">
                  <span className="font-mono text-xs text-[#B5B5B5]">
                    All payloads rendered safely as plain text
                  </span>
                  <Link
                    to="/app/vulnerabilities"
                    className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#FFFFFF] hover:underline"
                  >
                    View Demo Findings
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 06 — HOW IT WORKS */}
        <section id="how-it-works" className="border-b border-[#292929] py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#B5B5B5]">
                  06 — HOW IT WORKS
                </p>
                <h2 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight text-[#FFFFFF] sm:text-5xl">
                  Deterministic Seven-Stage Pipeline.
                </h2>
              </div>
              <span className="font-mono text-xs uppercase tracking-widest text-[#B5B5B5]">
                ADAPTABLE TO BACKEND CONTRACT
              </span>
            </div>

            <div className="divide-y divide-[#292929] rounded-xl border border-[#292929] bg-[#111111]">
              {SCAN_STAGE_DEFINITIONS.map((stage, idx) => (
                <div
                  key={stage.key}
                  className="grid items-center gap-4 px-6 py-5 transition-colors hover:bg-[#191919] md:grid-cols-12"
                >
                  <div className="flex items-center gap-4 md:col-span-4">
                    <span className="font-mono text-xs text-[#B5B5B5]">
                      0{idx + 1}
                    </span>
                    <span className="font-display text-lg font-semibold text-[#FFFFFF]">
                      {stage.label}
                    </span>
                  </div>
                  <p className="text-sm text-[#B5B5B5] md:col-span-6">
                    {stage.description}
                  </p>
                  <div className="flex justify-start md:col-span-2 md:justify-end">
                    <span className="rounded border border-[#292929] bg-[#050505] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#B5B5B5]">
                      {stage.key}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 07 — INTERACTIVE SCAN CONFIGURATION */}
        <section
          id="configure"
          className="border-b border-[#292929] bg-[#050505] py-20 lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#B5B5B5]">
                  07 — INTERACTIVE SCAN CONFIGURATION
                </p>
                <h2 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight text-[#FFFFFF] sm:text-5xl">
                  Configure &amp; Preview a Scan Run.
                </h2>
                <p className="mt-5 text-sm leading-relaxed text-[#B5B5B5]">
                  Validate target parameters, choose an inspection profile, and launch
                  the live 7-stage telemetry workspace. Only configure systems you are
                  explicitly authorized to assess.
                </p>

                <div className="mt-8 space-y-3 rounded-xl border border-[#EAB308]/40 bg-[#EAB308]/10 p-5">
                  <div className="flex items-center gap-2.5 text-xs font-medium text-[#EAB308]">
                    <TerminalSquare className="h-4 w-4" />
                    <span>Backend Integration Required</span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#B5B5B5]">
                    Submitting this form sends a scan request to the configured backend API
                    (see Settings → API Configuration). If the backend is not running, an
                    honest error will be shown. Connect your Python scanner service to
                    enable live scanning.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7">
                <form
                  onSubmit={handleLandingScanSubmit}
                  noValidate
                  className="rounded-xl border border-[#292929] bg-[#111111] p-7 sm:p-9"
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="landing-target-url"
                        className="block font-mono text-xs uppercase tracking-wider text-[#B5B5B5]"
                      >
                        Authorized Target URL *
                      </label>
                      <input
                        id="landing-target-url"
                        type="url"
                        value={targetUrl}
                        onChange={(e) => setTargetUrl(e.target.value)}
                        placeholder="https://staging.example.internal"
                        className="mt-2 w-full rounded-md border border-[#292929] bg-[#050505] px-4 py-3 font-mono text-sm text-[#FFFFFF] placeholder:text-[#B5B5B5]/50 focus:border-[#FFFFFF] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="landing-profile"
                        className="block font-mono text-xs uppercase tracking-wider text-[#B5B5B5]"
                      >
                        Scan Profile
                      </label>
                      <select
                        id="landing-profile"
                        value={profile}
                        onChange={(e) => setProfile(e.target.value as ScanProfile)}
                        className="mt-2 w-full rounded-md border border-[#292929] bg-[#050505] px-4 py-3 text-sm text-[#FFFFFF] focus:border-[#FFFFFF] focus:outline-none"
                      >
                        <option value="quick">Quick Surface Check</option>
                        <option value="standard">Standard OWASP Audit</option>
                        <option value="deep">Deep Exhaustive Assessment</option>
                        <option value="api-focused">API &amp; Schema Focused</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="landing-scope"
                        className="block font-mono text-xs uppercase tracking-wider text-[#B5B5B5]"
                      >
                        Scope Include Paths (Placeholder)
                      </label>
                      <input
                        id="landing-scope"
                        type="text"
                        value={scopePaths}
                        onChange={(e) => setScopePaths(e.target.value)}
                        placeholder="/api/v3/*, /auth/*"
                        className="mt-2 w-full rounded-md border border-[#292929] bg-[#050505] px-4 py-3 font-mono text-sm text-[#FFFFFF] placeholder:text-[#B5B5B5]/50 focus:border-[#FFFFFF] focus:outline-none"
                      />
                    </div>
                  </div>

                  <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-lg border border-[#292929] bg-[#050505] p-4">
                    <input
                      type="checkbox"
                      checked={authConfirmed}
                      onChange={(e) => setAuthConfirmed(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-[#292929] accent-[#FFFFFF]"
                    />
                    <span className="text-xs leading-relaxed text-[#B5B5B5]">
                      <strong className="text-[#FFFFFF]">
                        Authorization Confirmation:
                      </strong>{' '}
                      I confirm that I own or hold explicit written authorization to
                      assess the specified target, and understand this frontend runs in
                      simulated demo mode.
                    </span>
                  </label>

                  {formError && (
                    <p
                      role="alert"
                      className="mt-4 rounded-md border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-2.5 text-xs text-[#EF4444]"
                    >
                      {formError}
                    </p>
                  )}

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#B5B5B5]">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#22C55E]" />
                      Safe Frontend Simulation
                    </span>
                    <RichButton
                      type="submit"
                      disabled={submitting}
                      size="lg"
                      className="h-11 rounded-md bg-[#FFFFFF] px-6 font-display text-xs font-semibold uppercase tracking-wider text-[#050505]"
                    >
                      {submitting ? 'Initializing Demo...' : 'Launch Demo Scan'}
                      <ArrowRight className="h-4 w-4" />
                    </RichButton>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>

        {/* 08 — FINAL CTA */}
        <section className="bg-[#FFFFFF] py-20 text-[#050505] lg:py-28">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#050505]/60">
                  08 — FINAL CALL TO ACTION
                </p>
                <h2 className="mt-4 font-display text-5xl font-bold uppercase leading-[0.94] tracking-[-0.03em] text-[#050505] sm:text-7xl">
                  KNOW YOUR ATTACK SURFACE.
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigate('/app/scans/new')}
                  className="inline-flex h-12 items-center gap-2 rounded-md bg-[#050505] px-7 font-display text-sm font-semibold uppercase tracking-wider text-[#FFFFFF] transition hover:bg-[#191919]"
                >
                  Initialize Scan
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="inline-flex h-12 items-center gap-2 rounded-md border border-[#050505]/30 px-7 font-display text-sm font-semibold uppercase tracking-wider text-[#050505] transition hover:border-[#050505]"
                >
                  Open Dashboard
                </button>
              </div>
            </div>

            <div className="mt-14 grid gap-4 border-t border-[#050505]/15 pt-8 sm:grid-cols-3">
              <div className="flex items-center gap-2 text-xs font-medium text-[#050505]/80">
                <CheckCircle2 className="h-4 w-4" />
                <span>Modular Backend Adapter Ready</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#050505]/80">
                <CheckCircle2 className="h-4 w-4" />
                <span>Zero Client-Side Secret Storage</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#050505]/80">
                <CheckCircle2 className="h-4 w-4" />
                <span>Plain-Text Escaped Evidence Rendering</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-[#292929] bg-[#050505] py-12">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-6 sm:flex-row sm:items-center lg:px-10">
          <div>
            <p className="font-display text-sm font-bold tracking-[0.18em] text-[#FFFFFF]">
              SENTINEL X
            </p>
            <p className="mt-1 font-mono text-xs text-[#B5B5B5]">
              Dynamic Application Security Testing — Frontend Demonstration Shell
            </p>
          </div>
          <div className="flex flex-wrap gap-6 font-mono text-xs uppercase tracking-wider text-[#B5B5B5]">
            <Link to="/dashboard" className="hover:text-[#FFFFFF]">
              Overview
            </Link>
            <Link to="/scans/new" className="hover:text-[#FFFFFF]">
              New Scan
            </Link>
            <Link to="/vulnerabilities" className="hover:text-[#FFFFFF]">
              Findings
            </Link>
            <Link to="/reports" className="hover:text-[#FFFFFF]">
              Reports
            </Link>
            <Link to="/signin" className="hover:text-[#FFFFFF]">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
