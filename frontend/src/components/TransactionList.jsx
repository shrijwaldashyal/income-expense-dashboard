import React from 'react';

const TYPE_META = {
  salary:      { icon: '💼', cls: 'income',  badge: 'badge-green'  },
  freelance:   { icon: '💻', cls: 'income',  badge: 'badge-blue'   },
  rent:        { icon: '🏠', cls: 'expense', badge: 'badge-orange' },
  loan:        { icon: '🏦', cls: 'expense', badge: 'badge-orange' },
  grocery:     { icon: '🛒', cls: 'expense', badge: 'badge-blue'   },
  investment:  { icon: '📈', cls: 'savings', badge: 'badge-purple' },
  transport:   { icon: '🚌', cls: 'expense', badge: 'badge-gray'   },
  dining:      { icon: '🍽', cls: 'expense', badge: 'badge-red'    },
  insurance:   { icon: '🛡', cls: 'expense', badge: 'badge-gray'   },
  utility:     { icon: '⚡', cls: 'expense', badge: 'badge-orange' },
  shopping:    { icon: '🛍', cls: 'expense', badge: 'badge-red'    },
  entertainment:{ icon: '🎬', cls: 'expense', badge: 'badge-red'   },
  other:       { icon: '💳', cls: 'expense', badge: 'badge-gray'   },
};

const fmt = v => (v > 0 ? '+' : '') + '₹' + Math.abs(v).toLocaleString('en-IN');

export default function TransactionList({ transactions = [], onDelete }) {
  if (!transactions.length) return <div style={{ textAlign: 'center', color: '#8b949e', fontSize: 14, padding: '2rem' }}>No transactions found.</div>;

  return (
    <div>
      {transactions.map(t => {
        const meta = TYPE_META[t.description_type] || TYPE_META.other;
        const cat  = t.manualCategory || t.dtCategory || '—';
        const shortCat = cat.replace('Variable - ','').replace('Fixed - ','').replace('Employment ','');
        return (
          <div className="tx-item" key={t.id}>
            <div className="tx-icon" style={{ background: t.amount > 0 ? 'rgba(57,211,83,0.12)' : t.description_type === 'investment' ? 'rgba(154,127,224,0.12)' : 'rgba(248,81,73,0.10)' }}>
              {meta.icon}
            </div>
            <div className="tx-info">
              <div className="tx-name">{t.description}</div>
              <div className="tx-meta">
                {t.date} &nbsp;·&nbsp;
                <span className={`badge ${meta.badge}`}>{shortCat}</span>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className={`tx-amount ${t.amount > 0 ? 'income' : t.description_type === 'investment' ? 'savings' : 'expense'}`}>
                {fmt(t.amount)}
              </div>
              {onDelete && (
                <button className="btn btn-sm btn-danger" onClick={() => onDelete(t.id)} title="Delete">✕</button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
