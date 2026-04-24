const express = require('express');
const router = express.Router();
const { getTreeStructure, computeAccuracy } = require('../models/decisionTree');
const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '../data/transactions.json');
function readData() { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8')); }

// GET /api/analysis/summary?month=5&year=2025
router.get('/summary', (req, res) => {
  try {
    let data = readData();
    const { month, year } = req.query;
    if (month !== undefined) data = data.filter(t => t.month === +month);
    if (year !== undefined)  data = data.filter(t => t.year  === +year);

    const income   = data.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
    const expenses = Math.abs(data.filter(t => t.amount < 0).reduce((s, t) => s + t.amount, 0));
    const savings  = income - expenses;
    const savingsRate = income > 0 ? ((savings / income) * 100).toFixed(1) : 0;
    const expenseRatio= income > 0 ? ((expenses / income) * 100).toFixed(1) : 0;

    // Category breakdown
    const breakdown = {};
    data.filter(t => t.amount < 0).forEach(t => {
      const cat = t.manualCategory || t.dtCategory || 'Uncategorized';
      breakdown[cat] = (breakdown[cat] || 0) + Math.abs(t.amount);
    });

    // Month-over-month (last 6 months)
    const allData = readData();
    const monthlyMap = {};
    allData.forEach(t => {
      const key = `${t.year}-${String(t.month).padStart(2,'0')}`;
      if (!monthlyMap[key]) monthlyMap[key] = { income: 0, expenses: 0 };
      if (t.amount > 0) monthlyMap[key].income   += t.amount;
      else              monthlyMap[key].expenses += Math.abs(t.amount);
    });
    const monthly = Object.entries(monthlyMap)
      .sort(([a],[b]) => a.localeCompare(b))
      .slice(-6)
      .map(([key, v]) => ({
        period: key,
        income: v.income,
        expenses: v.expenses,
        savings: v.income - v.expenses
      }));

    res.json({
      success: true,
      data: { income, expenses, savings, savingsRate: +savingsRate, expenseRatio: +expenseRatio, breakdown, monthly, transactionCount: data.length }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/analysis/tree — decision tree structure
router.get('/tree', (req, res) => {
  try {
    res.json({ success: true, accuracy: +computeAccuracy(), data: getTreeStructure() });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/analysis/categories — category totals
router.get('/categories', (req, res) => {
  try {
    let data = readData();
    const { month, year } = req.query;
    if (month !== undefined) data = data.filter(t => t.month === +month);
    if (year !== undefined)  data = data.filter(t => t.year  === +year);

    const cats = {};
    data.filter(t => t.amount < 0).forEach(t => {
      const cat = t.manualCategory || t.dtCategory || 'Uncategorized';
      if (!cats[cat]) cats[cat] = { total: 0, count: 0, transactions: [] };
      cats[cat].total += Math.abs(t.amount);
      cats[cat].count++;
      cats[cat].transactions.push(t);
    });
    res.json({ success: true, data: cats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/analysis/budget-advice
router.get('/budget-advice', (req, res) => {
  try {
    let data = readData();
    const { month, year } = req.query;
    if (month !== undefined) data = data.filter(t => t.month === +month);
    if (year !== undefined)  data = data.filter(t => t.year  === +year);

    const income   = data.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
    const expenses = Math.abs(data.filter(t => t.amount < 0).reduce((s, t) => s + t.amount, 0));
    const savings  = income - expenses;
    const savingsRate = income > 0 ? (savings / income) * 100 : 0;

    const needs      = Math.abs(data.filter(t => t.amount < 0 && (t.manualCategory||'').includes('Necessary') || (t.manualCategory||'').includes('Mandatory')).reduce((s,t)=>s+t.amount,0));
    const wants      = Math.abs(data.filter(t => t.amount < 0 && (t.manualCategory||'').includes('Discretionary')).reduce((s,t)=>s+t.amount,0));
    const savingsAmt = Math.abs(data.filter(t => t.amount < 0 && (t.manualCategory||'').includes('Savings')).reduce((s,t)=>s+t.amount,0));

    const advice = [];
    if (savingsRate < 20) advice.push({ type: 'warning', message: `Savings rate is ${savingsRate.toFixed(1)}%. Target 20%+ of income (₹${(income*0.2).toLocaleString('en-IN')}/mo).` });
    if (wants / income > 0.3) advice.push({ type: 'danger',  message: `Discretionary spend is ${((wants/income)*100).toFixed(1)}% of income. Try to keep it under 30%.` });
    if (savingsRate >= 20) advice.push({ type: 'success', message: `Great! You're saving ${savingsRate.toFixed(1)}% of income. Keep growing your emergency fund.` });
    advice.push({ type: 'info', message: `50/30/20 targets: Needs ₹${(income*0.5).toLocaleString('en-IN')} · Wants ₹${(income*0.3).toLocaleString('en-IN')} · Savings ₹${(income*0.2).toLocaleString('en-IN')}` });

    res.json({ success: true, data: { advice, breakdown: { needs, wants, savings: savingsAmt }, targets: { needs: income*0.5, wants: income*0.3, savings: income*0.2 } } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
