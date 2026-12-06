import React, { useMemo, useState } from 'react';
import { fmtMoney, asDate, PAYMENT_METHODS } from '../../utils/money';

/* Revenue from final job amounts. A job counts on the day it was completed.
   Single-series chart in brand navy: no legend needed, the title names it. */

const days = (n) => n * 86400000;
const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const methodLabel = (k) => (PAYMENT_METHODS.find(([m]) => m === k) || [, k])[1];

const Tile = ({ label, value, sub }) => (
  <div className="bg-white rounded-lg shadow p-5">
    <p className="text-sm font-medium text-gray-600">{label}</p>
    <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
    {sub && <p className="mt-1 text-sm text-gray-500">{sub}</p>}
  </div>
);

const Table = ({ title, sub, cols, rows, empty }) => (
  <div className="bg-white rounded-lg shadow overflow-hidden">
    <div className="px-6 py-4 border-b border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      {sub && <p className="text-sm text-gray-500 mt-0.5">{sub}</p>}
    </div>
    {rows.length === 0 ? <p className="px-6 py-8 text-sm text-gray-500 text-center">{empty}</p> : (
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
            <tr>{cols.map((c) => <th key={c.label} className={`px-6 py-3 ${c.right ? 'text-right' : ''}`}>{c.label}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((r, i) => (
              <tr key={i}>{cols.map((c) => <td key={c.label} className={`px-6 py-3 ${c.right ? 'text-right tabular-nums' : ''}`}>{c.render(r)}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </div>
);

const RevenueReport = ({ jobs, dateRange }) => {
  const [hover, setHover] = useState(null);

  const data = useMemo(() => {
    const now = new Date();
    const rangeDays = dateRange === 'all' ? null : parseInt(dateRange, 10);
    const cutoff = rangeDays ? new Date(now.getTime() - days(rangeDays)) : null;
    const done = jobs.filter((j) => j.status === 'completed').map((j) => ({ ...j, doneAt: asDate(j.completedAt || j.updatedAt) }))
      .filter((j) => j.doneAt && (!cutoff || j.doneAt >= cutoff));
    const priced = done.filter((j) => typeof j.finalPrice === 'number');
    const total = priced.reduce((s, j) => s + j.finalPrice, 0);
    const unpaid = priced.filter((j) => j.paymentStatus === 'unpaid');

    // Daily series for the chart (last 30 days at most, oldest first).
    const span = Math.min(rangeDays || 30, 30);
    const series = [];
    for (let i = span - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      series.push({ key: dayKey(d), date: d, total: 0, jobs: 0 });
    }
    const idx = Object.fromEntries(series.map((s, i) => [s.key, i]));
    priced.forEach((j) => { const i = idx[dayKey(j.doneAt)]; if (i !== undefined) { series[i].total += j.finalPrice; series[i].jobs += 1; } });

    const group = (keyFn) => {
      const m = {};
      priced.forEach((j) => { const k = keyFn(j); m[k] = m[k] || { name: k, jobs: 0, total: 0 }; m[k].jobs += 1; m[k].total += j.finalPrice; });
      return Object.values(m).sort((a, b) => b.total - a.total);
    };
    const withEst = priced.filter((j) => typeof j.estimatePrice === 'number' && j.estimatePrice > 0);
    const over = withEst.filter((j) => j.finalPrice > j.estimatePrice).length;
    const under = withEst.filter((j) => j.finalPrice < j.estimatePrice).length;

    return {
      total, priced, unpaid, done, series,
      unpricedCount: done.length - priced.length,
      byTech: group((j) => j.assignedToName || 'Unassigned'),
      byType: group((j) => (j.jobType ? j.jobType[0].toUpperCase() + j.jobType.slice(1) : 'Other')),
      withEst: withEst.sort((a, b) => Math.abs(b.finalPrice - b.estimatePrice) - Math.abs(a.finalPrice - a.estimatePrice)),
      over, under, exact: withEst.length - over - under,
    };
  }, [jobs, dateRange]);

  const max = Math.max(...data.series.map((s) => s.total), 1);
  const avg = data.priced.length ? data.total / data.priced.length : null;
  const unpaidTotal = data.unpaid.reduce((s, j) => s + j.finalPrice, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Tile label="Revenue" value={fmtMoney(data.total)} sub={`${data.priced.length} priced job${data.priced.length === 1 ? '' : 's'}`} />
        <Tile label="Average job" value={avg === null ? '—' : fmtMoney(avg)} />
        <Tile label="Not paid yet" value={fmtMoney(unpaidTotal)} sub={`${data.unpaid.length} job${data.unpaid.length === 1 ? '' : 's'}`} />
        <Tile label="Completed without a price" value={data.unpricedCount} sub={data.unpricedCount ? 'Open the job to add the amount' : 'All completed jobs priced'} />
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900">Daily revenue</h3>
        <p className="text-sm text-gray-500">Final amounts, by the day each job was completed{data.series.length < 30 ? '' : ' (last 30 days)'}</p>
        <div className="relative mt-6 pl-14">
          <div className="absolute left-0 top-0 h-48 w-12 flex flex-col justify-between text-right text-xs text-gray-500 tabular-nums" aria-hidden="true">
            <span>{fmtMoney(max)}</span><span>{fmtMoney(max / 2)}</span><span>$0</span>
          </div>
          <div className="absolute left-14 right-0 top-0 border-t border-dashed border-gray-200" aria-hidden="true" />
          <div className="absolute left-14 right-0 top-24 border-t border-dashed border-gray-200" aria-hidden="true" />
          <div className="relative flex items-end gap-[2px] h-48 border-b border-gray-300" role="img" aria-label="Bar chart of revenue per day">
            {data.series.map((s) => (
              <div key={s.key} className="relative flex-1 h-full flex items-end"
                onMouseEnter={() => setHover(s)} onMouseLeave={() => setHover(null)}>
                <div className="w-full rounded-t-[4px] transition-colors" title={`${s.date.toLocaleDateString()} · ${fmtMoney(s.total)}`}
                  style={{ height: `${(s.total / max) * 100}%`, minHeight: s.total ? 3 : 0, background: hover?.key === s.key ? '#1A4070' : '#21518B' }} />
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs text-gray-500">
            <span>{data.series[0]?.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
            <span>Today</span>
          </div>
          {hover && (
            <div className="absolute -top-2 right-0 rounded-md bg-gray-900 text-white text-xs px-2.5 py-1.5 pointer-events-none">
              {hover.date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}: <strong>{fmtMoney(hover.total)}</strong> · {hover.jobs} job{hover.jobs === 1 ? '' : 's'}
            </div>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Table title="Revenue by technician" cols={[
          { label: 'Technician', render: (r) => <span className="font-medium text-gray-900">{r.name}</span> },
          { label: 'Jobs', right: true, render: (r) => r.jobs },
          { label: 'Revenue', right: true, render: (r) => <strong>{fmtMoney(r.total)}</strong> },
          { label: 'Avg job', right: true, render: (r) => fmtMoney(r.total / r.jobs) },
        ]} rows={data.byTech} empty="No priced jobs in this period yet." />
        <Table title="Revenue by job type" cols={[
          { label: 'Type', render: (r) => <span className="font-medium text-gray-900">{r.name}</span> },
          { label: 'Jobs', right: true, render: (r) => r.jobs },
          { label: 'Revenue', right: true, render: (r) => <strong>{fmtMoney(r.total)}</strong> },
          { label: 'Avg job', right: true, render: (r) => fmtMoney(r.total / r.jobs) },
        ]} rows={data.byType} empty="No priced jobs in this period yet." />
      </div>

      <Table title="Not paid yet" sub="Completed jobs marked as not paid at close-out" cols={[
        { label: 'Customer', render: (j) => <span className="font-medium text-gray-900">{j.customerName}</span> },
        { label: 'Technician', render: (j) => j.assignedToName || '—' },
        { label: 'Completed', render: (j) => j.doneAt.toLocaleDateString() },
        { label: 'Amount', right: true, render: (j) => <strong>{fmtMoney(j.finalPrice, { cents: true })}</strong> },
      ]} rows={data.unpaid} empty="Nothing outstanding. Every priced job is paid." />

      <Table title="Estimate vs. actual"
        sub={data.withEst.length ? `${data.over} over, ${data.under} under, ${data.exact} on the estimate. Showing the ${Math.min(10, data.over + data.under)} biggest differences.` : 'Jobs that had an estimate and a final amount'}
        cols={[
          { label: 'Customer', render: (j) => <span className="font-medium text-gray-900">{j.customerName}</span> },
          { label: 'Technician', render: (j) => j.assignedToName || '—' },
          { label: 'Estimate', right: true, render: (j) => fmtMoney(j.estimatePrice) },
          { label: 'Final', right: true, render: (j) => fmtMoney(j.finalPrice) },
          { label: 'Difference', right: true, render: (j) => { const d = j.finalPrice - j.estimatePrice; return <span className={d > 0 ? 'text-gray-900 font-semibold' : d < 0 ? 'text-gray-500' : 'text-gray-400'}>{d === 0 ? 'On estimate' : `${d > 0 ? '+' : '−'}${fmtMoney(Math.abs(d))}`}</span>; } },
          { label: 'Paid by', render: (j) => (j.paymentStatus === 'paid' ? methodLabel(j.paymentMethod) || 'Paid' : j.paymentStatus === 'unpaid' ? 'Not paid' : '—') },
        ]} rows={data.withEst.filter((j) => j.finalPrice !== j.estimatePrice).slice(0, 10)} empty={data.withEst.length ? 'Every job came in exactly on its estimate.' : 'No jobs with both an estimate and a final amount yet.'} />
    </div>
  );
};

export default RevenueReport;
