import { DEFAULT_SETTINGS } from '@/data/mockData';
import type {
  AppSettings,
  BackendHealth,
  DashboardOverview,
  DiscoveredEndpoint,
  FindingStatus,
  HttpTransaction,
  LiveScanState,
  NewScanInput,
  RegisteredAsset,
  ReportFormat,
  ScanSummary,
  SecurityHeaderCheck,
  SecurityReport,
  VulnerabilityFinding,
} from '@/types/sentinel';

const SETTINGS_STORAGE_KEY = 'sentinelx.settings.v1';

export class ApiUnavailableError extends Error {
  readonly statusCode?: number;
  readonly isNotImplemented: boolean;

  constructor(message: string, statusCode?: number, isNotImplemented = false) {
    super(message);
    this.name = 'ApiUnavailableError';
    this.statusCode = statusCode;
    this.isNotImplemented = isNotImplemented;
  }
}

function loadStoredSettings(): AppSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      notifications: {
        ...DEFAULT_SETTINGS.notifications,
        ...parsed.notifications,
      },
      apiConfig: {
        ...DEFAULT_SETTINGS.apiConfig,
        ...parsed.apiConfig,
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function saveStoredSettings(next: AppSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

async function requestJson<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const settings = loadStoredSettings();
  const baseUrl = settings.apiConfig.baseUrl.replace(/\/+$/, '');
  const timeoutMs = settings.apiConfig.timeoutMs || 12000;

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...init.headers,
      },
      signal: controller.signal,
    });

    if (response.status === 404 || response.status === 501) {
      throw new ApiUnavailableError(
        `Backend endpoint ${path} is not yet implemented on ${baseUrl} (HTTP ${response.status}).`,
        response.status,
        true,
      );
    }

    if (!response.ok) {
      let detail = `Backend returned HTTP ${response.status}`;
      try {
        const errBody = (await response.json()) as { detail?: string; message?: string };
        detail = errBody.detail || errBody.message || detail;
      } catch {
        // Non-JSON error body
      }
      throw new ApiUnavailableError(detail, response.status, false);
    }

    return (await response.json()) as T;
  } catch (err) {
    if (err instanceof ApiUnavailableError) throw err;
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiUnavailableError(
        `Request to ${baseUrl}${path} timed out after ${timeoutMs}ms.`,
      );
    }
    throw new ApiUnavailableError(
      `Unable to reach SENTINEL X backend at ${baseUrl}. Ensure the Python API service is running and CORS is enabled.`,
    );
  } finally {
    window.clearTimeout(timer);
  }
}

export const sentinelApi = {
  getBaseUrl(): string {
    return loadStoredSettings().apiConfig.baseUrl.replace(/\/+$/, '');
  },

  async checkHealth(): Promise<BackendHealth> {
    const baseUrl = this.getBaseUrl();
    const checkedAt = new Date().toISOString();

    for (const healthPath of ['/health', '/api/health']) {
      try {
        const payload = await requestJson<{
          status?: string;
          version?: string;
          capabilities?: string[];
        }>(healthPath);
        return {
          connected: true,
          status: 'connected',
          baseUrl,
          message: `Connected to backend (${payload.status ?? 'ok'}).`,
          checkedAt,
          scannerVersion: payload.version,
          supportedCapabilities: payload.capabilities,
        };
      } catch (err) {
        if (err instanceof ApiUnavailableError && err.statusCode === 404) {
          continue;
        }
        return {
          connected: false,
          status: 'offline',
          baseUrl,
          message:
            err instanceof Error
              ? err.message
              : `Backend unreachable at ${baseUrl}.`,
          checkedAt,
        };
      }
    }

    return {
      connected: false,
      status: 'offline',
      baseUrl,
      message: `No health endpoint found at ${baseUrl}/health or /api/health.`,
      checkedAt,
    };
  },

  getOverview(): Promise<DashboardOverview> {
    return requestJson<DashboardOverview>('/api/overview');
  },

  getScans(): Promise<ScanSummary[]> {
    return requestJson<ScanSummary[]>('/api/scans');
  },

  getScanById(scanId: string): Promise<ScanSummary> {
    return requestJson<ScanSummary>(`/api/scans/${encodeURIComponent(scanId)}`);
  },

  startScan(input: NewScanInput): Promise<ScanSummary> {
    return requestJson<ScanSummary>('/api/scans', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  cancelScan(scanId: string): Promise<ScanSummary> {
    return requestJson<ScanSummary>(
      `/api/scans/${encodeURIComponent(scanId)}/cancel`,
      { method: 'POST' },
    );
  },

  getScanMonitor(scanId: string): Promise<LiveScanState> {
    return requestJson<LiveScanState>(
      `/api/scans/${encodeURIComponent(scanId)}/status`,
    );
  },

  getEndpoints(): Promise<DiscoveredEndpoint[]> {
    return requestJson<DiscoveredEndpoint[]>('/api/endpoints');
  },

  getEndpointById(endpointId: string): Promise<DiscoveredEndpoint> {
    return requestJson<DiscoveredEndpoint>(
      `/api/endpoints/${encodeURIComponent(endpointId)}`,
    );
  },

  getFindings(): Promise<VulnerabilityFinding[]> {
    return requestJson<VulnerabilityFinding[]>('/api/findings');
  },

  getFindingById(findingId: string): Promise<VulnerabilityFinding> {
    return requestJson<VulnerabilityFinding>(
      `/api/findings/${encodeURIComponent(findingId)}`,
    );
  },

  updateFindingStatus(
    findingId: string,
    status: FindingStatus,
  ): Promise<VulnerabilityFinding> {
    return requestJson<VulnerabilityFinding>(
      `/api/findings/${encodeURIComponent(findingId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      },
    );
  },

  retestFinding(findingId: string): Promise<{ status: string; scanId?: string }> {
    return requestJson<{ status: string; scanId?: string }>(
      `/api/findings/${encodeURIComponent(findingId)}/retest`,
      { method: 'POST' },
    );
  },

  getHttpTransactions(): Promise<HttpTransaction[]> {
    return requestJson<HttpTransaction[]>('/api/http-inspector');
  },

  getSecurityChecks(): Promise<SecurityHeaderCheck[]> {
    return requestJson<SecurityHeaderCheck[]>('/api/security-analysis');
  },

  compareScans(baseScanId: string, targetScanId: string): Promise<{
    baseScanId: string;
    targetScanId: string;
    newFindings: VulnerabilityFinding[];
    resolvedFindings: VulnerabilityFinding[];
    persistentFindings: VulnerabilityFinding[];
  }> {
    const params = new URLSearchParams({
      base: baseScanId,
      target: targetScanId,
    });
    return requestJson(`/api/scans/compare?${params.toString()}`);
  },

  getReports(): Promise<SecurityReport[]> {
    return requestJson<SecurityReport[]>('/api/reports');
  },

  getReportById(reportId: string): Promise<SecurityReport> {
    return requestJson<SecurityReport>(
      `/api/reports/${encodeURIComponent(reportId)}`,
    );
  },

  generateReport(scanId: string, format: ReportFormat): Promise<SecurityReport> {
    return requestJson<SecurityReport>('/api/reports', {
      method: 'POST',
      body: JSON.stringify({ scanId, format }),
    });
  },

  getAssets(): Promise<RegisteredAsset[]> {
    return requestJson<RegisteredAsset[]>('/api/assets');
  },

  registerAsset(
    input: Omit<RegisteredAsset, 'id'>,
  ): Promise<RegisteredAsset> {
    return requestJson<RegisteredAsset>('/api/assets', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async getSettings(): Promise<AppSettings> {
    return loadStoredSettings();
  },

  async saveSettings(next: AppSettings): Promise<AppSettings> {
    saveStoredSettings(next);
    return next;
  },
};
