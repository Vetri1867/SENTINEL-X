import { useState, type FormEvent } from 'react';
import { CheckCircle2, PlugZap, Save, Shield } from 'lucide-react';
import { ErrorState, LoadingState } from '@/components/ui/StateViews';
import { useSentinelQuery } from '@/hooks/useSentinelApi';
import { useToast } from '@/hooks/useToast';
import { sentinelApi } from '@/services/apiAdapter';
import type { AppSettings } from '@/types/sentinel';

export function SettingsPage() {
  const { pushToast } = useToast();
  const {
    data: initialSettings,
    loading,
    error,
    reload,
  } = useSentinelQuery(() => sentinelApi.getSettings(), []);

  const [draft, setDraft] = useState<AppSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [testingConn, setTestingConn] = useState(false);
  const [connResult, setConnResult] = useState<string | null>(null);

  const form = draft ?? initialSettings;
  const setForm = (next: AppSettings) => setDraft(next);

  if (loading || !form) return <LoadingState label="Loading settings..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await sentinelApi.saveSettings(form);
      setForm(updated);
      pushToast({
        variant: 'success',
        title: 'Settings saved (Demo)',
        description: 'Workspace preferences updated in frontend session state.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTestConnection = async () => {
    setTestingConn(true);
    setConnResult(null);
    try {
      const res = await sentinelApi.checkHealth();
      setConnResult(res.message);
      pushToast({
        variant: 'info',
        title: 'Adapter status checked',
        description: res.connected ? 'Backend is reachable.' : 'Backend is unreachable. Frontend operates in DEMO mode.',
      });
    } finally {
      setTestingConn(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#292929] pb-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#B5B5B5]">
            WORKSPACE CONFIGURATION · PLACEHOLDER
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#FFFFFF]">
            Settings &amp; Backend Adapter
          </h1>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-md bg-[#FFFFFF] px-4 py-2 font-display text-xs font-semibold uppercase tracking-wider text-[#050505] transition hover:bg-white disabled:opacity-50"
        >
          <Save className="h-3.5 w-3.5" />
          {saving ? 'Saving...' : 'Save Preferences'}
        </button>
      </div>

      {/* Backend Connection Status */}
      <section className="rounded-xl border border-[#292929] bg-[#111111] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <PlugZap className="h-4 w-4 text-[#60A5FA]" />
              <h2 className="font-display text-lg font-semibold text-[#FFFFFF]">
                Backend Connection Status
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#B5B5B5]">
              Central API adapter is currently bound to{' '}
              <code className="text-[#FFFFFF]">MockSentinelAdapter</code>.
            </p>
          </div>
          <span className="rounded border border-[#EAB308]/40 bg-[#EAB308]/10 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-[#EAB308]">
            DISCONNECTED · DEMO MODE
          </span>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label
              htmlFor="api-base-url"
              className="block font-mono text-xs uppercase tracking-wider text-[#B5B5B5]"
            >
              API Base URL Placeholder
            </label>
            <input
              id="api-base-url"
              type="url"
              value={form.apiConfig.baseUrl}
              onChange={(e) =>
                setForm({
                  ...form,
                  apiConfig: { ...form.apiConfig, baseUrl: e.target.value },
                })
              }
              className="mt-1.5 w-full rounded-md border border-[#292929] bg-[#050505] px-3.5 py-2.5 font-mono text-xs text-[#FFFFFF] focus:border-[#FFFFFF] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="api-timeout"
              className="block font-mono text-xs uppercase tracking-wider text-[#B5B5B5]"
            >
              Request Timeout (ms)
            </label>
            <input
              id="api-timeout"
              type="number"
              value={form.apiConfig.timeoutMs}
              onChange={(e) =>
                setForm({
                  ...form,
                  apiConfig: {
                    ...form.apiConfig,
                    timeoutMs: Number(e.target.value) || 15000,
                  },
                })
              }
              className="mt-1.5 w-full rounded-md border border-[#292929] bg-[#050505] px-3.5 py-2.5 font-mono text-xs text-[#FFFFFF] focus:border-[#FFFFFF] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#B5B5B5]">
            <Shield className="h-3.5 w-3.5 text-[#22C55E]" />
            No API keys or secrets are stored in frontend source code.
          </span>
          <button
            type="button"
            disabled={testingConn}
            onClick={handleTestConnection}
            className="rounded-md border border-[#292929] bg-[#191919] px-3.5 py-2 font-mono text-xs text-[#FFFFFF] transition hover:border-[#FFFFFF]/40"
          >
            {testingConn ? 'Checking...' : 'Check Adapter Status'}
          </button>
        </div>

        {connResult && (
          <p className="mt-3 rounded-md border border-[#292929] bg-[#050505] px-3.5 py-2.5 font-mono text-xs text-[#B5B5B5]">
            {connResult}
          </p>
        )}
      </section>

      {/* Operator Profile Placeholder */}
      <section className="rounded-xl border border-[#292929] bg-[#111111] p-6">
        <h2 className="font-display text-lg font-semibold text-[#FFFFFF]">
          Operator Profile (Placeholder)
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="operator-name"
              className="block font-mono text-xs uppercase tracking-wider text-[#B5B5B5]"
            >
              Operator Name
            </label>
            <input
              id="operator-name"
              type="text"
              value={form.operatorName}
              onChange={(e) => setForm({ ...form, operatorName: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-[#292929] bg-[#050505] px-3.5 py-2.5 text-sm text-[#FFFFFF]"
            />
          </div>

          <div>
            <label
              htmlFor="operator-email"
              className="block font-mono text-xs uppercase tracking-wider text-[#B5B5B5]"
            >
              Operator Email
            </label>
            <input
              id="operator-email"
              type="email"
              value={form.operatorEmail}
              onChange={(e) => setForm({ ...form, operatorEmail: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-[#292929] bg-[#050505] px-3.5 py-2.5 font-mono text-xs text-[#FFFFFF]"
            />
          </div>

          <div>
            <label
              htmlFor="operator-org"
              className="block font-mono text-xs uppercase tracking-wider text-[#B5B5B5]"
            >
              Organization
            </label>
            <input
              id="operator-org"
              type="text"
              value={form.organization}
              onChange={(e) => setForm({ ...form, organization: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-[#292929] bg-[#050505] px-3.5 py-2.5 text-sm text-[#FFFFFF]"
            />
          </div>
        </div>
      </section>

      {/* Theme & Notification Preferences */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-xl border border-[#292929] bg-[#111111] p-6">
          <h2 className="font-display text-lg font-semibold text-[#FFFFFF]">
            Display &amp; Motion Preferences
          </h2>

          <div className="mt-4 space-y-4">
            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#292929] bg-[#050505] px-3.5 py-3">
              <span className="text-xs text-[#FFFFFF]">Compact Data Tables</span>
              <input
                type="checkbox"
                checked={form.compactTables}
                onChange={(e) =>
                  setForm({ ...form, compactTables: e.target.checked })
                }
                className="h-4 w-4 accent-[#FFFFFF]"
              />
            </label>
          </div>
        </section>

        <section className="rounded-xl border border-[#292929] bg-[#111111] p-6">
          <h2 className="font-display text-lg font-semibold text-[#FFFFFF]">
            Notification Preferences
          </h2>

          <div className="mt-4 space-y-3">
            {(
              [
                {
                  key: 'criticalAlerts',
                  label: 'Critical & High Finding Alerts',
                },
                {
                  key: 'scanCompleted',
                  label: 'Scan Completion Summaries',
                },
              ] as const
            ).map((item) => (
              <label
                key={item.key}
                className="flex cursor-pointer items-center justify-between rounded-lg border border-[#292929] bg-[#050505] px-3.5 py-3"
              >
                <span className="flex items-center gap-2 text-xs text-[#FFFFFF]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#B5B5B5]" />
                  {item.label}
                </span>
                <input
                  type="checkbox"
                  checked={form.notifications[item.key]}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      notifications: {
                        ...form.notifications,
                        [item.key]: e.target.checked,
                      },
                    })
                  }
                  className="h-4 w-4 accent-[#FFFFFF]"
                />
              </label>
            ))}
          </div>
        </section>
      </div>
    </form>
  );
}
