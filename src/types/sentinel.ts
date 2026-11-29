export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';

export type ScanProfile = 'quick' | 'standard' | 'deep' | 'xss-path-traversal';

export type ScanStatus = 'queued' | 'running' | 'completed' | 'cancelled' | 'failed';

export type ScanStageKey =
  | 'initializing'
  | 'target_validation'
  | 'endpoint_discovery'
  | 'parameter_analysis'
  | 'security_testing'
  | 'result_analysis'
  | 'report_generation';

export interface ScanStageInfo {
  key: ScanStageKey;
  label: string;
  description?: string;
  status: 'pending' | 'active' | 'completed' | 'cancelled' | 'failed';
  progress?: number;
  durationMs?: number;
}

export interface ScanEventLog {
  id: string;
  timestamp: string;
  stage?: string;
  level: 'info' | 'warn' | 'finding' | 'error';
  message: string;
}

export interface SeverityCounts {
  critical: number;
  high: number;
  medium: number;
  low: number;
  info?: number;
}

export interface ScanSummary {
  id: string;
  name: string;
  targetUrl: string;
  profile?: string;
  status: ScanStatus;
  startedAt: string;
  completedAt?: string;
  durationSeconds?: number;
  endpointsDiscovered?: number;
  requestsSent?: number;
  progressPercent?: number;
  currentStage?: string;
  vulnerabilityCounts: SeverityCounts;
}

export interface LiveScanState {
  scanId: string;
  name: string;
  targetUrl: string;
  profile?: string;
  status: ScanStatus;
  overallProgress?: number;
  currentStage?: string;
  stages?: ScanStageInfo[];
  logs?: ScanEventLog[];
  endpointsDiscovered?: number;
  requestsSent?: number;
  findingsDetected?: number;
  startedAt: string;
  completedAt?: string;
  errorDetails?: string;
}

export interface NewScanInput {
  name: string;
  targetUrl: string;
  profile: ScanProfile;
  includePaths: string;
  excludePaths: string;
  categories: string[];
  authConfirmed: boolean;
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'OPTIONS' | 'HEAD';

export interface EndpointParameter {
  name: string;
  location: 'query' | 'body' | 'path' | 'header' | 'cookie' | 'form';
  type?: string;
  tested?: boolean;
}

export interface DiscoveredForm {
  action: string;
  method: string;
  fields: string[];
}

export interface DiscoveredEndpoint {
  id: string;
  scanId?: string;
  path: string;
  fullUrl: string;
  methods: HttpMethod[];
  statusCode?: number;
  authRequired?: boolean;
  riskLevel?: Severity;
  parameters: EndpointParameter[];
  forms?: DiscoveredForm[];
  responseTimeMs?: number;
  contentType?: string;
  lastTestedAt?: string;
  findingsCount?: number;
}

export type FindingStatus =
  | 'open'
  | 'triaged'
  | 'in_progress'
  | 'resolved'
  | 'false_positive';

export interface VulnerabilityEvidence {
  payload?: string;
  request?: string;
  responseSnippet?: string;
  indicator?: string;
}

export interface VulnerabilityFinding {
  id: string;
  title: string;
  category: string;
  cwe?: string;
  confidence?: 'high' | 'medium' | 'low';
  cvssScore?: number;
  severity: Severity;
  affectedUrl: string;
  endpointId?: string;
  method: HttpMethod;
  parameter: string;
  discoveredAt: string;
  scanId: string;
  status: FindingStatus;
  description: string;
  beginnerExplanation?: string;
  impact: string;
  evidence: VulnerabilityEvidence;
  remediation: string;
  references: string[];
}

export interface HttpTransaction {
  id: string;
  scanId: string;
  findingId?: string;
  endpoint: string;
  method: HttpMethod;
  statusCode: number;
  requestHeaders: Record<string, string>;
  requestBody: string;
  responseHeaders: Record<string, string>;
  responseBody: string;
  rawRequest: string;
  rawResponse: string;
  capturedAt: string;
}

export interface SecurityHeaderCheck {
  id: string;
  targetUrl: string;
  checkName: string;
  category: 'https' | 'headers' | 'cookies';
  observedValue: string | null;
  expectedConfiguration: string;
  status: 'pass' | 'warning' | 'fail' | 'not_checked';
  details: string;
}

export interface RegisteredAsset {
  id: string;
  name: string;
  baseUrl: string;
  environment: 'local' | 'staging' | 'production';
  description?: string;
  lastScanAt?: string;
  lastScanStatus?: ScanStatus;
  openFindingsCount?: number;
}

export type ReportFormat = 'PDF' | 'JSON' | 'SARIF' | 'CSV';

export interface SecurityReport {
  id: string;
  title: string;
  scanId: string;
  scanName: string;
  targetUrl: string;
  generatedAt: string;
  format: ReportFormat;
  executiveSummary: string;
  totalFindings: number;
  severityBreakdown: SeverityCounts;
}

export interface RecentActivityItem {
  id: string;
  type: 'scan_completed' | 'scan_failed' | 'finding_detected' | 'retest_completed' | 'scan_running';
  title: string;
  subtitle: string;
  timestamp: string;
  href: string;
}

export interface DashboardOverview {
  metrics: {
    totalScans: number;
    completedScans: number;
    runningScans: number;
    failedScans: number;
    totalConfirmedFindings: number;
    criticalFindings: number;
    highFindings: number;
    registeredApplications: number;
  };
  severityDistribution: Array<{
    severity: string;
    key: Severity;
    count: number;
    color: string;
  }>;
  recentActivity: RecentActivityItem[];
  supportedCapabilities: string[];
}

export interface BackendHealth {
  connected: boolean;
  status: 'connected' | 'offline' | 'error';
  baseUrl: string;
  message: string;
  checkedAt: string;
  scannerVersion?: string;
  supportedCapabilities?: string[];
}

export interface AppSettings {
  operatorName: string;
  operatorEmail: string;
  organization: string;
  compactTables: boolean;
  reducedMotionOverride: 'system' | 'always' | 'never';
  notifications: {
    criticalAlerts: boolean;
    scanCompleted: boolean;
  };
  apiConfig: {
    baseUrl: string;
    timeoutMs: number;
    monitoringTransport: 'polling' | 'sse' | 'websocket';
  };
}
