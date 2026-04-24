import React from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip);

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function TrendChart({ monthly = [] }) {
  const labels  = monthly.map(m => { const [, mo] = m.period.split('-'); return MONTHS[+mo]; });
  const savings = monthly.map(m => m.savings);

  const data = {
    labels,
    datasets: [{
      label: 'Savings', data: savings,
      borderColor: '#39d353', backgroundColor: 'rgba(57,211,83,0.07)',
      borderWidth: 2, fill: true, tension: 0.38,
      pointRadius: 4, pointBackgroundColor: '#39d353', pointBorderColor: '#0d1117', pointBorderWidth: 2
    }]
  };
  const options = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => '₹' + c.raw.toLocaleString('en-IN') } } },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#8b949e', font: { size: 11 } } },
      y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#8b949e', font: { size: 11 }, callback: v => '₹' + (v/1000).toFixed(0) + 'k' } }
    }
  };
  return (
    <div style={{ position: 'relative', height: 180 }}>
      <Line data={data} options={options} />
    </div>
  );
}
