import type { ReportStatus } from './types';

export const REPORT_STATUS_OPTIONS: ReportStatus[] = [
  'Yet to Start', 'In Progress', 'QC Pending', 'QC In Progress',
  'QC Done', 'Sent to Client', 'Complete', 'On Hold', 'Rework', 'Cancelled',
];

export const PROGRESS_MAP: Record<ReportStatus, number> = {
  'Yet to Start':    0,
  'In Progress':     35,
  'QC Pending':      60,
  'QC In Progress':  75,
  'QC Done':         88,
  'Sent to Client':  95,
  'Complete':        100,
  'On Hold':         25,
  'Rework':          50,
  'Cancelled':       0,
};

export const REPORT_TYPE_OPTIONS = [
  'Monthly', 'Weekly', 'Quarterly', 'Annual', 'Ad-hoc', 'Campaign',
];

// Survey / engagement type (from AceNgage Excel tracker)
export const TYPE_OPTIONS = [
  'Exit', 'NHE', 'Web Survey', 'Stay Survey', 'CE',
];

// Output format / delivery format
export const REPORT_FORMAT_OPTIONS = [
  'Dashboard', 'Draft', 'PPT', 'Review', 'Rework', 'Excel',
];

export const RAW_DATA_STATUS_OPTIONS = [
  'Ready', 'Pending', 'Missing', 'Partial', 'N/A',
];

export const NODE_CHECK_OPTIONS = ['Pass', 'Fail', 'Partial', 'N/A'] as const;

export const INFERENCING_STATUS_OPTIONS = [
  'Not Started', 'Sent', 'In Progress', 'Done', 'N/A',
] as const;

export const FINAL_STATUS_OPTIONS = ['Incomplete', 'In Progress', 'Complete'] as const;

export const PRIORITY_OPTIONS = ['High', 'Medium', 'Low'] as const;

export const CLIENT_TYPE_OPTIONS = ['New', 'Ongoing'] as const;

export const ATTRITION_OPTIONS = ['Attrition', 'Non-Attrition'] as const;

export const ROLE_OPTIONS = ['Analytics Team Lead', 'Analytics Team Member'] as const;

export const STATUS_BADGE: Record<string, string> = {
  'Complete':        'badge-green',
  'Sent to Client':  'badge-blue',
  'QC Done':         'badge-blue',
  'QC In Progress':  'badge-purple',
  'QC Pending':      'badge-purple',
  'In Progress':     'badge-accent',
  'Yet to Start':    'badge-muted',
  'On Hold':         'badge-amber',
  'Rework':          'badge-orange',
  'Cancelled':       'badge-red',
};

export const PRIORITY_BADGE: Record<string, string> = {
  'High':   'badge-red',
  'Medium': 'badge-amber',
  'Low':    'badge-green',
};

export const CHART_COLORS = [
  '#00A5A8', '#F5821F', '#34D399', '#F87171',
  '#FBBF24', '#60A5FA', '#A78BFA', '#2DD4BF',
];
