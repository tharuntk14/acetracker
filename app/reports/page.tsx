'use client';

import { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import AppShell from '@/components/layout/AppShell';
import ReportModal from '@/components/reports/ReportModal';
import { getReports, addReport, updateReport, deleteReport } from '@/lib/store';
import type { NewReportData } from '@/lib/store';
import { STATUS_BADGE, PRIORITY_BADGE } from '@/lib/constants';
import type { Report } from '@/lib/types';
import { Plus, Pencil, Trash2, Search, ChevronUp, ChevronDown, RefreshCw } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { formatMonthYear } from '@/lib/calculations';

type SortKey = keyof Report;

function fmt(d: string) {
  if (!d) return '—';
  try { return new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); }
  catch { return d; }
}

function ProgressBar({ pct }: { pct: number }) {
  const color = pct === 100 ? 'var(--green)' : pct >= 60 ? 'var(--accent)' : 'var(--amber)';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span style={{ fontSize: 11, color: 'var(--text-muted)', minWidth: 28 }}>{pct}%</span>
    </div>
  );
}

function ReportsContent() {
  const router      = useRouter();
  const searchParams = useSearchParams();

  const [reports, setReports]         = useState<Report[]>([]);
  const [loading, setLoading]         = useState(true);
  const [saving, setSaving]           = useState(false);
  const [modalOpen, setModalOpen]     = useState(false);
  const [editing, setEditing]         = useState<Report | null>(null);
  const [search, setSearch]           = useState('');
  const [filterEmployee, setFilterEmployee] = useState('all');
  const [filterClient, setFilterClient]     = useState('all');
  const [filterStatus, setFilterStatus]     = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterMonth, setFilterMonth]       = useState('all');
  const [sortKey, setSortKey]         = useState<SortKey>('slNo');
  const [sortDir, setSortDir]         = useState<'asc' | 'desc'>('desc');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [currentUserName, setCurrentUserName] = useState('');
  const [isLead, setIsLead]           = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setReports(await getReports());
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    if (searchParams.get('action') === 'add') {
      setModalOpen(true);
      router.replace('/reports');
    }
    // Load current user profile
    const sb = createClient();
    sb.auth.getUser().then(async ({ data }) => {
      const u = data.user;
      if (!u) return;
      const { data: profile } = await sb.from('profiles').select('full_name, role').eq('id', u.id).single();
      const name = profile?.full_name || u.user_metadata?.full_name || u.email?.split('@')[0] || 'User';
      setCurrentUserName(name);
      setIsLead(profile?.role === 'Analytics Team Lead');
    });
  }, []);

  function handleSort(key: SortKey) {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  }

  const employees = Array.from(new Set(reports.map(r => r.employeeName))).sort();
  const clients   = Array.from(new Set(reports.map(r => r.clientName))).sort();
  const statuses  = Array.from(new Set(reports.map(r => r.reportStatus))).sort();
  const months    = Array.from(new Set(reports.map(r => r.monthYear).filter(Boolean))).sort().reverse();

  const filtered = reports
    .filter(r => {
      if (filterEmployee !== 'all' && r.employeeName !== filterEmployee) return false;
      if (filterClient   !== 'all' && r.clientName   !== filterClient)   return false;
      if (filterStatus   !== 'all' && r.reportStatus !== filterStatus)   return false;
      if (filterPriority !== 'all' && r.priority     !== filterPriority) return false;
      if (filterMonth    !== 'all' && r.monthYear    !== filterMonth)    return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          r.clientName.toLowerCase().includes(q) ||
          r.employeeName.toLowerCase().includes(q) ||
          r.dataPeriod.toLowerCase().includes(q) ||
          r.reportStatus.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => {
      const av = a[sortKey] ?? '';
      const bv = b[sortKey] ?? '';
      const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
      return sortDir === 'asc' ? cmp : -cmp;
    });

  function SortIcon({ col }: { col: SortKey }) {
    if (sortKey !== col) return <ChevronDown size={10} style={{ opacity: 0.3 }} />;
    return sortDir === 'asc' ? <ChevronUp size={10} /> : <ChevronDown size={10} />;
  }
  function ThSort({ label, col, style }: { label: string; col: SortKey; style?: React.CSSProperties }) {
    return (
      <th onClick={() => handleSort(col)} style={{ cursor: 'pointer', userSelect: 'none', ...style }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
          {label} <SortIcon col={col} />
        </span>
      </th>
    );
  }

  async function handleDelete(id: string) {
    await deleteReport(id);
    setDeleteConfirm(null);
    await load();
  }

  async function handleSave(data: NewReportData) {
    setSaving(true);
    if (editing) await updateReport(editing.id, data);
    else await addReport(data);
    setEditing(null);
    await load();
    setSaving(false);
  }

  // Filters: Team members don't see Employee filter (they only see their own)
  const filterDefs = [
    { label: 'Month',    allLabel: 'All Months',    value: filterMonth,    set: setFilterMonth,    opts: months.map(m => ({ val: m, label: formatMonthYear(m) })) },
    ...(isLead ? [{ label: 'Employee', allLabel: 'All Employees', value: filterEmployee, set: setFilterEmployee, opts: employees.map(e => ({ val: e, label: e })) }] : []),
    { label: 'Client',   allLabel: 'All Clients',   value: filterClient,   set: setFilterClient,   opts: clients.map(c => ({ val: c, label: c })) },
    { label: 'Status',   allLabel: 'All Statuses',  value: filterStatus,   set: setFilterStatus,   opts: statuses.map(s => ({ val: s, label: s })) },
    { label: 'Priority', allLabel: 'All Priorities', value: filterPriority, set: setFilterPriority, opts: ['High', 'Medium', 'Low'].map(p => ({ val: p, label: p })) },
  ];

  return (
    <AppShell
      title="Reports"
      subtitle={loading ? 'Loading…' : `${filtered.length} of ${reports.length} records`}
      action={
        <button className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true); }}>
          <Plus size={14} strokeWidth={3} /> Add Report
        </button>
      }
    >
      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14, alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 180px', minWidth: 160 }}>
          <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
          <input type="text" className="input" style={{ paddingLeft: 30 }} placeholder="Search client, employee…"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {filterDefs.map(f => (
          <select key={f.label} className="input" style={{ flex: '0 0 auto', width: 'auto', minWidth: 110 }}
            value={f.value} onChange={e => f.set(e.target.value)}>
            <option value="all">{f.allLabel}</option>
            {f.opts.map(o => <option key={o.val} value={o.val}>{o.label}</option>)}
          </select>
        ))}
      </div>

      {/* Table */}
      <div className="surface" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200, gap: 10, color: 'var(--text-muted)' }}>
            <RefreshCw size={15} style={{ animation: 'spin 0.8s linear infinite' }} />
            Loading reports…
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="ace-table">
              <thead>
                <tr>
                  <ThSort label="#"        col="slNo"               style={{ width: 44 }} />
                  <ThSort label="Employee" col="employeeName" />
                  <ThSort label="Client"   col="clientName" />
                  <ThSort label="Period"   col="dataPeriod" />
                  <ThSort label="Type"     col="reportType" />
                  <ThSort label="Priority" col="priority"            style={{ width: 80 }} />
                  <ThSort label="Status"   col="reportStatus" />
                  <ThSort label="Progress" col="progressPct"         style={{ width: 130 }} />
                  <ThSort label="Deadline" col="clientReportingDate" />
                  <ThSort label="Timing"   col="onTimeDelayed"       style={{ width: 90 }} />
                  <th style={{ width: 80 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={11} style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)' }}>
                      {reports.length === 0 ? 'No reports yet — add your first one above.' : 'No reports match your filters.'}
                    </td>
                  </tr>
                ) : filtered.map(r => (
                  <tr key={r.id}>
                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{r.slNo}</td>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>{r.employeeName}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{r.clientName}</td>
                    <td style={{ fontSize: 12 }}>{r.dataPeriod || '—'}</td>
                    <td style={{ fontSize: 12 }}>{r.reportType}</td>
                    <td><span className={`badge ${PRIORITY_BADGE[r.priority] || 'badge-muted'}`}>{r.priority}</span></td>
                    <td><span className={`badge ${STATUS_BADGE[r.reportStatus] || 'badge-muted'}`}>{r.reportStatus}</span></td>
                    <td><ProgressBar pct={r.progressPct} /></td>
                    <td style={{ fontSize: 12, whiteSpace: 'nowrap' }}>{fmt(r.clientReportingDate)}</td>
                    <td>
                      <span className={`badge ${
                        r.onTimeDelayed === 'On-time' ? 'badge-green' :
                        r.onTimeDelayed === 'Delayed' ? 'badge-red' : 'badge-muted'
                      }`}>{r.onTimeDelayed}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="btn btn-ghost" style={{ padding: '5px 7px' }}
                          onClick={() => { setEditing(r); setModalOpen(true); }} title="Edit">
                          <Pencil size={12} />
                        </button>
                        <button className="btn btn-danger" style={{ padding: '5px 7px' }}
                          onClick={() => setDeleteConfirm(r.id)} title="Delete">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="modal-overlay animate-fade-in" onClick={() => setDeleteConfirm(null)}>
          <div style={{
            background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 14,
            padding: 24, maxWidth: 360, width: '100%',
            boxShadow: '0 20px 60px rgba(0,0,0,0.6)', animation: 'slideUp 0.2s ease forwards',
          }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Delete report?</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
              This cannot be undone. The record will be permanently removed.
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm)}>
                <Trash2 size={13} /> Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <ReportModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        onSave={handleSave}
        initial={editing}
        saving={saving}
        currentUserName={currentUserName}
      />
    </AppShell>
  );
}

export default function ReportsPage() {
  return <Suspense><ReportsContent /></Suspense>;
}
