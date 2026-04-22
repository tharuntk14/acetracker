'use client';

import { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import type { Report } from '@/lib/types';
import {
  REPORT_STATUS_OPTIONS, REPORT_TYPE_OPTIONS, TYPE_OPTIONS, REPORT_FORMAT_OPTIONS,
  RAW_DATA_STATUS_OPTIONS, NODE_CHECK_OPTIONS, INFERENCING_STATUS_OPTIONS,
  FINAL_STATUS_OPTIONS, PRIORITY_OPTIONS, CLIENT_TYPE_OPTIONS, ATTRITION_OPTIONS,
} from '@/lib/constants';
import { applyAutoCalcs } from '@/lib/calculations';

type FormData = Omit<Report, 'id' | 'slNo' | 'progressPct' | 'onTimeDelayed' | 'overallStatus' | 'monthYear' | 'createdAt' | 'updatedAt'>;

const BLANK: FormData = {
  assignedDate: '', employeeName: '', clientName: '', dataPeriod: '',
  clientType: 'Ongoing', reportType: 'Monthly', type: 'Exit', reportFormat: 'Draft',
  rls: '', attrition: 'Non-Attrition', priority: 'Medium',
  reportStatus: 'Yet to Start', rawDataStatus: 'Pending',
  qcDate: '', qcNodeChecks: 'N/A', internalReportingDate: '',
  clientReportingDate: '', inferencingSentDate: '', inferencingStatus: 'Not Started',
  inferencingDoneDate: '', qcReviewer: '', qcRemarks: '', qcConfirmationDate: '',
  actualSentDate: '', finalStatus: 'Incomplete', delayReason: '', notesRemarks: '',
};

interface FieldProps {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  span?: number;
}
function Field({ label, required, children, span }: FieldProps) {
  return (
    <div style={{ gridColumn: span ? `span ${span}` : undefined }}>
      <label className="label">{label}{required && <span style={{ color: 'var(--red)', marginLeft: 2 }}>*</span>}</label>
      {children}
    </div>
  );
}

interface SectionProps { title: string; children: React.ReactNode }
function Section({ title, children }: SectionProps) {
  return (
    <div>
      <div style={{
        fontSize: 10.5, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
        color: 'var(--accent)', marginBottom: 12, paddingBottom: 8,
        borderBottom: '1px solid var(--border-subtle)',
      }}>
        {title}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 14px' }}>
        {children}
      </div>
    </div>
  );
}

interface AutoField { label: string; value: string | number; color?: string }
function AutoCalcRow({ fields }: { fields: AutoField[] }) {
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: `repeat(${fields.length}, 1fr)`,
      gap: 10, background: 'var(--bg-base)', borderRadius: 10,
      border: '1px solid var(--border-subtle)', padding: '10px 14px',
    }}>
      {fields.map(f => (
        <div key={f.label}>
          <div className="label">{f.label}</div>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: f.color || 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            {f.value}
          </div>
        </div>
      ))}
    </div>
  );
}

interface ReportModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: FormData) => void;
  initial?: Report | null;
  saving?: boolean;
  currentUserName?: string;
}

export default function ReportModal({ open, onClose, onSave, initial, saving = false, currentUserName = '' }: ReportModalProps) {
  const [form, setForm] = useState<FormData>(BLANK);

  useEffect(() => {
    if (open) {
      setForm(initial
        ? {
            assignedDate: initial.assignedDate,
            employeeName: initial.employeeName || currentUserName,
            clientName: initial.clientName, dataPeriod: initial.dataPeriod,
            clientType: initial.clientType, reportType: initial.reportType,
            type: initial.type, reportFormat: initial.reportFormat ?? 'Draft', rls: initial.rls, attrition: initial.attrition,
            priority: initial.priority, reportStatus: initial.reportStatus,
            rawDataStatus: initial.rawDataStatus, qcDate: initial.qcDate,
            qcNodeChecks: initial.qcNodeChecks, internalReportingDate: initial.internalReportingDate,
            clientReportingDate: initial.clientReportingDate,
            inferencingSentDate: initial.inferencingSentDate,
            inferencingStatus: initial.inferencingStatus, inferencingDoneDate: initial.inferencingDoneDate,
            qcReviewer: initial.qcReviewer, qcRemarks: initial.qcRemarks,
            qcConfirmationDate: initial.qcConfirmationDate, actualSentDate: initial.actualSentDate,
            finalStatus: initial.finalStatus, delayReason: initial.delayReason,
            notesRemarks: initial.notesRemarks,
          }
        : { ...BLANK, employeeName: currentUserName }
      );
    }
  }, [open, initial, currentUserName]);

  function set(key: keyof FormData, value: string) {
    setForm(f => ({ ...f, [key]: value }));
  }

  if (!open) return null;

  // Live auto-calcs preview
  const preview = applyAutoCalcs(form);
  const progressColor = (preview.progressPct ?? 0) === 100 ? 'var(--green)'
    : (preview.progressPct ?? 0) >= 60 ? 'var(--accent)' : 'var(--amber)';
  const onTimeColor = preview.onTimeDelayed === 'On-time' ? 'var(--green)'
    : preview.onTimeDelayed === 'Delayed' ? 'var(--red)' : 'var(--text-muted)';

  function handleSave() {
    if (!form.assignedDate || !form.clientName) {
      alert('Please fill in: Assigned Date and Client Name');
      return;
    }
    onSave(form);
    onClose();
  }

  return (
    <div className="modal-overlay animate-fade-in" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-box animate-slide-up">
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '18px 22px 16px', borderBottom: '1px solid var(--border-subtle)',
        }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: '-0.025em', color: 'var(--text-primary)' }}>
              {initial ? 'Edit Report' : 'New Report'}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
              {initial ? `SL #${initial.slNo}` : 'Auto-calculations update in real time'}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, padding: 7, cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}
          >
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 20, overflowY: 'auto', maxHeight: '70vh' }}>

          {/* Auto-calc strip */}
          <AutoCalcRow fields={[
            { label: 'Progress', value: `${preview.progressPct ?? 0}%`, color: progressColor },
            { label: 'On-time / Delayed', value: preview.onTimeDelayed ?? 'Pending', color: onTimeColor },
            { label: 'Overall Status', value: preview.overallStatus ?? '—' },
          ]} />

          {/* Section 1: Basic Info */}
          <Section title="Basic Information">
            <Field label="Assigned Date" required>
              <input type="date" className="input" value={form.assignedDate} onChange={e => set('assignedDate', e.target.value)} />
            </Field>
            <Field label="Client Name" required>
              <input type="text" className="input" placeholder="e.g. Infosys" value={form.clientName} onChange={e => set('clientName', e.target.value)} />
            </Field>
            <Field label="Data Period / Campaign">
              <input type="text" className="input" placeholder="e.g. Mar 2026" value={form.dataPeriod} onChange={e => set('dataPeriod', e.target.value)} />
            </Field>
            <Field label="Client Type">
              <select className="input" value={form.clientType} onChange={e => set('clientType', e.target.value)}>
                {CLIENT_TYPE_OPTIONS.map(o => <option key={o}>{o}</option>)}
              </select>
            </Field>
            <Field label="Priority">
              <select className="input" value={form.priority} onChange={e => set('priority', e.target.value)}>
                {PRIORITY_OPTIONS.map(o => <option key={o}>{o}</option>)}
              </select>
            </Field>
            <Field label="Report Type">
              <select className="input" value={form.reportType} onChange={e => set('reportType', e.target.value)}>
                {REPORT_TYPE_OPTIONS.map(o => <option key={o}>{o}</option>)}
              </select>
            </Field>
            <Field label="Survey Type">
              <select className="input" value={form.type} onChange={e => set('type', e.target.value)}>
                {TYPE_OPTIONS.map(o => <option key={o}>{o}</option>)}
              </select>
            </Field>
            <Field label="Report Format">
              <select className="input" value={form.reportFormat} onChange={e => set('reportFormat', e.target.value)}>
                {REPORT_FORMAT_OPTIONS.map(o => <option key={o}>{o}</option>)}
              </select>
            </Field>
            <Field label="RLS">
              <input type="text" className="input" placeholder="e.g. L1" value={form.rls} onChange={e => set('rls', e.target.value)} />
            </Field>
            <Field label="Attrition">
              <select className="input" value={form.attrition} onChange={e => set('attrition', e.target.value)}>
                {ATTRITION_OPTIONS.map(o => <option key={o}>{o}</option>)}
              </select>
            </Field>
          </Section>

          {/* Section 2: Dates & Deadlines */}
          <Section title="Dates & Deadlines">
            <Field label="Internal Reporting Date">
              <input type="date" className="input" value={form.internalReportingDate} onChange={e => set('internalReportingDate', e.target.value)} />
            </Field>
            <Field label="Client Reporting Date (Deadline)">
              <input type="date" className="input" value={form.clientReportingDate} onChange={e => set('clientReportingDate', e.target.value)} />
            </Field>
            <Field label="Actual Report Sent Date">
              <input type="date" className="input" value={form.actualSentDate} onChange={e => set('actualSentDate', e.target.value)} />
            </Field>
          </Section>

          {/* Section 3: Status & Progress */}
          <Section title="Status & Progress">
            <Field label="Report Status" required>
              <select className="input" value={form.reportStatus} onChange={e => set('reportStatus', e.target.value)}>
                {REPORT_STATUS_OPTIONS.map(o => <option key={o}>{o}</option>)}
              </select>
            </Field>
            <Field label="Raw Data Status">
              <select className="input" value={form.rawDataStatus} onChange={e => set('rawDataStatus', e.target.value)}>
                {RAW_DATA_STATUS_OPTIONS.map(o => <option key={o}>{o}</option>)}
              </select>
            </Field>
            <Field label="Final Status">
              <select className="input" value={form.finalStatus} onChange={e => set('finalStatus', e.target.value)}>
                {FINAL_STATUS_OPTIONS.map(o => <option key={o}>{o}</option>)}
              </select>
            </Field>
            {preview.onTimeDelayed === 'Delayed' ? (
              <Field label="Delay Reason" span={2}>
                <input type="text" className="input" placeholder="Reason for delay..." value={form.delayReason} onChange={e => set('delayReason', e.target.value)} />
              </Field>
            ) : null}
          </Section>

          {/* Section 4: Inferencing */}
          <Section title="Inferencing">
            <Field label="Inferencing Sent Date">
              <input type="date" className="input" value={form.inferencingSentDate} onChange={e => set('inferencingSentDate', e.target.value)} />
            </Field>
            <Field label="Inferencing Status">
              <select className="input" value={form.inferencingStatus} onChange={e => set('inferencingStatus', e.target.value)}>
                {INFERENCING_STATUS_OPTIONS.map(o => <option key={o}>{o}</option>)}
              </select>
            </Field>
            <Field label="Inferencing Done Date">
              <input type="date" className="input" value={form.inferencingDoneDate} onChange={e => set('inferencingDoneDate', e.target.value)} />
            </Field>
          </Section>

          {/* Section 5: QC */}
          <Section title="QC Review">
            <Field label="QC Date">
              <input type="date" className="input" value={form.qcDate} onChange={e => set('qcDate', e.target.value)} />
            </Field>
            <Field label="QC Node Checks">
              <select className="input" value={form.qcNodeChecks} onChange={e => set('qcNodeChecks', e.target.value)}>
                {NODE_CHECK_OPTIONS.map(o => <option key={o}>{o}</option>)}
              </select>
            </Field>
            <Field label="QC Reviewer">
              <input type="text" className="input" placeholder="Reviewer name" value={form.qcReviewer} onChange={e => set('qcReviewer', e.target.value)} />
            </Field>
            <Field label="QC Confirmation Date">
              <input type="date" className="input" value={form.qcConfirmationDate} onChange={e => set('qcConfirmationDate', e.target.value)} />
            </Field>
            <Field label="QC Remarks" span={2}>
              <input type="text" className="input" placeholder="QC notes..." value={form.qcRemarks} onChange={e => set('qcRemarks', e.target.value)} />
            </Field>
          </Section>

          {/* Notes */}
          <div>
            <label className="label">Notes / Remarks</label>
            <textarea
              className="input"
              style={{ resize: 'vertical', minHeight: 72 }}
              placeholder="Any additional notes..."
              value={form.notesRemarks}
              onChange={e => set('notesRemarks', e.target.value)}
            />
          </div>

        </div>

        {/* Footer */}
        <div style={{
          borderTop: '1px solid var(--border-subtle)',
          padding: '14px 22px',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 8,
          background: 'var(--bg-elevated)',
          borderBottomLeftRadius: 18,
          borderBottomRightRadius: 18,
        }}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ opacity: saving ? 0.65 : 1 }}>
            {saving
              ? <span style={{ width: 13, height: 13, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
              : <Save size={13} strokeWidth={2.5} />}
            {saving ? 'Saving…' : initial ? 'Save Changes' : 'Add Report'}
          </button>
        </div>
      </div>
    </div>
  );
}
