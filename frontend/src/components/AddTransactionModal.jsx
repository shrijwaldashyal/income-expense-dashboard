import React, { useState } from 'react';
import { createTransaction } from '../utils/api';

const TYPES = ['salary','freelance','rent','loan','grocery','investment','transport','dining','insurance','utility','shopping','entertainment','other'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export default function AddTransactionModal({ onClose, onAdded }) {
  const today = new Date();
  const [form, setForm] = useState({
    description: '', amount: '', date: today.toISOString().split('T')[0],
    description_type: 'other', recurring: false, isExpense: true
  });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    if (!form.description.trim()) return setError('Description is required.');
    if (!form.amount || isNaN(+form.amount) || +form.amount <= 0) return setError('Enter a valid positive amount.');
    setLoading(true); setError('');
    try {
      const amt = form.isExpense ? -Math.abs(+form.amount) : +form.amount;
      const res = await createTransaction({ ...form, amount: amt });
      onAdded(res.data.data);
      onClose();
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to add transaction.');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">Add Transaction</div>

        <div className="form-group">
          <label>Type</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {[['Expense', true], ['Income', false]].map(([lbl, val]) => (
              <button key={lbl} className={`btn ${form.isExpense === val ? 'btn-primary' : ''}`}
                style={{ flex: 1 }} onClick={() => set('isExpense', val)}>{lbl}</button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label>Description</label>
          <input value={form.description} onChange={e => set('description', e.target.value)}
            placeholder="e.g. Grocery Shopping - DMart" />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Amount (₹)</label>
            <input type="number" min="0" value={form.amount}
              onChange={e => set('amount', e.target.value)} placeholder="e.g. 3500" />
          </div>
          <div className="form-group">
            <label>Date</label>
            <input type="date" value={form.date} onChange={e => set('date', e.target.value)} />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Category Type</label>
            <select value={form.description_type} onChange={e => set('description_type', e.target.value)}>
              {TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Recurring?</label>
            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              {[['Yes', true], ['No', false]].map(([lbl, val]) => (
                <button key={lbl} className={`btn ${form.recurring === val ? 'btn-primary' : ''}`}
                  style={{ flex: 1 }} onClick={() => set('recurring', val)}>{lbl}</button>
              ))}
            </div>
          </div>
        </div>

        {error && <div className="advice-item danger" style={{ marginBottom: 0 }}>{error}</div>}

        <div className="modal-footer">
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Adding…' : 'Add Transaction'}
          </button>
        </div>
      </div>
    </div>
  );
}
