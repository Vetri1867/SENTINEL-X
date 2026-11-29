import type { AppSettings, ScanStageKey } from '@/types/sentinel';

export const SCAN_PIPELINE_STAGES: Array<{
  key: ScanStageKey;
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

export const VULNERABILITY_REFERENCE_CATEGORIES = [
  {
    id: 'xss',
    code: '01',
    name: 'Cross-Site Scripting (XSS)',
    cwe: 'CWE-79',
    severity: 'high' as const,
    summary:
      'Identifies unencoded user input reflected or persisted into HTML/DOM contexts, tested initially against DVWS targets.',
    vectors: ['Query parameters', 'Form inputs', 'Reflected error messages'],
    samplePattern: 'Input marker reflected without HTML entity encoding in response body',
  },
  {
    id: 'path-traversal',
    code: '02',
    name: 'Path Traversal',
    cwe: 'CWE-22',
    severity: 'critical' as const,
    summary:
      'Evaluates file and path parameters for missing canonicalization and directory boundary checks.',
    vectors: ['File parameter queries', 'Download/template endpoints', 'Path segments'],
    samplePattern: 'Relative traversal sequence resolves outside intended root directory',
  },
  {
    id: 'security-headers',
    code: '03',
    name: 'Security Configuration & Headers',
    cwe: 'CWE-693',
    severity: 'medium' as const,
    summary:
      'Inspects HTTPS posture, CSP, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, and cookie flags when provided by the scanner.',
    vectors: ['HTTP response headers', 'Set-Cookie attributes', 'TLS/HTTPS enforcement'],
    samplePattern: 'Missing CSP / HSTS / HttpOnly flags observed in response headers',
  },
];

export type HubFeatureId =
  | 'scan-center'
  | 'attack-surface'
  | 'vulnerabilities'
  | 'scan-monitoring'
  | 'http-inspector'
  | 'security-analysis'
  | 'scan-comparison'
  | 'retesting'
  | 'reports'
  | 'history'
  | 'assets'
  | 'settings';

export interface SecurityOperationMeta {
  id: HubFeatureId;
  index: string;
  name: string;
  description: string;
  route: string;
  backendRequirement: string;
}

export const SECURITY_OPERATIONS_CATALOG: SecurityOperationMeta[] = [
  {
    id: 'scan-center',
    index: '01',
    name: 'Scan Center',
    description: 'Configure authorized target URLs, launch scans, and manage active scan jobs.',
    route: '/scans',
    backendRequirement: 'GET/POST /api/scans',
  },
  {
    id: 'attack-surface',
    index: '02',
    name: 'Attack Surface',
    description: 'Explore discovered endpoints, HTTP methods, query parameters, and HTML forms.',
    route: '/attack-surface',
    backendRequirement: 'GET /api/endpoints',
  },
  {
    id: 'vulnerabilities',
    index: '03',
    name: 'Vulnerability Findings',
    description: 'Filter, sort, and triage confirmed XSS, Path Traversal, and scanner findings.',
    route: '/vulnerabilities',
    backendRequirement: 'GET /api/findings',
  },
  {
    id: 'scan-monitoring',
    index: '04',
    name: 'Scan Monitoring',
    description: 'Track real-time backend scan status, stage progress, and scanner log output.',
    route: '/scans/latest/monitor',
    backendRequirement: 'GET /api/scans/:id/status',
  },
  {
    id: 'http-inspector',
    index: '05',
    name: 'HTTP Inspector',
    description: 'Inspect raw HTTP requests, responses, headers, and parameters safely as plain text.',
    route: '/http-inspector',
    backendRequirement: 'GET /api/http-inspector',
  },
  {
    id: 'security-analysis',
    index: '06',
    name: 'Security Analysis',
    description: 'Review HTTPS configuration, security headers, CSP, HSTS, and cookie flags.',
    route: '/security-analysis',
    backendRequirement: 'GET /api/security-analysis',
  },
  {
    id: 'scan-comparison',
    index: '07',
    name: 'Scan Comparison',
    description: 'Diff endpoints and findings between two completed scans to verify fixes.',
    route: '/scan-comparison',
    backendRequirement: 'GET /api/scans/compare',
  },
  {
    id: 'retesting',
    index: '08',
    name: 'Vulnerability Retesting',
    description: 'Re-run targeted verification checks on previously discovered findings.',
    route: '/retesting',
    backendRequirement: 'POST /api/findings/:id/retest',
  },
  {
    id: 'reports',
    index: '09',
    name: 'Security Reports',
    description: 'Preview and download backend-generated assessment reports.',
    route: '/reports',
    backendRequirement: 'GET /api/reports',
  },
  {
    id: 'history',
    index: '10',
    name: 'Scan History',
    description: 'Audit historical scan executions, timestamps, targets, and finding counts.',
    route: '/history',
    backendRequirement: 'GET /api/scans',
  },
  {
    id: 'assets',
    index: '11',
    name: 'Asset Management',
    description: 'Manage authorized web applications and testing targets such as DVWS.',
    route: '/assets',
    backendRequirement: 'GET/POST /api/assets',
  },
  {
    id: 'settings',
    index: '12',
    name: 'Settings',
    description: 'Configure backend API endpoint, polling transport, and interface preferences.',
    route: '/settings',
    backendRequirement: 'Frontend + /health',
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  operatorName: 'Security Operator',
  operatorEmail: '',
  organization: 'SENTINEL X Workspace',
  compactTables: false,
  reducedMotionOverride: 'system',
  notifications: {
    criticalAlerts: true,
    scanCompleted: true,
  },
  apiConfig: {
    baseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
    timeoutMs: 12000,
    monitoringTransport: 'polling',
  },
};
