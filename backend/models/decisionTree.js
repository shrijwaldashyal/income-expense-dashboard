/**
 * Decision Tree Classifier for Transaction Categorization
 * Uses Gini Impurity for splitting decisions
 */

class DecisionTreeNode {
  constructor({ question = null, trueBranch = null, falseBranch = null, prediction = null, gini = 0, samples = 0 } = {}) {
    this.question = question;
    this.trueBranch = trueBranch;
    this.falseBranch = falseBranch;
    this.prediction = prediction;
    this.gini = gini;
    this.samples = samples;
  }
  isLeaf() { return this.prediction !== null; }
}

class Question {
  constructor(feature, value) {
    this.feature = feature;
    this.value = value;
  }
  match(example) {
    const val = example[this.feature];
    return typeof val === 'number' ? val >= this.value : val === this.value;
  }
  toString() {
    const op = typeof this.value === 'number' ? '>=' : '==';
    return `${this.feature} ${op} ${this.value}`;
  }
}

function giniImpurity(rows) {
  const counts = classCounts(rows);
  let impurity = 1;
  const total = rows.length;
  for (const label in counts) {
    const prob = counts[label] / total;
    impurity -= prob * prob;
  }
  return impurity;
}

function classCounts(rows) {
  return rows.reduce((acc, row) => {
    acc[row.category] = (acc[row.category] || 0) + 1;
    return acc;
  }, {});
}

function partition(rows, question) {
  const trueRows = [], falseRows = [];
  rows.forEach(row => question.match(row) ? trueRows.push(row) : falseRows.push(row));
  return { trueRows, falseRows };
}

function infoGain(left, right, currentUncertainty) {
  const p = left.length / (left.length + right.length);
  return currentUncertainty - p * giniImpurity(left) - (1 - p) * giniImpurity(right);
}

function bestSplit(rows) {
  let bestGain = 0, bestQuestion = null;
  const currentUncertainty = giniImpurity(rows);
  const features = Object.keys(rows[0]).filter(k => k !== 'category');

  for (const feature of features) {
    const values = [...new Set(rows.map(r => r[feature]))];
    for (const val of values) {
      const question = new Question(feature, val);
      const { trueRows, falseRows } = partition(rows, question);
      if (!trueRows.length || !falseRows.length) continue;
      const gain = infoGain(trueRows, falseRows, currentUncertainty);
      if (gain >= bestGain) { bestGain = gain; bestQuestion = question; }
    }
  }
  return { bestGain, bestQuestion };
}

function buildTree(rows, depth = 0, maxDepth = 5) {
  const { bestGain, bestQuestion } = bestSplit(rows);
  if (bestGain === 0 || depth >= maxDepth) {
    const counts = classCounts(rows);
    const prediction = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
    return new DecisionTreeNode({ prediction, gini: giniImpurity(rows), samples: rows.length });
  }
  const { trueRows, falseRows } = partition(rows, bestQuestion);
  return new DecisionTreeNode({
    question: bestQuestion,
    trueBranch: buildTree(trueRows, depth + 1, maxDepth),
    falseBranch: buildTree(falseRows, depth + 1, maxDepth),
    gini: giniImpurity(rows),
    samples: rows.length
  });
}

function classify(row, node) {
  if (node.isLeaf()) return node.prediction;
  return node.question.match(row)
    ? classify(row, node.trueBranch)
    : classify(row, node.falseBranch);
}

function treeToJSON(node, depth = 0) {
  if (!node) return null;
  if (node.isLeaf()) {
    return { type: 'leaf', prediction: node.prediction, gini: +node.gini.toFixed(4), samples: node.samples, depth };
  }
  return {
    type: 'node',
    question: node.question.toString(),
    feature: node.question.feature,
    value: node.question.value,
    gini: +node.gini.toFixed(4),
    samples: node.samples,
    depth,
    trueBranch: treeToJSON(node.trueBranch, depth + 1),
    falseBranch: treeToJSON(node.falseBranch, depth + 1)
  };
}

// Training data — feature engineering for transactions
const TRAINING_DATA = [
  { type: 'credit', amount: 95000, recurring: 1, description_type: 'salary',     category: 'Employment Income' },
  { type: 'credit', amount: 5000,  recurring: 0, description_type: 'freelance',  category: 'Other Income' },
  { type: 'credit', amount: 2000,  recurring: 0, description_type: 'other',      category: 'Other Income' },
  { type: 'debit',  amount: 25000, recurring: 1, description_type: 'rent',       category: 'Fixed - Mandatory' },
  { type: 'debit',  amount: 12000, recurring: 1, description_type: 'loan',       category: 'Fixed - Mandatory' },
  { type: 'debit',  amount: 5000,  recurring: 1, description_type: 'insurance',  category: 'Fixed - Semi-Fixed' },
  { type: 'debit',  amount: 15000, recurring: 1, description_type: 'investment', category: 'Savings' },
  { type: 'debit',  amount: 8000,  recurring: 0, description_type: 'grocery',    category: 'Variable - Necessary' },
  { type: 'debit',  amount: 3000,  recurring: 0, description_type: 'utility',    category: 'Variable - Necessary' },
  { type: 'debit',  amount: 2500,  recurring: 0, description_type: 'transport',  category: 'Variable - Necessary' },
  { type: 'debit',  amount: 3000,  recurring: 0, description_type: 'dining',     category: 'Variable - Discretionary' },
  { type: 'debit',  amount: 4000,  recurring: 0, description_type: 'shopping',   category: 'Variable - Discretionary' },
  { type: 'debit',  amount: 2000,  recurring: 0, description_type: 'entertainment', category: 'Variable - Discretionary' },
];

let trainedTree = null;

function getTree() {
  if (!trainedTree) trainedTree = buildTree(TRAINING_DATA);
  return trainedTree;
}

function classifyTransaction(transaction) {
  const tree = getTree();
  const features = {
    type: transaction.amount > 0 ? 'credit' : 'debit',
    amount: Math.abs(transaction.amount),
    recurring: transaction.recurring ? 1 : 0,
    description_type: transaction.description_type || 'other'
  };
  return classify(features, tree);
}

function getTreeStructure() {
  return treeToJSON(getTree());
}

function computeAccuracy() {
  const tree = getTree();
  const correct = TRAINING_DATA.filter(row => {
    const pred = classify(row, tree);
    return pred === row.category;
  }).length;
  return ((correct / TRAINING_DATA.length) * 100).toFixed(1);
}

module.exports = { classifyTransaction, getTreeStructure, computeAccuracy };
