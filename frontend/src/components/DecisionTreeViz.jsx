import React from 'react';

const CAT_COLORS = {
  'Employment Income':       { bg: '#1a3a2a', border: '#1d9e75', text: '#39d353' },
  'Other Income':            { bg: '#1a3a2a', border: '#56d364', text: '#56d364' },
  'Fixed - Mandatory':       { bg: '#3a2010', border: '#d29922', text: '#f0b429' },
  'Fixed - Semi-Fixed':      { bg: '#3a2c10', border: '#ba7517', text: '#d29922' },
  'Variable - Necessary':    { bg: '#10203a', border: '#58a6ff', text: '#79b8ff' },
  'Variable - Discretionary':{ bg: '#2a1a3a', border: '#9a7fe0', text: '#b392f0' },
  'Savings':                 { bg: '#1a2a3a', border: '#58a6ff', text: '#58a6ff' },
};

function renderNode(node, x, y, w) {
  if (!node) return null;
  const h = 48, gap = 30, half = w / 2;
  const isLeaf = node.type === 'leaf';
  const col = isLeaf ? (CAT_COLORS[node.prediction] || { bg: '#1c2128', border: '#8b949e', text: '#e6edf3' }) : { bg: '#161b22', border: '#30363d', text: '#e6edf3' };
  const label = isLeaf ? node.prediction : node.question;
  const shortLabel = label.length > 22 ? label.slice(0, 21) + '…' : label;
  const nextY = y + h + gap;
  const lx = x - half / 2, rx = x + half / 2;

  return (
    <g key={`${x}-${y}`}>
      {node.trueBranch && <>
        <line x1={x} y1={y + h} x2={lx} y2={nextY} stroke="#30363d" strokeWidth="1.5" />
        <text x={(x + lx) / 2 - 6} y={(y + h + nextY) / 2} fontSize="10" fill="#56d364">T</text>
        {renderNode(node.trueBranch, lx, nextY, half)}
      </>}
      {node.falseBranch && <>
        <line x1={x} y1={y + h} x2={rx} y2={nextY} stroke="#30363d" strokeWidth="1.5" />
        <text x={(x + rx) / 2 + 3} y={(y + h + nextY) / 2} fontSize="10" fill="#f85149">F</text>
        {renderNode(node.falseBranch, rx, nextY, half)}
      </>}
      <rect x={x - 80} y={y} width={160} height={h} rx="6" fill={col.bg} stroke={col.border} strokeWidth="1.2" />
      <text x={x} y={y + 18} textAnchor="middle" fontSize="11" fontWeight="500" fill={col.text} fontFamily="Sora, system-ui, sans-serif">{shortLabel}</text>
      {isLeaf
        ? <text x={x} y={y + 34} textAnchor="middle" fontSize="9.5" fill={col.border} fontFamily="Sora, system-ui, sans-serif">Leaf · gini={node.gini} · n={node.samples}</text>
        : <text x={x} y={y + 34} textAnchor="middle" fontSize="9.5" fill="#6e7681" fontFamily="Sora, system-ui, sans-serif">gini={node.gini} · samples={node.samples}</text>
      }
    </g>
  );
}

export default function DecisionTreeViz({ tree, accuracy }) {
  if (!tree) return <div className="loading-wrap"><div className="spinner" /> Loading tree…</div>;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 12, color: '#8b949e' }}>Gini impurity · 4-level depth · Auto-classify</span>
        <span className="badge badge-green" style={{ marginLeft: 'auto' }}>{accuracy}% accuracy</span>
        <span className="badge badge-blue">Decision Tree Classifier</span>
      </div>
      <div className="tree-svg-wrap">
        <svg viewBox="0 0 900 360" width="100%" style={{ minWidth: 800, display: 'block' }}>
          {renderNode(tree, 450, 20, 860)}
        </svg>
      </div>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 12 }}>
        {Object.entries(CAT_COLORS).map(([k, v]) => (
          <span key={k} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#8b949e' }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: v.border, display: 'inline-block' }} />
            {k}
          </span>
        ))}
      </div>
    </div>
  );
}
