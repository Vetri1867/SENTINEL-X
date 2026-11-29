import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, FileText } from 'lucide-react';
import { ErrorState, IntegrationPendingState, LoadingState } from '@/components/ui/StateViews';
import { useSentinelQuery } from '@/hooks/useSentinelApi';
import { useToast } from '@/hooks/useToast';
import { sentinelApi } from '@/services/apiAdapter';
import type { ReportFormat } from '@/types/sentinel';

export function ReportDetailPage() {
  const { reportId = '' } = useParams();
  const { pushToast } = useToast();

  const { data: report, loading, error, reload } = useSentinelQuery(
    () => sentinelApi.getReportById(reportId),
    [reportId],
  );

  const [downloading, setDownloading] = useState(false);

  const handleDownload = async (format: ReportFormat) => {
    if (!report) return;
    setDownloading(true);
    try {
      const generated = await sentinelApi.generateReport(report.scanId, format);
      pushToast({
        variant: 'success',
        title: 'Report generated',
        description: `${generated.id} (${generated.format}) ready for download.`,
      });
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Download failed',
        description: err instanceof Error ? err.message : 'Unable to generate report',
      });
    } finally {
      setDownloading(false);
    }
  };

  if (loading) return <LoadingState label="Loading report details from backend..." />;
  if (error || !report) {
    return (
      <ErrorState
        message={error ?? `Report "${reportId}" not found in backend.`}
        onRetry={reload}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/reports"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#777777] transition hover:text-[#FFFFFF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Reports
        </Link>
      </div>

      {/* Report Header */}
      <div className="rounded-xl border border-[#292929] bg-[#111111] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-xs text-[#777777]">{report.id}</span>
              <span className="rounded border border-[#292929] bg-[#050505] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#B5B5B5]">
                {report.format}
              </span>
            </div>

            <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#FFFFFF] sm:text-3xl">
              {report.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-[#B5B5B5]">
              <span>Target: <code className="font-mono text-[#FFFFFF]">{report.targetUrl}</code></span>
              <span>Generated: {new Date(report.generatedAt).toLocaleString()}</span>
              <span>Scan: {report.scanName} ({report.scanId})</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleDownload(report.format as ReportFormat)}
              disabled={downloading}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#FFFFFF] px-3.5 py-2 font-display text-xs font-semibold uppercase tracking-wider text-[#050505] transition hover:bg-[#E5E5E5] disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              {downloading ? 'Generating...' : `Download ${report.format}`}
            </button>
            <button
              type="button"
              onClick={() => handleDownload('JSON')}
              disabled={downloading}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#292929] bg-[#191919] px-3 py-2 text-xs font-medium text-[#FFFFFF] transition hover:border-[#FFFFFF]/40"
            >
              <FileText className="h-3.5 w-3.5" />
              JSON
            </button>
          </div>
        </div>
      </div>

      {/* Severity Breakdown */}
      <div className="rounded-xl border border-[#292929] bg-[#111111] p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#777777]">
              FINDING SUMMARY
            </p>
            <h2 className="mt-0.5 font-display text-lg font-semibold text-[#FFFFFF]">
              Severity Distribution
            </h2>
          </div>
          <span className="font-mono text-xs text-[#777777]">
            Total: {report.totalFindings}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {([
            { key: 'critical', label: 'Critical', count: report.severityBreakdown.critical, color: '#EF4444' },
            { key: 'high', label: 'High', count: report.severityBreakdown.high, color: '#F97316' },
            { key: 'medium', label: 'Medium', count: report.severityBreakdown.medium, color: '#EAB308' },
            { key: 'low', label: 'Low', count: report.severityBreakdown.low, color: '#22C55E' },
          ] as const).map((item) => (
            <div
              key={item.key}
              className="flex items-center gap-2 rounded-lg border bg-[#050505] px-4 py-2.5"
              style={{ borderColor: `${item.color}40`, backgroundColor: `${item.color}10` }}
            >
              <span className="font-display text-xl font-bold" style={{ color: item.color }}>
                {item.count}
              </span>
              <span className="font-mono text-xs uppercase tracking-wider" style={{ color: item.color }}>
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Executive Summary */}
      <div className="rounded-xl border border-[#292929] bg-[#111111] p-6">
        <div className="mb-4 flex items-center justify-between border-b border-[#292929] pb-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#777777]">
              EXECUTIVE SUMMARY
            </p>
            <h2 className="mt-0.5 font-display text-lg font-semibold text-[#FFFFFF]">
              Assessment Overview
            </h2>
          </div>
        </div>

        <div className="prose prose-invert max-w-none text-sm text-[#B5B5B5]">
          <p className="whitespace-pre-wrap">{report.executiveSummary}</p>
        </div>
      </div>

      {/* Backend Integration Status */}
      <IntegrationPendingState
        feature="Report Formats (PDF, SARIF, CSV)"
        description="Additional export formats require backend report generation endpoints. Currently only JSON preview is available from frontend."
        expectedContract="POST /api/reports (with format parameter), GET /api/reports/:id/download"
      />

      <IntegrationPendingState
        feature="Finding Details in Report"
        description="Detailed finding listings with evidence require the backend to include finding references in the report payload."
        expectedContract="GET /api/reports/:id with findingDetails=true"
      />
    </div>
  );
}