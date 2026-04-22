export type Priority = 'High' | 'Medium' | 'Low';
export type ClientType = 'New' | 'Ongoing';
export type OnTimeStatus = 'On-time' | 'Delayed' | 'Pending';
export type AttritionType = 'Attrition' | 'Non-Attrition';

export type ReportStatus =
  | 'Yet to Start'
  | 'In Progress'
  | 'QC Pending'
  | 'QC In Progress'
  | 'QC Done'
  | 'Sent to Client'
  | 'Complete'
  | 'On Hold'
  | 'Rework'
  | 'Cancelled';

export type InferencingStatus = 'Not Started' | 'Sent' | 'In Progress' | 'Done' | 'N/A';
export type NodeCheckResult = 'Pass' | 'Fail' | 'Partial' | 'N/A';
export type FinalStatus = 'Complete' | 'Incomplete' | 'In Progress';

export interface Report {
  id: string;
  slNo: number;
  assignedDate: string;       // ISO date string
  employeeName: string;
  clientName: string;
  dataPeriod: string;
  clientType: ClientType;
  reportType: string;
  type: string;
  reportFormat: string;
  rls: string;
  attrition: AttritionType;
  priority: Priority;
  reportStatus: ReportStatus;
  rawDataStatus: string;
  qcDate: string;
  qcNodeChecks: NodeCheckResult;
  internalReportingDate: string;
  clientReportingDate: string;
  inferencingSentDate: string;
  inferencingStatus: InferencingStatus;
  inferencingDoneDate: string;
  qcReviewer: string;
  qcRemarks: string;
  qcConfirmationDate: string;
  progressPct: number;         // auto-calculated
  overallStatus: string;       // auto-calculated
  actualSentDate: string;
  finalStatus: FinalStatus;
  onTimeDelayed: OnTimeStatus; // auto-calculated
  delayReason: string;
  notesRemarks: string;
  createdAt: string;
  updatedAt: string;
  monthYear: string;           // "Apr-2026"
}

export interface MonthlySummary {
  monthYear: string;
  totalReports: number;
  completed: number;
  delayed: number;
  onTime: number;
  pending: number;
  avgTurnaroundDays: number;
  completionRate: number;
  delayRate: number;
  byEmployee: Record<string, number>;
  byClient: Record<string, number>;
  byStatus: Record<string, number>;
  generatedAt: string;
}
