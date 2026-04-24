import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip } from 'chart.js';

ChartJS.register(ArcElement, Tooltip);

const COLORS = ['#D85A30','#BA7517','#1D9E75','#378ADD','#D4537E','#888780','#7F77DD','#5DCAA5','#F0997B','#97C459'];

export default function DonutChart({ breakdown = {} }) {
  const entries = Object.entries(breakdown).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((s, [, v]) => s + v, 0);

  const data = {
    labels: entries.map(([k]) => k),
    datasets: [{ data: entries.map(([, v]) => v), backgroundColor: COLORS, borderWidth: 0, hoverOffset: 6 }]
  };
  const options = {
    responsive: true, maintainAspectRatio: false, cutout: '65%',
    plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => `${c.label}: ₹${c.raw.toLocaleString('en-IN')} (${((c.raw/total)*100).toFixed(1)}%)` } } }
  };

  return (
    <div>
      <div style={{ position: 'relative', height: 160 }}>
        <Doughnut data={data} options={options} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, marginTop: 10 }}>
        {entries.slice(0, 8).map(([k, v], i) => (
          <span key={k} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#8b949e' }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: COLORS[i], flexShrink: 0, display: 'inline-block' }} />
            <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{k.replace('Variable - ','').replace('Fixed - ','')}</span>
            <span style={{ fontWeight: 500, color: '#e6edf3' }}>{((v/total)*100).toFixed(0)}%</span>
          </span>
        ))}
      </div>
    </div>
  );
}
