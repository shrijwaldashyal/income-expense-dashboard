const express = require('express');
const cors    = require('cors');
const path    = require('path');

const transactionsRouter = require('./routes/transactions');
const analysisRouter     = require('./routes/analysis');

const app  = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000'], credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logger
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/transactions', transactionsRouter);
app.use('/api/analysis',     analysisRouter);

app.get('/api/health', (_req, res) =>
  res.json({ status: 'ok', message: 'Income & Expense API running', timestamp: new Date().toISOString() })
);

// ─── 404 / Error ─────────────────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal Server Error' });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Server running at http://localhost:${PORT}`);
  console.log(`📊 API docs:`);
  console.log(`   GET  /api/health`);
  console.log(`   GET  /api/transactions?month=5&year=2025`);
  console.log(`   POST /api/transactions`);
  console.log(`   GET  /api/analysis/summary?month=5&year=2025`);
  console.log(`   GET  /api/analysis/tree`);
  console.log(`   GET  /api/analysis/budget-advice?month=5&year=2025\n`);
});
