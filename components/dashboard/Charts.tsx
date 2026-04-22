'use client';

import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line,
} from 'recharts';
import type { Report } from '@/lib/types';
import { CHART_COLORS } from '@/lib/constants';

const TT_STYLE = {
  background: 'var(--bg-elevated)',
  border: '1px solid var(--border)',
  borderRadius: 10,
  boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
  color: 'var(--text-primary)',
  fontSize: 12,
  fontFamily: 'inherit',
};

interface ChartCardProps {
  title: string;
  children: React.ReactNode;
  height?: number;
}
function ChartCard({ title, children, height = 220 }: ChartCardProps) {
  return (
    <div className="surface" style={{ padding: '18px 20px' }}>
      <div style={{
        fontSize: 13,
        fontWeight: 700,
        letterSpacing: '-0.02em',
        color: 'var(--text-primary)',
        marginBottom: 16,
      }}>
        {title}
      </div>
      <div style={{ height }}>
        {children}
      </div>
    </div>
  );
}

function countBy(arr: Report[], key: keyof Report) {
  const map: Record<string, number> = {};
  arr.forEach(r => {
    const val = String(r[key] || 'Unknown');
    map[val] = (map[val] ?? 0) + 1;
  });
  return Object.entries(map).map(([name, value]) => ({ name, value }));
}

interface ChartsProps {
  reports: Report[];
}

export default function Charts({ reports }: ChartsProps) {
  const statusData = countBy(reports, 'reportStatus');
  const priorityData = countBy(reports, 'priority');
  const typeData = countBy(reports, 'reportType');
  const onTimeData = [
    { name: 'On-time', value: reports.filter(r => r.onTimeDelayed === 'On-time').length },
    { name: 'Delayed', value: reports.filter(r => r.onTimeDelayed === 'Delayed').length },
    { name: 'Pending', value: reports.filter(r => r.onTimeDelayed === 'Pending').length },
  ].filter(d => d.value > 0);

  // Employee performance
  const empMap: Record<string, { total: number; done: number }> = {};
  reports.forEach(r => {
    if (!empMap[r.employeeName]) empMap[r.employeeName] = { total: 0, done: 0 };
    empMap[r.employeeName].total += 1;
    if (r.finalStatus === 'Complete') empMap[r.employeeName].done += 1;
  });
  const empData = Object.entries(empMap).map(([name, v]) => ({
    name, total: v.total, done: v.done,
  }));

  // Delay reasons
  const delayReasonData = countBy(
    reports.filter(r => r.onTimeDelayed === 'Delayed' && r.delayReason),
    'delayReason',
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

      {/* Row 1: Status + On-time/Delayed */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <ChartCard title="Report Status">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={55} outerRadius={80}
                dataKey="value" paddingAngle={3}>
                {statusData.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={TT_STYLE} />
              <Legend
                iconType="circle"
                iconSize={8}
                formatter={v => <span style={{ color: 'var(--text-secondary)', fontSize: 11 }}>{v}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="On-time vs Delayed">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={onTimeData} cx="50%" cy="50%" innerRadius={55} outerRadius={80}
                dataKey="value" paddingAngle={3}>
                <Cell fill="var(--green)" />
                <Cell fill="var(--red)" />
                <Cell fill="var(--amber)" />
              </Pie>
              <Tooltip contentStyle={TT_STYLE} />
              <Legend
                iconType="circle"
                iconSize={8}
                formatter={v => <span style={{ color: 'var(--text-secondary)', fontSize: 11 }}>{v}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Row 2: Priority + Report Types */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <ChartCard title="Priority Breakdown">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={priorityData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} width={24} />
              <Tooltip contentStyle={TT_STYLE} cursor={{ fill: 'var(--bg-hover)' }} />
              <Bar dataKey="value" radius={[5, 5, 0, 0]}>
                {priorityData.map((entry, i) => (
                  <Cell key={i}
                    fill={entry.name === 'High' ? 'var(--red)' : entry.name === 'Medium' ? 'var(--amber)' : 'var(--green)'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Report Types">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={typeData} cx="50%" cy="50%" innerRadius={50} outerRadius={78}
                dataKey="value" paddingAngle={3}>
                {typeData.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={TT_STYLE} />
              <Legend
                iconType="circle"
                iconSize={8}
                formatter={v => <span style={{ color: 'var(--text-secondary)', fontSize: 11 }}>{v}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Row 3: Employee performance (full width) */}
      {empData.length > 0 && (
        <ChartCard title="Employee Performance" height={200}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={empData} layout="vertical" barSize={14} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" horizontal={false} />
              <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis dataKey="name" type="category" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                axisLine={false} tickLine={false} width={72} />
              <Tooltip contentStyle={TT_STYLE} cursor={{ fill: 'var(--bg-hover)' }} />
              <Legend
                iconType="square"
                iconSize={8}
                formatter={v => <span style={{ color: 'var(--text-secondary)', fontSize: 11 }}>{v}</span>}
              />
              <Bar dataKey="total" name="Total" fill="var(--accent)" radius={[0, 4, 4, 0]} />
              <Bar dataKey="done" name="Completed" fill="var(--green)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

      {/* Row 4: Delay reasons (only if data exists) */}
      {delayReasonData.length > 0 && (
        <ChartCard title="Delay Reasons" height={180}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={delayReasonData} barSize={24}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} width={24} />
              <Tooltip contentStyle={TT_STYLE} cursor={{ fill: 'var(--bg-hover)' }} />
              <Bar dataKey="value" fill="var(--red)" radius={[5, 5, 0, 0]} name="Reports" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

    </div>
  );
}
