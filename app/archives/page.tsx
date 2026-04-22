'use client';

import { useEffect, useState, useCallback } from 'react';
import AppShell from '@/components/layout/AppShell';
import { getReports, getSummaries, generateMonthlySummary } from '@/lib/store';
import type { MonthlySummary } from '@/lib/types';
import { Archive, RefreshCw, Calendar } from 'lucide-react';

function StatCard({ label, value, color }: { label: string; value: string | number; color?: string }) {
  return (
    <div className="glass-card" style={{ padding: '14px 16px', textAlign: 'center' }}>
      <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.04em', color: color || 'var(--text-primary)' }}>
        {value}
      </div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, fontWeight: 600 }}>{label}</div>
    </div>
  );
}

export default function ArchivesPage() {
  const [summaries, setSummaries]   = useState<MonthlySummary[]>([]);
  const [selected, setSelected]     = useState<MonthlySummary | null>(null);
  const [generating, setGenerating] = useState(false);
  const [loading, setLoading]       = useState(true);
  const [dateFrom, setDateFrom]     = useState('');
  const [dateTo, setDateTo]         = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const all = (await getSummaries()).slice().sort((a, b) => b.monthYear.localeCompare(a.monthYear));
    setSummaries(all);
    if (all.length > 0) setSelected(prev => prev ?? all[0]);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleGenerate() {
    setGenerating(true);
    const reports = await getReports();
    let filtered = reports;
    if (dateFrom) filtered = filtered.filter(r => r.assignedDate >= dateFrom);
    if (dateTo)   filtered = filtered.filter(r => r.assignedDate <= dateTo);
    const months = Array.from(new Set(filtered.map(r => r.monthYear).filter(Boolean)));
    await Promise.all(months.map(m => generateMonthlySummary(m)));
    await load();
    setGenerating(false);
  }

  const MON_MAP: Record<string, string> = {
    Jan:'01',Feb:'02',Mar:'03',Apr:'04',May:'05',Jun:'06',
    Jul:'07',Aug:'08',Sep:'09',Oct:'10',Nov:'11',Dec:'12',
  };

  const displayedSummaries = summaries.filter(s => {
    if (!dateFrom && !dateTo) return true;
    const [mon, yr] = s.monthYear.split('-');
    const d = `${yr}-${MON_MAP[mon] ?? '01'}-01`;
    if (dateFrom && d < dateFrom) return false;
    if (dateTo   && d > dateTo)   return false;
    return true;
  });

  return (
    <AppShell
      title="Archives"
      subtitle="Monthly summaries & historical data"
      action={
        <button className="btn btn-ghost" onClick={handleGenerate} disabled={generating}>
          <RefreshCw size={13} style={{ animation: generating ? 'spin 1s linear infinite' : 'none' }} />
          {generating ? 'Generating…' : 'Generate Summaries'}
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </button>
      }
    >
      {/* Date range filter */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, flexWrap: 'wrap',
        background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)',
        borderRadius: 12, padding: '10px 14px',
      }}>
        <Calendar size={14} color="var(--accent)" style={{ flexShrink: 0 }} />
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>Date Range</span>
        <input type="date" className="input" style={{ width: 150, fontSize: 12 }}
          value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>to</span>
        <input type="date" className="input" style={{ width: 150, fontSize: 12 }}
          value={dateTo} onChange={e => setDateTo(e.target.value)} />
        {(dateFrom || dateTo) && (
          <button className="btn btn-ghost" style={{ padding: '5px 10px', fontSize: 11 }}
            onClick={() => { setDateFrom(''); setDateTo(''); }}>
            Clear
          </button>
        )}
      </div>

      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 280, gap: 10, color: 'var(--text-muted)' }}>
          <RefreshCw size={15} style={{ animation: 'spin 0.8s linear infinite' }} />
          Loading archives…
        </div>
      ) : displayedSummaries.length === 0 ? (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          height: 320, gap: 14, color: 'var(--text-muted)',
          background: 'var(--bg-surface)', borderRadius: 16, border: '1px dashed var(--border)',
        }}>
          <Archive size={36} strokeWidth={1.2} />
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-secondary)' }}>No summaries yet</div>
          <div style={{ fontSize: 12 }}>
            {(dateFrom || dateTo) ? 'No summaries in selected date range' : 'Click "Generate Summaries" to archive current data'}
          </div>
          {!dateFrom && !dateTo && (
            <button className="btn btn-primary" onClick={handleGenerate} disabled={generating}>
              <RefreshCw size={13} /> Generate Now
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 14, alignItems: 'start' }}>
          {/* Month list */}
          <div className="surface" style={{ padding: 8, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', padding: '6px 8px 10px' }}>
              Months
            </div>
            {displayedSummaries.map(s => (
              <button
                key={s.monthYear}
                onClick={() => setSelected(s)}
                style={{
                  background: selected?.monthYear === s.monthYear
                    ? 'linear-gradient(135deg, rgba(0,165,168,0.12) 0%, rgba(0,165,168,0.04) 100%)'
                    : 'transparent',
                  color: selected?.monthYear === s.monthYear ? 'var(--accent)' : 'var(--text-secondary)',
                  border: selected?.monthYear === s.monthYear ? '1px solid rgba(0,165,168,0.2)' : '1px solid transparent',
                  borderRadius: 9, padding: '8px 10px', cursor: 'pointer', textAlign: 'left',
                  fontSize: 13, fontWeight: selected?.monthYear === s.monthYear ? 700 : 500,
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  fontFamily: 'inherit', width: '100%', transition: 'all 0.14s',
                }}
              >
                <span>{s.monthYear}</span>
                <span style={{ fontSize: 10.5, fontWeight: 700, opacity: 0.7 }}>{s.totalReports}</span>
              </button>
            ))}
          </div>

          {/* Summary detail */}
          {selected && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.04em', color: 'var(--text-primary)' }}>
                    {selected.monthYear}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                    Generated {new Date(selected.generatedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </div>
                </div>
                <span className={`badge ${selected.completionRate >= 80 ? 'badge-green' : selected.completionRate >= 50 ? 'badge-amber' : 'badge-red'}`}>
                  {selected.completionRate}% completion
                </span>
              </div>

              {/* KPIs */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 10 }}>
                <StatCard label="Total Reports"  value={selected.totalReports} />
                <StatCard label="Completed"      value={selected.completed}    color="var(--green)" />
                <StatCard label="Delayed"        value={selected.delayed}      color="var(--red)" />
                <StatCard label="On-time"        value={selected.onTime}       color="var(--green)" />
                <StatCard label="Pending"        value={selected.pending}      color="var(--amber)" />
                <StatCard label="Avg Turnaround" value={`${selected.avgTurnaroundDays}d`} color="var(--accent)" />
              </div>

              {/* Employee + Client */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                {[
                  { title: 'Reports by Employee', data: selected.byEmployee, barColor: 'var(--accent)' },
                  { title: 'Reports by Client',   data: selected.byClient,   barColor: 'var(--orange)' },
                ].map(({ title, data, barColor }) => (
                  <div key={title} className="surface" style={{ padding: '16px 18px' }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12 }}>{title}</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {Object.entries(data).sort((a, b) => b[1] - a[1]).map(([name, count]) => {
                        const pct = selected.totalReports ? Math.round((count / selected.totalReports) * 100) : 0;
                        return (
                          <div key={name}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                              <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-secondary)' }}>{name}</span>
                              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{count}</span>
                            </div>
                            <div style={{ height: 5, background: 'var(--bg-hover)', borderRadius: 99 }}>
                              <div style={{ height: '100%', width: `${pct}%`, background: barColor, borderRadius: 99 }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Status breakdown */}
              <div className="surface" style={{ padding: '16px 18px' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12 }}>Status Breakdown</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {Object.entries(selected.byStatus).sort((a, b) => b[1] - a[1]).map(([status, count]) => (
                    <div key={status} style={{
                      background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                      borderRadius: 10, padding: '8px 14px',
                    }}>
                      <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginBottom: 2, fontWeight: 600 }}>{status}</div>
                      <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>{count}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
