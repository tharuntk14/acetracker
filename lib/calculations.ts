import { PROGRESS_MAP } from './constants';
import type { Report, ReportStatus, OnTimeStatus, InferencingStatus, FinalStatus } from './types';

export function calcProgress(status: ReportStatus): number {
  return PROGRESS_MAP[status] ?? 0;
}

export function calcOnTimeDelayed(
  actualSentDate: string,
  clientReportingDate: string,
): OnTimeStatus {
  if (!actualSentDate || !clientReportingDate) return 'Pending';
  const sent     = new Date(actualSentDate);
  const deadline = new Date(clientReportingDate);
  if (isNaN(sent.getTime()) || isNaN(deadline.getTime())) return 'Pending';
  return sent > deadline ? 'Delayed' : 'On-time';
}

export function calcOverallStatus(
  reportStatus: ReportStatus,
  inferencingStatus: InferencingStatus,
  finalStatus: FinalStatus,
): string {
  if (finalStatus === 'Complete') return 'Complete';
  if (reportStatus === 'Cancelled') return 'Cancelled';
  if (reportStatus === 'On Hold') return 'On Hold';
  if (reportStatus === 'Yet to Start') return 'Not Started';
  if (inferencingStatus === 'Sent' || inferencingStatus === 'In Progress') return 'Inferencing';
  if (reportStatus === 'QC Pending' || reportStatus === 'QC In Progress') return 'Under QC';
  if (reportStatus === 'QC Done') return 'Ready to Send';
  if (reportStatus === 'Sent to Client') return 'Sent';
  if (reportStatus === 'Rework') return 'Rework';
  if (reportStatus === 'In Progress') return 'In Progress';
  return reportStatus;
}

export function calcMonthYear(dateStr: string): string {
  if (!dateStr) {
    const now = new Date();
    return now.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }).replace(' ', '-');
  }
  const d = new Date(dateStr + 'T00:00:00');
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }).replace(' ', '-');
}

const MON_MAP: Record<string, number> = {
  Jan:0, Feb:1, Mar:2,  Apr:3,  May:4,  Jun:5,
  Jul:6, Aug:7, Sep:8,  Oct:9,  Nov:10, Dec:11,
};
const FULL_MON: Record<string, string> = {
  Jan:'January', Feb:'February', Mar:'March',    Apr:'April',
  May:'May',     Jun:'June',     Jul:'July',      Aug:'August',
  Sep:'September',Oct:'October', Nov:'November',  Dec:'December',
};

export function formatMonthYear(monthYear: string): string {
  if (!monthYear) return monthYear;
  const [mon, yr] = monthYear.split('-');
  return `${FULL_MON[mon] ?? mon} ${yr}`;
}

export function parseMonthYearMs(monthYear: string): number {
  const [mon, yr] = monthYear.split('-');
  return new Date(parseInt(yr), MON_MAP[mon] ?? 0).getTime();
}

export function applyAutoCalcs(report: Partial<Report>): Partial<Report> {
  const progressPct  = calcProgress((report.reportStatus as ReportStatus) ?? 'Yet to Start');
  const onTimeDelayed = calcOnTimeDelayed(
    report.actualSentDate ?? '',
    report.clientReportingDate ?? '',
  );
  const overallStatus = calcOverallStatus(
    (report.reportStatus as ReportStatus) ?? 'Yet to Start',
    (report.inferencingStatus as InferencingStatus) ?? 'Not Started',
    (report.finalStatus as FinalStatus) ?? 'Incomplete',
  );
  const monthYear = calcMonthYear(report.assignedDate ?? '');
  return { ...report, progressPct, onTimeDelayed, overallStatus, monthYear };
}

export function calcTurnaroundDays(assignedDate: string, actualSentDate: string): number {
  if (!assignedDate || !actualSentDate) return 0;
  const a = new Date(assignedDate + 'T00:00:00');
  const b = new Date(actualSentDate + 'T00:00:00');
  if (isNaN(a.getTime()) || isNaN(b.getTime())) return 0;
  return Math.max(0, Math.round((b.getTime() - a.getTime()) / 86400000));
}
