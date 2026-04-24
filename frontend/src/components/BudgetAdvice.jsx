import React from 'react';

const fmt = v => '₹' + Math.abs(v).toLocaleString('en-IN');
const ICONS = { warning: '⚠', danger: '✕', success: '✓', info: 'ℹ' };

export default function BudgetAdvice({ advice: adviceData }) {
  if (!adviceData) return null;
  const { advice = [], breakdown = {}, targets = {} } = adviceData;

  const bars = [
    { label: 'Needs',   actual: breakdown.needs,   target: targets.needs,   color: '#58a6ff' },
    { label: 'Wants',   actual: breakdown.wants,   target: targets.wants,   color: '#d29922' },
    { label: 'Savings', actual: breakdown.savings, target: targets.savings, color: '#39d353' },
  ];

  return (
    <div>
      <div style={{ marginBottom: '1.25rem' }}>
        <div style={{ fontSize: 12, color: '#8b949e', marginBottom: 10, fontWeight: 600 }}>50 / 30 / 20 BUDGET RULE</div>
        {bars.map(b => {
          const pct = b.target > 0 ? Math.min((b.actual / b.target) * 100, 120) : 0;
          const over = pct > 100;
          return (
            <div key={b.label} style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                <span style={{ color: '#e6edf3', fontWeight: 500 }}>{b.label}</span>
                <span style={{ color: over ? '#f85149' : '#8b949e' }}>
                  {fmt(b.actual || 0)} <span style={{ color: '#6e7681' }}>/ {fmt(b.target || 0)}</span>
                </span>
              </div>
              <div className="progress-bar-wrap">
                <div className="progress-bar" style={{ width: `${Math.min(pct, 100)}%`, background: over ? '#f85149' : b.color }} />
              </div>
              <div style={{ fontSize: 11, color: '#6e7681', marginTop: 4 }}>
                {pct.toFixed(1)}% of target {over && <span style={{ color: '#f85149' }}>· Over budget</span>}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ fontSize: 12, color: '#8b949e', marginBottom: 10, fontWeight: 600 }}>AI RECOMMENDATIONS</div>
      {advice.map((a, i) => (
        <div key={i} className={`advice-item ${a.type}`}>
          <span style={{ fontWeight: 600, flexShrink: 0 }}>{ICONS[a.type]}</span>
          <span>{a.message}</span>
        </div>
      ))}
    </div>
  );
}
