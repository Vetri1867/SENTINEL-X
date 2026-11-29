import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { AppShell } from '@/components/layout/AppShell';
import { LoadingState } from '@/components/ui/StateViews';
import { ToastProvider } from '@/hooks/useToast';
import { LandingPage } from '@/pages/LandingPage';
import { SignInPage } from '@/pages/SignInPage';

// Lazy-loaded application pages
const DashboardPage = lazy(() =>
  import('@/pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const ScansPage = lazy(() =>
  import('@/pages/ScansPage').then((m) => ({ default: m.ScansPage })),
);
const NewScanPage = lazy(() =>
  import('@/pages/NewScanPage').then((m) => ({ default: m.NewScanPage })),
);
const ScanDetailPage = lazy(() =>
  import('@/pages/ScanDetailPage').then((m) => ({ default: m.ScanDetailPage })),
);
const LiveScanPage = lazy(() =>
  import('@/pages/LiveScanPage').then((m) => ({ default: m.LiveScanPage })),
);
const AttackSurfacePage = lazy(() =>
  import('@/pages/AttackSurfacePage').then((m) => ({ default: m.AttackSurfacePage })),
);
const AttackSurfaceEndpointPage = lazy(() =>
  import('@/pages/AttackSurfaceEndpointPage').then((m) => ({
    default: m.AttackSurfaceEndpointPage,
  })),
);
const VulnerabilitiesPage = lazy(() =>
  import('@/pages/VulnerabilitiesPage').then((m) => ({ default: m.VulnerabilitiesPage })),
);
const FindingDetailsPage = lazy(() =>
  import('@/pages/FindingDetailsPage').then((m) => ({ default: m.FindingDetailsPage })),
);
const HttpInspectorPage = lazy(() =>
  import('@/pages/HttpInspectorPage').then((m) => ({ default: m.HttpInspectorPage })),
);
const SecurityAnalysisPage = lazy(() =>
  import('@/pages/SecurityAnalysisPage').then((m) => ({ default: m.SecurityAnalysisPage })),
);
const ScanComparisonPage = lazy(() =>
  import('@/pages/ScanComparisonPage').then((m) => ({ default: m.ScanComparisonPage })),
);
const RetestingPage = lazy(() =>
  import('@/pages/RetestingPage').then((m) => ({ default: m.RetestingPage })),
);
const ReportsPage = lazy(() =>
  import('@/pages/ReportsPage').then((m) => ({ default: m.ReportsPage })),
);
const ReportDetailPage = lazy(() =>
  import('@/pages/ReportDetailPage').then((m) => ({ default: m.ReportDetailPage })),
);
const ScanHistoryPage = lazy(() =>
  import('@/pages/ScanHistoryPage').then((m) => ({ default: m.ScanHistoryPage })),
);
const AssetsPage = lazy(() =>
  import('@/pages/AssetsPage').then((m) => ({ default: m.AssetsPage })),
);
const SettingsPage = lazy(() =>
  import('@/pages/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);

function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#050505] px-6 text-center text-[#FFFFFF]">
      <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#777777]">
        404 · ROUTE NOT FOUND
      </span>
      <h1 className="mt-3 font-display text-5xl font-black tracking-tight">
        Surface Not Mapped
      </h1>
      <p className="mt-3 max-w-md text-sm text-[#B5B5B5]">
        The requested route does not exist in the SENTINEL X frontend workspace.
      </p>
      <div className="mt-7 flex gap-3">
        <a
          href="/"
          className="inline-flex min-h-[44px] items-center rounded-md border border-[#292929] bg-[#111111] px-4 py-2 text-xs font-medium text-[#FFFFFF] transition hover:border-[#FFFFFF]/40"
        >
          Landing Page
        </a>
        <a
          href="/dashboard"
          className="inline-flex min-h-[44px] items-center rounded-md bg-[#FFFFFF] px-4 py-2 font-display text-xs font-semibold uppercase tracking-wider text-[#050505]"
        >
          Open Workspace
        </a>
      </div>
    </div>
  );
}

const SuspenseWrapper = ({ children }: { children: React.ReactNode }) => (
  <Suspense
    fallback={
      <div className="mx-auto max-w-4xl p-8">
        <LoadingState label="Loading workspace module..." />
      </div>
    }
  >
    {children}
  </Suspense>
);

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <BrowserRouter>
          <SuspenseWrapper>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/signin" element={<SignInPage />} />

              {/* Application workspace — all inside AppShell */}
              <Route element={<AppShell />}>
                <Route path="/dashboard" element={<DashboardPage />} />

                {/* Scan Center */}
                <Route path="/scans" element={<ScansPage />} />
                <Route path="/scans/new" element={<NewScanPage />} />
                <Route path="/scans/latest/monitor" element={<LiveScanPage />} />
                <Route path="/scans/:scanId" element={<ScanDetailPage />} />
                <Route path="/scans/:scanId/monitor" element={<LiveScanPage />} />

                {/* Attack Surface */}
                <Route path="/attack-surface" element={<AttackSurfacePage />} />
                <Route path="/attack-surface/:endpointId" element={<AttackSurfaceEndpointPage />} />

                {/* Vulnerabilities */}
                <Route path="/vulnerabilities" element={<VulnerabilitiesPage />} />
                <Route path="/vulnerabilities/:findingId" element={<FindingDetailsPage />} />

                {/* Dedicated tools */}
                <Route path="/http-inspector" element={<HttpInspectorPage />} />
                <Route path="/security-analysis" element={<SecurityAnalysisPage />} />
                <Route path="/scan-comparison" element={<ScanComparisonPage />} />
                <Route path="/retesting" element={<RetestingPage />} />

                {/* Reports */}
                <Route path="/reports" element={<ReportsPage />} />
                <Route path="/reports/:reportId" element={<ReportDetailPage />} />

                {/* History, Assets, Settings */}
                <Route path="/history" element={<ScanHistoryPage />} />
                <Route path="/assets" element={<AssetsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>

              {/* Legacy /app redirect */}
              <Route path="/app" element={<Navigate to="/dashboard" replace />} />
              <Route path="/app/*" element={<Navigate to="/dashboard" replace />} />

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </SuspenseWrapper>
        </BrowserRouter>
      </ToastProvider>
    </MotionConfig>
  );
}

export default App;
