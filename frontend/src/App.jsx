import React, { useState, useEffect, useCallback } from 'react';
import KPICards        from './components/KPICards';
import BarChart        from './components/BarChart';
import DonutChart      from './components/DonutChart';
import TrendChart      from './components/TrendChart';
import DecisionTreeViz from './components/DecisionTreeViz';
import TransactionList from './components/TransactionList';
import BudgetAdvice    from './components/BudgetAdvice';
import AddTransactionModal from './components/AddTransactionModal';
import {
  fetchSummary, fetchTree, fetchBudgetAdvice,
  fetchTransactions, deleteTransaction
} from './utils/api';

const MONTHS = [
  { label: 'January 2025',  month: 0, year: 2025 },
  { label: 'February 2025', month: 1, year: 2025 },
  { label: 'March 2025',    month: 2, year: 2025 },
  { label: 'April 2025',    month: 3, year: 2025 },
  { label: 'May 2025',      month: 4, year: 2025 },
  { label: 'June 2025',     month: 5, year: 2025 },
];

const NAV = [
  { id: 'dashboard',    label: 'Dashboard',         icon: '▦' },
  { id: 'transactions', label: 'Transactions',       icon: '⇄' },
  { id: 'tree',         label: 'Decision Tree',      icon: '⑂' },
  { id: 'budget',       label: 'Budget Planner',     icon: '◎' },
];

function Loader() {
  return <div className="loading-wrap"><div className="spinner" /> Loading…</div>;
}

export default function App() {
  const [page,       setPage]       = useState('dashboard');
  const [selMonth,   setSelMonth]   = useState(5);  // June = index 5
  const [summary,    setSummary]    = useState(null);
  const [treeData,   setTreeData]   = useState(null);
  const [treeAcc,    setTreeAcc]    = useState(null);
  const [advice,     setAdvice]     = useState(null);
  const [transactions,setTransactions]=useState([]);
  const [loading,    setLoading]    = useState(false);
  const [showModal,  setShowModal]  = useState(false);

  const { month, year } = MONTHS[selMonth];

  // ─── Data loaders ───────────────────────────────────────
  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [s, t, b, tx] = await Promise.all([
        fetchSummary(month, year),
        fetchTree(),
        fetchBudgetAdvice(month, year),
        fetchTransactions(month, year),
      ]);
      setSummary(s.data.data);
      setTreeData(t.data.data);
      setTreeAcc(t.data.accuracy);
      setAdvice(b.data.data);
      setTransactions(tx.data.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [month, year]);

  useEffect(() => { loadDashboard(); }, [loadDashboard]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    await deleteTransaction(id);
    setTransactions(prev => prev.filter(t => t.id !== id));
    loadDashboard();
  };

  const handleAdded = (tx) => {
    setTransactions(prev => [tx, ...prev]);
    loadDashboard();
  };

  // ─── Sidebar ────────────────────────────────────────────
  const Sidebar = () => (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span>▣</span> Fin<span>Dash</span>
      </div>
      <div className="nav-group">Main Menu</div>
      {NAV.map(n => (
        <button key={n.id} className={`nav-item ${page === n.id ? 'active' : ''}`}
          onClick={() => setPage(n.id)}>
          <span style={{ fontSize: 16 }}>{n.icon}</span>
          {n.label}
        </button>
      ))}
      <div className="sidebar-footer">
        <div style={{ fontSize: 12, color: '#6e7681', padding: '0 0.5rem' }}>
          <div style={{ fontWeight: 500, color: '#8b949e', marginBottom: 4 }}>API Status</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#39d353', display: 'inline-block' }} />
            Backend connected
          </div>
        </div>
      </div>
    </aside>
  );

  // ─── Topbar ─────────────────────────────────────────────
  const Topbar = () => (
    <div className="topbar">
      <div>
        <div className="topbar-title">{NAV.find(n => n.id === page)?.label}</div>
        <div className="topbar-sub">Monthly Income & Expense Analysis · Decision Tree ML</div>
      </div>
      <div className="topbar-right">
        <select value={selMonth} onChange={e => setSelMonth(+e.target.value)}>
          {MONTHS.map((m, i) => <option key={i} value={i}>{m.label}</option>)}
        </select>
        {(page === 'dashboard' || page === 'transactions') && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Transaction</button>
        )}
      </div>
    </div>
  );

  // ─── Pages ──────────────────────────────────────────────
  const DashboardPage = () => (
    <div className="content">
      {loading ? <Loader /> : <>
        <KPICards summary={summary} />
        <div className="grid-2">
          <div className="card">
            <div className="card-header">
              <span className="card-title">Monthly Overview</span>
              <span className="card-sub">Income vs Expenses vs Savings</span>
            </div>
            <BarChart monthly={summary?.monthly || []} />
          </div>
          <div className="card">
            <div className="card-header">
              <span className="card-title">Expense Breakdown</span>
              <span className="card-sub">By category</span>
            </div>
            <DonutChart breakdown={summary?.breakdown || {}} />
          </div>
        </div>
        <div className="grid-2b">
          <div className="card">
            <div className="card-header">
              <span className="card-title">Savings Trend</span>
              <span className="card-sub">Last 6 months</span>
            </div>
            <TrendChart monthly={summary?.monthly || []} />
          </div>
          <div className="card">
            <div className="card-header">
              <span className="card-title">Recent Transactions</span>
              <button className="btn btn-sm" onClick={() => setPage('transactions')}>View All →</button>
            </div>
            <TransactionList transactions={transactions.slice(0, 6)} />
          </div>
        </div>
        <div className="card" style={{ marginBottom: '1.25rem' }}>
          <div className="card-header">
            <div>
              <div className="card-title">Decision Tree Classifier</div>
              <div className="card-sub">Automated transaction categorization · Gini impurity</div>
            </div>
            <button className="btn btn-sm" onClick={() => setPage('tree')}>Full View →</button>
          </div>
          <DecisionTreeViz tree={treeData} accuracy={treeAcc} />
        </div>
      </>}
    </div>
  );

  const TransactionsPage = () => (
    <div className="content">
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">All Transactions</div>
            <div className="card-sub">{transactions.length} entries for {MONTHS[selMonth].label}</div>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>+ Add</button>
        </div>
        {loading ? <Loader /> : <TransactionList transactions={transactions} onDelete={handleDelete} />}
      </div>
    </div>
  );

  const TreePage = () => (
    <div className="content">
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div className="card-header">
          <div>
            <div className="card-title">Decision Tree Structure</div>
            <div className="card-sub">Trained on 13 labelled transaction samples using Gini impurity</div>
          </div>
        </div>
        <DecisionTreeViz tree={treeData} accuracy={treeAcc} />
      </div>

      <div className="grid-3">
        {[
          { title: 'Algorithm',     value: 'CART (Gini)',    sub: 'Classification & Regression Tree' },
          { title: 'Max Depth',     value: '4 levels',       sub: 'Prevents overfitting' },
          { title: 'Training Set',  value: '13 samples',     sub: '7 distinct categories' },
          { title: 'Features',      value: '4 features',     sub: 'type, amount, recurring, desc_type' },
          { title: 'Accuracy',      value: `${treeAcc}%`,    sub: 'On training data' },
          { title: 'Split Metric',  value: 'Gini Impurity',  sub: 'Best info gain per split' },
        ].map(c => (
          <div className="kpi-card" key={c.title}>
            <div className="kpi-label">{c.title}</div>
            <div className="kpi-value" style={{ fontSize: 20 }}>{c.value}</div>
            <div className="kpi-delta neutral">{c.sub}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header"><span className="card-title">How It Works</span></div>
        <div style={{ fontSize: 13, color: '#8b949e', lineHeight: 1.8 }}>
          <p style={{ marginBottom: 10 }}>
            Each transaction is classified by passing its features through the tree:
            <strong style={{ color: '#e6edf3' }}> transaction type</strong> (credit/debit),
            <strong style={{ color: '#e6edf3' }}> amount</strong>,
            <strong style={{ color: '#e6edf3' }}> recurring flag</strong>, and
            <strong style={{ color: '#e6edf3' }}> description type</strong>.
          </p>
          <p>
            The tree uses <strong style={{ color: '#e6edf3' }}>Gini impurity</strong> to find the best split at each node — the feature that
            separates classes most cleanly. Leaf nodes contain the final category prediction.
            New transactions you add are auto-classified in real time by the backend API.
          </p>
        </div>
      </div>
    </div>
  );

  const BudgetPage = () => (
    <div className="content">
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Budget Analysis</div>
              <div className="card-sub">50/30/20 Rule for {MONTHS[selMonth].label}</div>
            </div>
          </div>
          {loading ? <Loader /> : <BudgetAdvice advice={advice} />}
        </div>
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Monthly Summary</div>
              <div className="card-sub">Key figures at a glance</div>
            </div>
          </div>
          {loading ? <Loader /> : <>
            <KPICards summary={summary} />
            <div style={{ marginTop: '1rem' }}>
              <div className="card-header" style={{ marginBottom: 8 }}>
                <span className="card-title" style={{ fontSize: 13 }}>Category Totals</span>
              </div>
              {summary?.breakdown && Object.entries(summary.breakdown).sort((a,b) => b[1]-a[1]).map(([k,v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ color: '#8b949e' }}>{k}</span>
                  <span style={{ color: '#e6edf3', fontWeight: 500 }}>₹{v.toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          </>}
        </div>
      </div>
    </div>
  );

  const PAGES = { dashboard: DashboardPage, transactions: TransactionsPage, tree: TreePage, budget: BudgetPage };
  const PageComponent = PAGES[page] || DashboardPage;

  return (
    <div className="app">
      <Sidebar />
      <div className="main">
        <Topbar />
        <PageComponent />
      </div>
      {showModal && <AddTransactionModal onClose={() => setShowModal(false)} onAdded={handleAdded} />}
    </div>
  );
}
