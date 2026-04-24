import React from 'react';

const fmt = v => '₹' + Math.abs(v).toLocaleString('en-IN');

export default function KPICards({ summary }) {
  if (!summary) return null;
  const { income, expenses, savings, savingsRate, expenseRatio } = summary;
  const cards = [
    { label: 'Monthly Income',  value: fmt(income),   delta: 'Salary + Other Income',   cls: 'neutral' },
    { label: 'Total Expenses',  value: fmt(expenses),  delta: `${expenseRatio}% of income`, cls: expenses/income > 0.8 ? 'negative' : 'neutral' },
    { label: 'Net Savings',     value: fmt(savings),   delta: `${savingsRate}% savings rate`, cls: savings >= 0 ? 'positive' : 'negative' },
    { label: 'Expense Ratio',   value: `${expenseRatio}%`, delta: `${(100 - expenseRatio).toFixed(1)}% retained`, cls: expenseRatio > 80 ? 'negative' : 'neutral' },
  ];
  return (
    <div className="kpi-grid">
      {cards.map(c => (
        <div className="kpi-card" key={c.label}>
          <div className="kpi-label">{c.label}</div>
          <div className="kpi-value">{c.value}</div>
          <div className={`kpi-delta ${c.cls}`}>
            {c.cls === 'positive' && '▲'} {c.cls === 'negative' && '▼'} {c.delta}
          </div>
        </div>
      ))}
    </div>
  );
}
