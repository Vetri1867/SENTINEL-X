import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, ShieldCheck } from 'lucide-react';
import { CopyButton } from '@/components/copy-button';
import { EvidenceViewer } from '@/components/security/EvidenceViewer';
import {
  FindingStatusBadge,
  SeverityBadge,
} from '@/components/security/SeverityBadge';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/StateViews';
import { useSentinelQuery } from '@/hooks/useSentinelApi';
import { useToast } from '@/hooks/useToast';
import { sentinelApi } from '@/services/apiAdapter';
import type { FindingStatus } from '@/types/sentinel';

export function FindingDetailsPage() {
  const { findingId = '' } = useParams();
  const { pushToast } = useToast();
  const [activeTab, setActiveTab] = useState<'overview' | 'evidence' | 'remediation'>(
    'overview',
  );
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const {
    data: finding,
    loading,
    error,
    reload,
  } = useSentinelQuery(() => sentinelApi.getFindingById(findingId), [findingId]);

  if (loading) return <LoadingState label="Loading finding details (demo)..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!finding) {
    return (
      <EmptyState
        title="Finding Not Found"
        description={`No demonstration finding matched identifier "${findingId}".`}
        action={
          <Link
            to="/app/vulnerabilities"
            className="rounded-md bg-[#FFFFFF] px-4 py-2 font-display text-xs font-semibold uppercase tracking-wider text-[#050505]"
          >
            Back to Vulnerabilities
          </Link>
        }
      />
    );
  }

  const handleStatusChange = async (nextStatus: FindingStatus) => {
    setUpdatingStatus(true);
    try {
      await sentinelApi.updateFindingStatus(finding.id, nextStatus);
      pushToast({
        variant: 'success',
        title: 'Finding status updated (Demo)',
        description: `${finding.id} marked as ${nextStatus.replace('_', ' ')}.`,
      });
      reload();
    } catch {
      pushToast({
        variant: 'error',
        title: 'Failed to update status',
      });
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/app/vulnerabilities"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#B5B5B5] transition hover:text-[#FFFFFF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Vulnerabilities
        </Link>
      </div>

      {/* Finding Header */}
      <div className="rounded-xl border border-[#292929] bg-[#111111] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-xs text-[#B5B5B5]">{finding.id}</span>
              <SeverityBadge severity={finding.severity} />
              <FindingStatusBadge status={finding.status} />
              <span className="rounded border border-[#292929] bg-[#050505] px-2 py-0.5 font-mono text-[11px] text-[#B5B5B5]">
                {finding.cwe} · CVSS {finding.cvssScore?.toFixed(1) ?? 'N/A'}
              </span>
              <span className="rounded border border-[#292929] bg-[#191919] px-2 py-0.5 font-mono text-[10px] uppercase text-[#B5B5B5]">
                DEMO FINDING
              </span>
            </div>

            <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#FFFFFF] sm:text-3xl">
              {finding.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-[#292929] bg-[#050505] px-3.5 py-2.5">
              <span className="rounded bg-[#191919] px-2 py-0.5 font-mono text-xs font-semibold text-[#FFFFFF]">
                {finding.method}
              </span>
              <code className="min-w-0 flex-1 truncate font-mono text-xs text-[#FFFFFF]">
                {finding.affectedUrl}
              </code>
              <span className="font-mono text-xs text-[#B5B5B5]">
                param: <strong className="text-[#FFFFFF]">{finding.parameter}</strong>
              </span>
              <CopyButton
                value={finding.affectedUrl}
                size="sm"
                className="border border-[#292929] bg-[#111111] text-[#B5B5B5]"
                onClick={() =>
                  pushToast({
                    variant: 'info',
                    title: 'Endpoint URL copied',
                  })
                }
              />
            </div>
          </div>

          <div className="w-full shrink-0 sm:w-56">
            <label
              htmlFor="finding-status-select"
              className="block font-mono text-[10px] uppercase tracking-widest text-[#B5B5B5]"
            >
              Triage Status
            </label>
            <select
              id="finding-status-select"
              value={finding.status}
              disabled={updatingStatus}
              onChange={(e) => handleStatusChange(e.target.value as FindingStatus)}
              className="mt-1.5 w-full rounded-md border border-[#292929] bg-[#050505] px-3 py-2 font-mono text-xs text-[#FFFFFF] focus:border-[#FFFFFF] focus:outline-none disabled:opacity-50"
            >
              <option value="open">Open</option>
              <option value="triaged">Triaged</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="false_positive">False Positive</option>
            </select>
            <p className="mt-2 font-mono text-[11px] text-[#B5B5B5]">
              Scan: {finding.scanId} ·{' '}
              {new Date(finding.discoveredAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Finding detail sections"
          className="mt-6 flex flex-wrap gap-2 border-t border-[#292929] pt-4"
        >
          {(
            [
              { id: 'overview', label: 'Overview & Impact' },
              { id: 'evidence', label: 'Plain-Text Evidence' },
              { id: 'remediation', label: 'Remediation & References' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-md px-3.5 py-2 font-mono text-xs uppercase tracking-wider transition ${
                activeTab === tab.id
                  ? 'bg-[#FFFFFF] text-[#050505] font-semibold'
                  : 'border border-[#292929] bg-[#050505] text-[#B5B5B5] hover:text-[#FFFFFF]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Panels */}
      {activeTab === 'overview' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-[#292929] bg-[#111111] p-6">
            <h2 className="font-display text-lg font-semibold text-[#FFFFFF]">
              Vulnerability Description
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#B5B5B5]">
              {finding.description}
            </p>
          </div>

          <div className="rounded-xl border border-[#292929] bg-[#111111] p-6">
            <h2 className="font-display text-lg font-semibold text-[#FFFFFF]">
              Security Impact
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#B5B5B5]">
              {finding.impact}
            </p>
          </div>

          <div className="rounded-xl border border-[#292929] bg-[#111111] p-6 lg:col-span-2">
            <h2 className="font-display text-lg font-semibold text-[#FFFFFF]">
              Detection Indicator
            </h2>
            <p className="mt-2 font-mono text-xs text-[#FFFFFF]">
              {finding.evidence.indicator}
            </p>
          </div>
        </div>
      )}

      {activeTab === 'evidence' && (
        <div className="space-y-4">
          <div className="rounded-lg border border-[#292929] bg-[#111111] px-4 py-3 font-mono text-xs text-[#B5B5B5]">
            Safe Rendering Guarantee: All captured HTTP artifacts and payloads are
            rendered strictly as escaped plain text. HTML/JS is never executed.
          </div>
          <EvidenceViewer
            title="Test Payload Vector"
            badge="PLAIN TEXT"
            content={finding.evidence.payload ?? ''}
          />
          <EvidenceViewer
            title="HTTP Request Snapshot (Demo)"
            badge={finding.method}
            content={finding.evidence.request ?? ''}
          />
          <EvidenceViewer
            title="HTTP Response Snippet (Demo)"
            badge="ESCAPED"
            content={finding.evidence.responseSnippet ?? ''}
          />
        </div>
      )}

      {activeTab === 'remediation' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-[#292929] bg-[#111111] p-6">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-[#22C55E]" />
              <h2 className="font-display text-lg font-semibold text-[#FFFFFF]">
                Recommended Remediation
              </h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#B5B5B5]">
              {finding.remediation}
            </p>
          </div>

          <div className="rounded-xl border border-[#292929] bg-[#111111] p-6">
            <h2 className="font-display text-base font-semibold text-[#FFFFFF]">
              Standards &amp; References
            </h2>
            <ul className="mt-3 space-y-2">
              {finding.references.map((ref) => (
                <li
                  key={ref}
                  className="flex items-center gap-2 font-mono text-xs text-[#B5B5B5]"
                >
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#60A5FA]" />
                  <span>{ref}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
