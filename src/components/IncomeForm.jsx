
import { useState } from "react";

function IncomeForm({ onAdd }) {
  const [form, setForm] = useState({
    title: "",
    amount: "",
    category: "Salary",
    date: "",
    description: ""
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    onAdd({
      ...form,
      id: Date.now(),
      amount: Number(form.amount)
    });

    setForm({
      title: "",
      amount: "",
      category: "Salary",
      date: "",
      description: ""
    });
  };

  return (
    <div className="income-form">
      <h2>Add New Income</h2>
      <p>Enter your income details below.</p>

      <form onSubmit={handleSubmit}>
        <label>Income Title</label>
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="e.g. Monthly Salary"
          required
        />

        <label>Amount (₹)</label>
        <input
          type="number"
          name="amount"
          value={form.amount}
          onChange={handleChange}
          placeholder="Enter amount"
          min="1"
          required
        />

        <label>Income Category</label>
        <select
          name="category"
          value={form.category}
          onChange={handleChange}
        >
          <option>Salary</option>
          <option>Business</option>
          <option>Freelance</option>
          <option>Investment</option>
          <option>Other</option>
        </select>

        <label>Date</label>
        <input
          type="date"
          name="date"
          value={form.date}
          onChange={handleChange}
          required
        />

        <label>Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Enter description"
        />

        <button type="submit">
          + Add Income
        </button>
      </form>
    </div>
  );
}

export default IncomeForm;
