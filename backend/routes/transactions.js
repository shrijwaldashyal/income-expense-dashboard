const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { classifyTransaction } = require('../models/decisionTree');
const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '../data/transactions.json');

function readData() {
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
}
function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// GET all transactions (optionally filter by month/year)
router.get('/', (req, res) => {
  try {
    let data = readData();
    const { month, year } = req.query;
    if (month !== undefined) data = data.filter(t => t.month === +month);
    if (year !== undefined)  data = data.filter(t => t.year === +year);
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET single transaction
router.get('/:id', (req, res) => {
  const data = readData();
  const tx = data.find(t => t.id === req.params.id);
  if (!tx) return res.status(404).json({ success: false, message: 'Transaction not found' });
  res.json({ success: true, data: tx });
});

// POST create transaction + auto-classify
router.post('/', (req, res) => {
  try {
    const { description, amount, date, recurring, description_type } = req.body;
    if (!description || amount === undefined || !date) {
      return res.status(400).json({ success: false, message: 'description, amount, date are required' });
    }
    const d = new Date(date);
    const newTx = {
      id: uuidv4(),
      date,
      description,
      amount: +amount,
      recurring: !!recurring,
      description_type: description_type || 'other',
      month: d.getMonth(),
      year: d.getFullYear(),
      manualCategory: null
    };
    newTx.dtCategory = classifyTransaction(newTx);
    const data = readData();
    data.push(newTx);
    writeData(data);
    res.status(201).json({ success: true, data: newTx });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT update transaction
router.put('/:id', (req, res) => {
  try {
    const data = readData();
    const idx = data.findIndex(t => t.id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Not found' });
    data[idx] = { ...data[idx], ...req.body, id: data[idx].id };
    writeData(data);
    res.json({ success: true, data: data[idx] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE transaction
router.delete('/:id', (req, res) => {
  try {
    let data = readData();
    const before = data.length;
    data = data.filter(t => t.id !== req.params.id);
    if (data.length === before) return res.status(404).json({ success: false, message: 'Not found' });
    writeData(data);
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST bulk classify all transactions
router.post('/classify/all', (req, res) => {
  try {
    const data = readData();
    const updated = data.map(t => ({ ...t, dtCategory: classifyTransaction(t) }));
    writeData(updated);
    res.json({ success: true, message: `Classified ${updated.length} transactions`, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
