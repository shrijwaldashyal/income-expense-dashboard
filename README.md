# FinDash — Monthly Income & Expense Analysis with Decision Trees

A full-stack web application for analyzing monthly income and expenses using a Decision Tree ML classifier.

---

## Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Frontend  | React 18, Vite, Chart.js          |
| Backend   | Node.js, Express.js               |
| ML Model  | Decision Tree (CART, Gini impurity) — custom implementation |
| Styling   | Custom CSS (dark theme)           |
| Data      | JSON flat-file store              |

---

## Project Structure

```
income-expense-dashboard/
├── backend/
│   ├── server.js               # Express entry point
│   ├── package.json
│   ├── routes/
│   │   ├── transactions.js     # CRUD endpoints
│   │   └── analysis.js         # Summary, tree, budget advice
│   ├── models/
│   │   └── decisionTree.js     # Decision Tree (CART) implementation
│   └── data/
│       └── transactions.json   # Flat-file database
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── src/
        ├── App.jsx              # Main app with sidebar + routing
        ├── index.css            # Global dark theme
        ├── utils/api.js         # Axios API helpers
        └── components/
            ├── KPICards.jsx
            ├── BarChart.jsx
            ├── DonutChart.jsx
            ├── TrendChart.jsx
            ├── DecisionTreeViz.jsx
            ├── TransactionList.jsx
            ├── AddTransactionModal.jsx
            └── BudgetAdvice.jsx
```

---

## Getting Started

### Prerequisites
- Node.js v18+ installed
- npm v9+

---

### 1. Start the Backend

```bash
cd backend
npm install
npm run dev       # nodemon (auto-reload)
# OR
npm start         # plain node
```

Backend runs at: **http://localhost:5000**

---

### 2. Start the Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**

The Vite dev server proxies `/api` → `http://localhost:5000` automatically.

---

## API Endpoints

| Method | Endpoint                              | Description                         |
|--------|---------------------------------------|-------------------------------------|
| GET    | `/api/health`                         | Server health check                 |
| GET    | `/api/transactions?month=5&year=2025` | Fetch transactions for a period     |
| POST   | `/api/transactions`                   | Create + auto-classify transaction  |
| PUT    | `/api/transactions/:id`               | Update a transaction                |
| DELETE | `/api/transactions/:id`               | Delete a transaction                |
| POST   | `/api/transactions/classify/all`      | Re-classify all transactions        |
| GET    | `/api/analysis/summary`               | Income/expense/savings summary      |
| GET    | `/api/analysis/tree`                  | Decision tree structure + accuracy  |
| GET    | `/api/analysis/categories`            | Category-level breakdown            |
| GET    | `/api/analysis/budget-advice`         | 50/30/20 rule + recommendations     |

---

## Decision Tree Details

- **Algorithm**: CART (Classification and Regression Trees)
- **Split criterion**: Gini Impurity
- **Max depth**: 4 levels
- **Features**: `type` (credit/debit), `amount`, `recurring` (boolean), `description_type`
- **Categories**: Employment Income, Other Income, Fixed-Mandatory, Fixed-Semi-Fixed, Variable-Necessary, Variable-Discretionary, Savings

### How classification works:
1. A new transaction is submitted via POST `/api/transactions`
2. The backend extracts features from the transaction object
3. The trained decision tree traverses nodes based on Gini-optimal splits
4. The leaf node prediction is stored as `dtCategory`

---

## Dashboard Pages

| Page             | Description                                              |
|------------------|----------------------------------------------------------|
| Dashboard        | KPI cards, bar chart, donut chart, trend line, tree      |
| Transactions     | Full transaction list with delete + add                  |
| Decision Tree    | Full tree visualization + algorithm explainer            |
| Budget Planner   | 50/30/20 rule tracker + AI recommendations               |

---

## Sample POST Request

```json
POST /api/transactions
{
  "description": "Grocery Shopping - BigBasket",
  "amount": -3800,
  "date": "2025-06-20",
  "recurring": false,
  "description_type": "grocery"
}
```

Response includes `dtCategory: "Variable - Necessary"` from the Decision Tree.

---

## License
MIT — free to use for academic and personal projects.
