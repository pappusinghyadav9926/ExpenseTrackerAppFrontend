
import { useEffect, useMemo, useState } from "react";
import "./App.css";

const today = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
};

const currentMonth = () => today().slice(0, 7);

const incomeCategories = [
  "Salary",
  "Business",
  "Freelance",
  "Investment",
  "Other",
];

const expenseCategories = [
  "Food",
  "Shopping",
  "Transport",
  "Education",
  "Bills",
  "Health",
  "Entertainment",
  "Travel",
  "Other",
];

const readStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

function App() {
  const [incomes, setIncomes] = useState(() =>
    readStorage("incomes", [])
  );

  const [expenses, setExpenses] = useState(() =>
    readStorage("expenses", [])
  );

  const [budget, setBudget] = useState(() =>
    readStorage("monthlyBudget", 25000)
  );

  const [page, setPage] = useState("Dashboard");
  const [selectedMonth, setSelectedMonth] = useState(currentMonth());

  const [form, setForm] = useState({
    title: "",
    amount: "",
    category: "Food",
    date: today(),
    description: "",
  });

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterType, setFilterType] = useState("All");

  useEffect(() => {
    localStorage.setItem("incomes", JSON.stringify(incomes));
  }, [incomes]);

  useEffect(() => {
    localStorage.setItem("expenses", JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem("monthlyBudget", JSON.stringify(budget));
  }, [budget]);

  // Monthly calculations
  const monthlyIncomes = incomes.filter(
    (item) => item.date?.startsWith(selectedMonth)
  );

  const monthlyExpenses = expenses.filter(
    (item) => item.date?.startsWith(selectedMonth)
  );

  const monthlyIncome = monthlyIncomes.reduce(
    (sum, item) => sum + Number(item.amount), 0
  );

  const monthlyExpense = monthlyExpenses.reduce(
    (sum, item) => sum + Number(item.amount), 0
  );

  const monthlySavings = monthlyIncome - monthlyExpense;

  // Overall calculations
  const totalIncome = incomes.reduce(
    (sum, item) => sum + Number(item.amount), 0
  );

  const totalExpense = expenses.reduce(
    (sum, item) => sum + Number(item.amount), 0
  );

  const totalSavings = totalIncome - totalExpense;

  // Budget calculations
  const budgetUsed = budget > 0
    ? (monthlyExpense / Number(budget)) * 100
    : 0;

  const budgetRemaining = Number(budget) - monthlyExpense;

  // All transactions
  const allTransactions = useMemo(() => {
    return [
      ...incomes.map((item) => ({ ...item, type: "Income" })),
      ...expenses.map((item) => ({ ...item, type: "Expense" })),
    ].sort((a, b) => b.date.localeCompare(a.date));
  }, [incomes, expenses]);

  // Date and category filters
  const filteredTransactions = allTransactions.filter((item) => {
    const dateMatch =
      (!fromDate || item.date >= fromDate) &&
      (!toDate || item.date <= toDate);

    const categoryMatch =
      filterCategory === "All" ||
      item.category === filterCategory;

    const typeMatch =
      filterType === "All" ||
      item.type === filterType;

    return dateMatch && categoryMatch && typeMatch;
  });

  // Expense category chart data
  const categoryTotals = expenseCategories
    .map((category) => ({
      category,
      amount: monthlyExpenses
        .filter((item) => item.category === category)
        .reduce((sum, item) => sum + Number(item.amount), 0),
    }))
    .filter((item) => item.amount > 0);

  const highestCategoryAmount = Math.max(
    ...categoryTotals.map((item) => item.amount),
    1
  );

  // Add transaction
  const addTransaction = (type) => {
    if (!form.title.trim() || Number(form.amount) <= 0 || !form.date) {
      alert("Please enter valid transaction details.");
      return;
    }

    const newTransaction = {
      ...form,
      id: Date.now(),
      amount: Number(form.amount),
    };

    if (type === "Income") {
      setIncomes((previous) => [...previous, newTransaction]);
    } else {
      setExpenses((previous) => [...previous, newTransaction]);
    }

    setForm({
      title: "",
      amount: "",
      category: type === "Income" ? "Salary" : "Food",
      date: today(),
      description: "",
    });

    setPage("Dashboard");
  };

  // Download expense report as CSV
  const downloadReport = () => {
    const reportExpenses = filteredTransactions.filter(
      (item) => item.type === "Expense"
    );

    if (reportExpenses.length === 0) {
      alert("No expense records available for this filter.");
      return;
    }

    const headers = [
      "Title",
      "Amount",
      "Category",
      "Date",
      "Description",
    ];

    const rows = reportExpenses.map((item) => [
      item.title,
      item.amount,
      item.category,
      item.date,
      item.description || "",
    ]);

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `expense-report-${today()}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const money = (amount) =>
    `₹${Number(amount).toLocaleString("en-IN")}`;

  const changePage = (nextPage) => {
    setPage(nextPage);

    if (nextPage === "Income") {
      setForm({
        title: "",
        amount: "",
        category: "Salary",
        date: today(),
        description: "",
      });
    }

    if (nextPage === "Expense") {
      setForm({
        title: "",
        amount: "",
        category: "Food",
        date: today(),
        description: "",
      });
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <h2>Expense Tracker</h2>

        <nav>
          {["Dashboard", "Income", "Expense", "Transactions", "Budget", "Analytics"].map(
            (item) => (
              <button
                key={item}
                className={page === item ? "active" : ""}
                onClick={() => changePage(item)}
              >
                {item === "Income" ? "Add Income" :
                 item === "Expense" ? "Add Expense" : item}
              </button>
            )
          )}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* DASHBOARD */}
        {page === "Dashboard" && (
          <section>
            <h1>Dashboard</h1>
            <p className="page-subtitle">
              Welcome to your personal Expense Tracker.
            </p>

            <div className="month-filter">
              <label htmlFor="dashboard-month">Select Month:</label>
              <input
                id="dashboard-month"
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              />
            </div>

            <div className="dashboard-cards">
              <div className="card income-card">
                <h3>Monthly Income</h3>
                <h2>{money(monthlyIncome)}</h2>
              </div>

              <div className="card expense-card">
                <h3>Monthly Expenses</h3>
                <h2>{money(monthlyExpense)}</h2>
              </div>

              <div className="card savings-card">
                <h3>Monthly Savings</h3>
                <h2>{money(monthlySavings)}</h2>
              </div>
            </div>

            <h2 className="section-heading">Overall Summary</h2>

            <div className="dashboard-cards">
              <div className="card">
                <h3>Total Income</h3>
                <h2>{money(totalIncome)}</h2>
              </div>

              <div className="card">
                <h3>Total Expenses</h3>
                <h2>{money(totalExpense)}</h2>
              </div>

              <div className="card">
                <h3>Total Savings</h3>
                <h2>{money(totalSavings)}</h2>
              </div>
            </div>

            <h2 className="section-heading">Monthly Budget</h2>

            <div className="budget-card">
              <div className="budget-heading">
                <div>
                  <h3>Budget: {money(budget)}</h3>
                  <p>Spent: {money(monthlyExpense)}</p>
                </div>
                <strong>{Math.round(budgetUsed)}%</strong>
              </div>

              <div className="progress-track">
                <div
                  className={`progress-fill ${budgetUsed > 100 ? "over-budget" : ""}`}
                  style={{ width: `${Math.min(budgetUsed, 100)}%` }}
                />
              </div>

              <p className={budgetRemaining < 0 ? "expense-text" : "income-text"}>
                {budgetRemaining >= 0
                  ? `${money(budgetRemaining)} budget remaining`
                  : `${money(Math.abs(budgetRemaining))} over budget`}
              </p>

              <button className="secondary-btn" onClick={() => setPage("Budget")}>
                Manage Budget
              </button>
            </div>

            <h2 className="section-heading">Recent Transactions</h2>

            <div className="transactions-list">
              {allTransactions.length === 0 ? (
                <p className="empty-message">No transactions added yet.</p>
              ) : (
                allTransactions.slice(0, 5).map((item) => (
                  <div className="transaction-item" key={`${item.type}-${item.id}`}>
                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.category} | {item.date}</p>
                    </div>

                    <strong className={item.type === "Income" ? "income-text" : "expense-text"}>
                      {item.type === "Income" ? "+" : "-"}{money(item.amount)}
                    </strong>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* INCOME FORM */}
        {page === "Income" && (
          <section>
            <h1>Add Income</h1>
            <p className="page-subtitle">Enter your income details below.</p>

            <div className="form-card">
              <form onSubmit={(e) => {
                e.preventDefault();
                addTransaction("Income");
              }}>
                <label>Income Title</label>
                <input
                  type="text"
                  placeholder="e.g. Monthly Salary"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />

                <label>Amount (₹)</label>
                <input
                  type="number"
                  min="1"
                  placeholder="Enter amount"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  required
                />

                <label>Income Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {incomeCategories.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>

                <label>Date</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  required
                />

                <label>Description</label>
                <textarea
                  placeholder="Optional details"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />

                <button className="primary-btn" type="submit">
                  Save Income
                </button>
              </form>
            </div>
          </section>
        )}

        {/* EXPENSE FORM */}
        {page === "Expense" && (
          <section>
            <h1>Add Expense</h1>
            <p className="page-subtitle">Enter your expense details below.</p>

            <div className="form-card">
              <form onSubmit={(e) => {
                e.preventDefault();
                addTransaction("Expense");
              }}>
                <label>Expense Title</label>
                <input
                  type="text"
                  placeholder="e.g. Grocery"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />

                <label>Amount (₹)</label>
                <input
                  type="number"
                  min="1"
                  placeholder="Enter amount"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  required
                />

                <label>Expense Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {expenseCategories.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>

                <label>Date</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  required
                />

                <label>Description</label>
                <textarea
                  placeholder="Optional details"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />

                <button className="primary-btn expense-button" type="submit">
                  Save Expense
                </button>
              </form>
            </div>
          </section>
        )}

        {/* TRANSACTIONS AND FILTERS */}
        {page === "Transactions" && (
          <section>
            <h1>All Transactions</h1>
            <p className="page-subtitle">
              Filter your income and expenses by date, category and type.
            </p>

            <div className="filter-card">
              <div className="filter-grid">
                <div>
                  <label>From Date</label>
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                  />
                </div>

                <div>
                  <label>To Date</label>
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                  />
                </div>

                <div>
                  <label>Category</label>
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                  >
                    <option value="All">All Categories</option>
                    {[...new Set([...incomeCategories, ...expenseCategories])].map(
                      (category) => (
                        <option key={category}>{category}</option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label>Transaction Type</label>
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                  >
                    <option value="All">All Types</option>
                    <option value="Income">Income</option>
                    <option value="Expense">Expense</option>
                  </select>
                </div>
              </div>

              <button
                className="secondary-btn"
                onClick={() => {
                  setFromDate("");
                  setToDate("");
                  setFilterCategory("All");
                  setFilterType("All");
                }}
              >
                Clear Filters
              </button>

              <button className="download-btn" onClick={downloadReport}>
                Download Expense Report (CSV)
              </button>
            </div>

            <div className="transactions-list">
              <h3 className="list-heading">
                Results: {filteredTransactions.length}
              </h3>

              {filteredTransactions.length === 0 ? (
                <p className="empty-message">No matching transactions found.</p>
              ) : (
                filteredTransactions.map((item) => (
                  <div className="transaction-item" key={`${item.type}-${item.id}`}>
                    <div>
                      <strong>{item.title}</strong>
                      <p>
                        {item.category} | {item.date} | {item.type}
                      </p>
                      {item.description && <small>{item.description}</small>}
                    </div>

                    <strong className={item.type === "Income" ? "income-text" : "expense-text"}>
                      {item.type === "Income" ? "+" : "-"}{money(item.amount)}
                    </strong>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* MONTHLY BUDGET */}
        {page === "Budget" && (
          <section>
            <h1>Monthly Budget</h1>
            <p className="page-subtitle">
              Set a spending limit for the selected month.
            </p>

            <div className="budget-card budget-settings">
              <label>Select Month</label>
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              />

              <label>Monthly Budget Limit (₹)</label>
              <input
                type="number"
                min="0"
                value={budget}
                onChange={(e) => setBudget(Math.max(0, Number(e.target.value)))}
              />

              <div className="budget-heading">
                <div>
                  <h3>Spent: {money(monthlyExpense)}</h3>
                  <p>Budget: {money(budget)}</p>
                </div>
                <strong>{Math.round(budgetUsed)}%</strong>
              </div>

              <div className="progress-track">
                <div
                  className={`progress-fill ${budgetUsed > 100 ? "over-budget" : ""}`}
                  style={{ width: `${Math.min(budgetUsed, 100)}%` }}
                />
              </div>

              <p className={budgetRemaining < 0 ? "expense-text" : "income-text"}>
                {budgetRemaining >= 0
                  ? `${money(budgetRemaining)} remaining`
                  : `${money(Math.abs(budgetRemaining))} over budget`}
              </p>
            </div>
          </section>
        )}

        {/* ANALYTICS AND CHARTS */}
        {page === "Analytics" && (
          <section>
            <h1>Expense Analytics</h1>
            <p className="page-subtitle">
              Category-wise expense chart for the selected month.
            </p>

            <div className="month-filter">
              <label>Select Month:</label>
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              />
            </div>

            <div className="dashboard-cards">
              <div className="card expense-card">
                <h3>Monthly Expenses</h3>
                <h2>{money(monthlyExpense)}</h2>
              </div>
              <div className="card savings-card">
                <h3>Monthly Savings</h3>
                <h2>{money(monthlySavings)}</h2>
              </div>
            </div>

            <div className="chart-card">
              <h2>Category-wise Expenses</h2>

              {categoryTotals.length === 0 ? (
                <p className="empty-message">
                  No expenses available for this month.
                </p>
              ) : (
                categoryTotals.map((item) => (
                  <div className="chart-row" key={item.category}>
                    <div className="chart-label">
                      <span>{item.category}</span>
                      <strong>{money(item.amount)}</strong>
                    </div>

                    <div className="chart-track">
                      <div
                        className="chart-bar"
                        style={{
                          width: `${(item.amount / highestCategoryAmount) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
