'use client';

import { createClient } from './supabase/client';
import { applyAutoCalcs, calcTurnaroundDays } from './calculations';
import type { Report, MonthlySummary } from './types';

// ── snake_case DB row → camelCase Report ──────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToReport(row: any): Report {
  return {
    id:                     row.id,
    slNo:                   row.sl_no,
    assignedDate:           row.assigned_date ?? '',
    employeeName:           row.employee_name ?? '',
    clientName:             row.client_name ?? '',
    dataPeriod:             row.data_period ?? '',
    clientType:             row.client_type ?? 'Ongoing',
    reportType:             row.report_type ?? 'Monthly',
    type:                   row.type ?? 'Exit',
    reportFormat:           row.report_format ?? 'Draft',
    rls:                    row.rls ?? '',
    attrition:              row.attrition ?? 'Non-Attrition',
    priority:               row.priority ?? 'Medium',
    reportStatus:           row.report_status ?? 'Yet to Start',
    rawDataStatus:          row.raw_data_status ?? 'Pending',
    qcDate:                 row.qc_date ?? '',
    qcNodeChecks:           row.qc_node_checks ?? 'N/A',
    internalReportingDate:  row.internal_reporting_date ?? '',
    clientReportingDate:    row.client_reporting_date ?? '',
    inferencingSentDate:    row.inferencing_sent_date ?? '',
    inferencingStatus:      row.inferencing_status ?? 'Not Started',
    inferencingDoneDate:    row.inferencing_done_date ?? '',
    qcReviewer:             row.qc_reviewer ?? '',
    qcRemarks:              row.qc_remarks ?? '',
    qcConfirmationDate:     row.qc_confirmation_date ?? '',
    progressPct:            row.progress_pct ?? 0,
    overallStatus:          row.overall_status ?? 'Not Started',
    actualSentDate:         row.actual_sent_date ?? '',
    finalStatus:            row.final_status ?? 'Incomplete',
    onTimeDelayed:          row.on_time_delayed ?? 'Pending',
    delayReason:            row.delay_reason ?? '',
    notesRemarks:           row.notes_remarks ?? '',
    monthYear:              row.month_year ?? '',
    createdAt:              row.created_at ?? '',
    updatedAt:              row.updated_at ?? '',
  };
}

// camelCase Report → snake_case DB row (only updatable fields)
function reportToRow(data: Partial<Report>): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  if (data.assignedDate          !== undefined) row.assigned_date           = data.assignedDate || null;
  if (data.employeeName          !== undefined) row.employee_name           = data.employeeName;
  if (data.clientName            !== undefined) row.client_name             = data.clientName;
  if (data.dataPeriod            !== undefined) row.data_period             = data.dataPeriod;
  if (data.clientType            !== undefined) row.client_type             = data.clientType;
  if (data.reportType            !== undefined) row.report_type             = data.reportType;
  if (data.type                  !== undefined) row.type                    = data.type;
  if (data.reportFormat          !== undefined) row.report_format           = data.reportFormat;
  if (data.rls                   !== undefined) row.rls                     = data.rls;
  if (data.attrition             !== undefined) row.attrition               = data.attrition;
  if (data.priority              !== undefined) row.priority                = data.priority;
  if (data.reportStatus          !== undefined) row.report_status           = data.reportStatus;
  if (data.rawDataStatus         !== undefined) row.raw_data_status         = data.rawDataStatus;
  if (data.qcDate                !== undefined) row.qc_date                 = data.qcDate || null;
  if (data.qcNodeChecks          !== undefined) row.qc_node_checks          = data.qcNodeChecks;
  if (data.internalReportingDate !== undefined) row.internal_reporting_date = data.internalReportingDate || null;
  if (data.clientReportingDate   !== undefined) row.client_reporting_date   = data.clientReportingDate || null;
  if (data.inferencingSentDate   !== undefined) row.inferencing_sent_date   = data.inferencingSentDate || null;
  if (data.inferencingStatus     !== undefined) row.inferencing_status      = data.inferencingStatus;
  if (data.inferencingDoneDate   !== undefined) row.inferencing_done_date   = data.inferencingDoneDate || null;
  if (data.qcReviewer            !== undefined) row.qc_reviewer             = data.qcReviewer;
  if (data.qcRemarks             !== undefined) row.qc_remarks              = data.qcRemarks;
  if (data.qcConfirmationDate    !== undefined) row.qc_confirmation_date    = data.qcConfirmationDate || null;
  if (data.progressPct           !== undefined) row.progress_pct            = data.progressPct;
  if (data.overallStatus         !== undefined) row.overall_status          = data.overallStatus;
  if (data.actualSentDate        !== undefined) row.actual_sent_date        = data.actualSentDate || null;
  if (data.finalStatus           !== undefined) row.final_status            = data.finalStatus;
  if (data.onTimeDelayed         !== undefined) row.on_time_delayed         = data.onTimeDelayed;
  if (data.delayReason           !== undefined) row.delay_reason            = data.delayReason;
  if (data.notesRemarks          !== undefined) row.notes_remarks           = data.notesRemarks;
  if (data.monthYear             !== undefined) row.month_year              = data.monthYear;
  return row;
}

// ── Reports ───────────────────────────────────────────────────────
export async function getReports(): Promise<Report[]> {
  const sb = createClient();
  const { data, error } = await sb
    .from('reports')
    .select('*')
    .order('sl_no', { ascending: false });
  if (error) { console.error('getReports:', error); return []; }
  return (data ?? []).map(rowToReport);
}

export type NewReportData = Omit<Report,
  'id' | 'slNo' | 'progressPct' | 'onTimeDelayed' | 'overallStatus' | 'monthYear' | 'createdAt' | 'updatedAt'
>;

export async function addReport(data: NewReportData): Promise<Report | null> {
  const sb = createClient();
  const { data: { user } } = await sb.auth.getUser();
  const computed = applyAutoCalcs(data);
  const row = {
    ...reportToRow({ ...data, ...computed }),
    created_by: user?.id ?? null,
  };
  const { data: inserted, error } = await sb
    .from('reports')
    .insert(row)
    .select()
    .single();
  if (error) { console.error('addReport:', error); return null; }
  return rowToReport(inserted);
}

export async function updateReport(id: string, data: Partial<Report>): Promise<Report | null> {
  const sb = createClient();
  // Fetch current record to merge before re-computing
  const { data: existing } = await sb.from('reports').select('*').eq('id', id).single();
  if (!existing) return null;
  const merged = { ...rowToReport(existing), ...data };
  const computed = applyAutoCalcs(merged);
  const row = reportToRow({ ...merged, ...computed });
  const { data: updated, error } = await sb
    .from('reports')
    .update(row)
    .eq('id', id)
    .select()
    .single();
  if (error) { console.error('updateReport:', error); return null; }
  return rowToReport(updated);
}

export async function deleteReport(id: string): Promise<void> {
  const sb = createClient();
  const { error } = await sb.from('reports').delete().eq('id', id);
  if (error) console.error('deleteReport:', error);
}

// ── Summaries ─────────────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToSummary(row: any): MonthlySummary {
  return {
    monthYear:        row.month_year,
    totalReports:     row.total_reports,
    completed:        row.completed,
    delayed:          row.delayed,
    onTime:           row.on_time,
    pending:          row.pending,
    avgTurnaroundDays: row.avg_turnaround_days,
    completionRate:   row.completion_rate,
    delayRate:        row.delay_rate,
    byEmployee:       row.by_employee ?? {},
    byClient:         row.by_client ?? {},
    byStatus:         row.by_status ?? {},
    generatedAt:      row.generated_at,
  };
}

export async function getSummaries(): Promise<MonthlySummary[]> {
  const sb = createClient();
  const { data, error } = await sb
    .from('monthly_summaries')
    .select('*')
    .order('month_year', { ascending: false });
  if (error) { console.error('getSummaries:', error); return []; }
  return (data ?? []).map(rowToSummary);
}

export async function generateMonthlySummary(monthYear: string): Promise<MonthlySummary | null> {
  const sb = createClient();
  const { data: rows } = await sb
    .from('reports')
    .select('*')
    .eq('month_year', monthYear);
  const reports = (rows ?? []).map(rowToReport);
  const total = reports.length;
  const completed = reports.filter(r => r.reportStatus === 'Complete' || r.finalStatus === 'Complete').length;
  const delayed   = reports.filter(r => r.onTimeDelayed === 'Delayed').length;
  const onTime    = reports.filter(r => r.onTimeDelayed === 'On-time').length;
  const pending   = total - completed;
  const tds = reports
    .filter(r => r.actualSentDate && r.assignedDate)
    .map(r => calcTurnaroundDays(r.assignedDate, r.actualSentDate));
  const avgTurnaroundDays = tds.length ? Math.round(tds.reduce((a, b) => a + b, 0) / tds.length) : 0;
  const byEmployee: Record<string, number> = {};
  const byClient:   Record<string, number> = {};
  const byStatus:   Record<string, number> = {};
  reports.forEach(r => {
    byEmployee[r.employeeName]  = (byEmployee[r.employeeName]  ?? 0) + 1;
    byClient[r.clientName]      = (byClient[r.clientName]      ?? 0) + 1;
    byStatus[r.reportStatus]    = (byStatus[r.reportStatus]    ?? 0) + 1;
  });
  const summaryRow = {
    month_year:          monthYear,
    total_reports:       total,
    completed,
    delayed,
    on_time:             onTime,
    pending,
    avg_turnaround_days: avgTurnaroundDays,
    completion_rate:     total ? Math.round((completed / total) * 100) : 0,
    delay_rate:          total ? Math.round((delayed   / total) * 100) : 0,
    by_employee:         byEmployee,
    by_client:           byClient,
    by_status:           byStatus,
    generated_at:        new Date().toISOString(),
  };
  const { data, error } = await sb
    .from('monthly_summaries')
    .upsert(summaryRow, { onConflict: 'month_year' })
    .select()
    .single();
  if (error) { console.error('generateSummary:', error); return null; }
  return rowToSummary(data);
}
