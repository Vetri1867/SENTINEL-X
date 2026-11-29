import { useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  FileText,
  GitCompare,
  Globe,
  History,
  LayoutGrid,
  Menu,
  Network,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Server,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  User,
  X,
} from 'lucide-react';
import { useBackendHealth } from '@/hooks/useBackendHealth';
import { cn } from '@/lib/utils';

const NAV_GROUPS = [
  {
    label: 'Control',
    items: [
      { to: '/dashboard', label: 'Operations Hub', icon: LayoutGrid, end: true },
      { to: '/scans', label: 'Scan Center', icon: Network, end: true },
      { to: '/scans/new', label: 'New Scan', icon: Plus, end: true },
      { to: '/scans/latest/monitor', label: 'Scan Monitoring', icon: Activity, end: false },
    ],
  },
  {
    label: 'Discovery & Triage',
    items: [
      { to: '/attack-surface', label: 'Attack Surface', icon: Globe, end: false },
      { to: '/vulnerabilities', label: 'Findings', icon: ShieldAlert, end: false },
      { to: '/http-inspector', label: 'HTTP Inspector', icon: Terminal, end: true },
      { to: '/security-analysis', label: 'Security Analysis', icon: ShieldCheck, end: true },
    ],
  },
  {
    label: 'Verification & Ops',
    items: [
      { to: '/scan-comparison', label: 'Scan Comparison', icon: GitCompare, end: true },
      { to: '/retesting', label: 'Retesting', icon: RotateCcw, end: true },
      { to: '/reports', label: 'Reports', icon: FileText, end: false },
      { to: '/history', label: 'Scan History', icon: History, end: true },
      { to: '/assets', label: 'Assets', icon: Server, end: true },
      { to: '/settings', label: 'Settings', icon: Settings, end: true },
    ],
  },
];

function getRouteLabel(pathname: string): string {
  if (pathname === '/dashboard') return 'Security Operations Hub';
  if (pathname === '/scans') return 'Scan Center';
  if (pathname === '/scans/new') return 'New Security Scan';
  if (pathname.endsWith('/monitor')) return 'Scan Monitoring';
  if (pathname.startsWith('/scans/')) return 'Scan Details';
  if (pathname.startsWith('/attack-surface/')) return 'Endpoint Details';
  if (pathname.startsWith('/attack-surface')) return 'Attack Surface';
  if (pathname.startsWith('/vulnerabilities/')) return 'Vulnerability Details';
  if (pathname.startsWith('/vulnerabilities')) return 'Vulnerability Findings';
  if (pathname.startsWith('/http-inspector')) return 'HTTP Request / Response Inspector';
  if (pathname.startsWith('/security-analysis')) return 'Security Configuration Analysis';
  if (pathname.startsWith('/scan-comparison')) return 'Scan Comparison';
  if (pathname.startsWith('/retesting')) return 'Vulnerability Retesting';
  if (pathname.startsWith('/reports/')) return 'Report Details';
  if (pathname.startsWith('/reports')) return 'Security Reports';
  if (pathname.startsWith('/history')) return 'Scan History';
  if (pathname.startsWith('/assets')) return 'Asset Management';
  if (pathname.startsWith('/settings')) return 'Settings';
  return 'Workspace';
}

export function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { health, checking, refresh } = useBackendHealth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');

  const handleQuickSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = quickQuery.trim();
    navigate(
      trimmed
        ? `/vulnerabilities?q=${encodeURIComponent(trimmed)}`
        : '/vulnerabilities',
    );
    setMobileOpen(false);
    setMobileSearchOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0B0B0B] px-3 py-4">
      <div>
        <div className="flex items-center justify-between border-b border-[#292929] px-2 pb-4">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-[#FFFFFF] font-display text-xs font-bold text-[#050505]">
              SX
            </span>
            <div className="leading-none">
              <span className="font-display text-xs font-bold tracking-[0.18em] text-[#FFFFFF]">
                SENTINEL X
              </span>
              <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-widest text-[#777777]">
                DAST PLATFORM
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded text-[#B5B5B5] hover:text-[#FFFFFF] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav aria-label="Application navigation" className="mt-5 space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="px-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#777777]">
                {group.label}
              </p>
              <div className="mt-1.5 space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          'flex min-h-[40px] items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium transition-colors',
                          isActive
                            ? 'bg-[#FFFFFF] text-[#050505]'
                            : 'text-[#B5B5B5] hover:bg-[#191919] hover:text-[#FFFFFF]',
                        )
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="mt-6 rounded-lg border border-[#292929] bg-[#111111] p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#FFFFFF]">
            {health.connected ? 'BACKEND ONLINE' : 'BACKEND OFFLINE'}
          </span>
          <span
            className={cn(
              'h-2 w-2 rounded-full',
              health.connected ? 'bg-[#22C55E]' : 'bg-[#EF4444]',
            )}
          />
        </div>
        <p className="mt-1.5 truncate font-mono text-[10px] text-[#777777]">
          {health.baseUrl}
        </p>
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <Link
            to="/settings"
            onClick={() => setMobileOpen(false)}
            className="font-mono text-[10px] uppercase tracking-wider text-[#FFFFFF] underline-offset-4 hover:underline"
          >
            API Settings
          </Link>
          <button
            type="button"
            onClick={refresh}
            aria-label="Refresh backend connection check"
            className="rounded border border-[#292929] px-1.5 py-1 font-mono text-[10px] text-[#B5B5B5] hover:text-[#FFFFFF]"
          >
            {checking ? '...' : 'Ping'}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#050505] text-[#FFFFFF]">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-[#292929] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] overflow-y-auto border-r border-[#292929]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[#292929] bg-[#050505]/95 backdrop-blur-md">
          <div className="flex h-14 items-center justify-between gap-2 px-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-md border border-[#292929] bg-[#111111] text-[#FFFFFF] lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>

              <div className="min-w-0">
                <span className="hidden font-mono text-[10px] uppercase tracking-widest text-[#777777] sm:block">
                  SENTINEL X WORKSPACE
                </span>
                <h2 className="truncate font-display text-sm font-semibold text-[#FFFFFF] sm:text-base">
                  {getRouteLabel(location.pathname)}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Desktop Global Search */}
              <form onSubmit={handleQuickSearch} className="hidden md:block">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#777777]" />
                  <input
                    type="search"
                    value={quickQuery}
                    onChange={(e) => setQuickQuery(e.target.value)}
                    placeholder="Search findings or endpoints..."
                    aria-label="Global search"
                    className="h-9 w-52 rounded-md border border-[#292929] bg-[#111111] pl-8 pr-3 font-mono text-xs text-[#FFFFFF] placeholder:text-[#777777] focus:border-[#FFFFFF] focus:outline-none lg:w-64"
                  />
                </div>
              </form>

              {/* Mobile Search Toggle */}
              <button
                type="button"
                onClick={() => setMobileSearchOpen((v) => !v)}
                aria-label="Toggle search"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-[#292929] bg-[#111111] text-[#B5B5B5] md:hidden"
              >
                <Search className="h-4 w-4" />
              </button>

              {/* Backend Health Indicator */}
              <button
                type="button"
                onClick={refresh}
                title={health.message}
                aria-label={`Backend status: ${health.connected ? 'Connected' : 'Offline'}. Click to re-check.`}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#292929] bg-[#111111] px-2.5 font-mono text-[11px] text-[#FFFFFF] transition hover:border-[#FFFFFF]/40"
              >
                <span
                  className={cn(
                    'h-2 w-2 rounded-full',
                    health.connected ? 'bg-[#22C55E]' : 'bg-[#EF4444]',
                  )}
                />
                <span className="hidden sm:inline">
                  {health.connected ? 'API Connected' : 'API Offline'}
                </span>
                <RefreshCw
                  className={cn('h-3 w-3 text-[#777777]', checking && 'animate-spin')}
                />
              </button>

              {/* Notifications Popover Trigger */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  aria-label="Notifications"
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-[#292929] bg-[#111111] text-[#B5B5B5] hover:text-[#FFFFFF]"
                >
                  <Bell className="h-4 w-4" />
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-72 rounded-xl border border-[#292929] bg-[#111111] p-4 shadow-2xl">
                    <div className="flex items-center justify-between border-b border-[#292929] pb-2">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-[#FFFFFF]">
                        System Notifications
                      </span>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-xs text-[#777777] hover:text-[#FFFFFF]"
                      >
                        Close
                      </button>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-[#B5B5B5]">
                      {health.connected
                        ? 'Backend health check passed. Live scan events appear in Scan Monitoring.'
                        : 'Backend API is currently unreachable. Connect your scanner server in Settings to receive real-time alerts.'}
                    </p>
                  </div>
                )}
              </div>

              {/* Account Menu Link */}
              <Link
                to="/settings"
                aria-label="Operator settings"
                className="hidden min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-[#292929] bg-[#111111] text-[#B5B5B5] hover:text-[#FFFFFF] sm:inline-flex"
              >
                <User className="h-4 w-4" />
              </Link>

              <Link
                to="/scans/new"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#FFFFFF] px-3 font-display text-xs font-semibold uppercase tracking-wider text-[#050505] transition hover:bg-[#B5B5B5]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">New Scan</span>
              </Link>
            </div>
          </div>

          {mobileSearchOpen && (
            <form
              onSubmit={handleQuickSearch}
              className="border-t border-[#292929] bg-[#0B0B0B] px-3 py-2.5 md:hidden"
            >
              <div className="flex gap-2">
                <input
                  type="search"
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  placeholder="Search findings, CWE, URL..."
                  className="min-h-[42px] flex-1 rounded-md border border-[#292929] bg-[#111111] px-3 font-mono text-xs text-[#FFFFFF] placeholder:text-[#777777]"
                />
                <button
                  type="submit"
                  className="min-h-[42px] rounded-md bg-[#FFFFFF] px-4 font-display text-xs font-semibold uppercase tracking-wider text-[#050505]"
                >
                  Search
                </button>
              </div>
            </form>
          )}
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-3 py-5 sm:px-6 sm:py-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
