import React from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function BarChart({ monthly = [] }) {
  const labels   = monthly.map(m => { const [y, mo] = m.period.split('-'); return MONTHS[+mo]; });
  const income   = monthly.map(m => m.income);
  const expenses = monthly.map(m => m.expenses);
  const savings  = monthly.map(m => m.savings);

  const data = {
    labels,
    datasets: [
      { label: 'Income',   data: income,   backgroundColor: 'rgba(29,158,117,0.82)', borderRadius: 4, borderSkipped: false },
      { label: 'Expenses', data: expenses, backgroundColor: 'rgba(248,81,73,0.75)',  borderRadius: 4, borderSkipped: false },
      { label: 'Savings',  data: savings,  backgroundColor: 'rgba(88,166,255,0.75)', borderRadius: 4, borderSkipped: false },
    ]
  };
  const options = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => '₹' + c.raw.toLocaleString('en-IN') } } },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#8b949e', font: { size: 11 } } },
      y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#8b949e', font: { size: 11 }, callback: v => '₹' + (v / 1000).toFixed(0) + 'k' } }
    }
  };
  return (
    <div>
      <div style={{ display: 'flex', gap: 16, marginBottom: 12, flexWrap: 'wrap' }}>
        {[['Income','#1d9e75'],['Expenses','#f85149'],['Savings','#58a6ff']].map(([l,c]) => (
          <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#8b949e' }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: c, display: 'inline-block' }} />
            {l}
          </span>
        ))}
      </div>
      <div style={{ position: 'relative', height: 220 }}>
        <Bar data={data} options={options} />
      </div>
    </div>
  );
}
