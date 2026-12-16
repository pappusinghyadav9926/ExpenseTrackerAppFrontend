
import { useState } from "react";

function ExpenseForm({ onAdd }) {
  const [form, setForm] = useState({
    title: "",
    amount: "",
    category: "Food",
    date: "",
    paymentMethod: "Cash",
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
      category: "Food",
      date: "",
      paymentMethod: "Cash",
      description: ""
    });
  };

  return (
    <div className="income-form">
      <h2>Add New Expense</h2>
      <p>Enter your expense details below.</p>

      <form onSubmit={handleSubmit}>
        <label>Expense Title</label>
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="e.g. Grocery Shopping"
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

        <label>Expense Category</label>
        <select
          name="category"
          value={form.category}
          onChange={handleChange}
        >
          <option>Food</option>
          <option>Shopping</option>
          <option>Transport</option>
          <option>Education</option>
          <option>Bills</option>
          <option>Health</option>
          <option>Entertainment</option>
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

        <label>Payment Method</label>
        <select
          name="paymentMethod"
          value={form.paymentMethod}
          onChange={handleChange}
        >
          <option>Cash</option>
          <option>UPI</option>
          <option>Debit Card</option>
          <option>Credit Card</option>
          <option>Net Banking</option>
        </select>

        <label>Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Enter description"
        />

        <button type="submit">
          + Add Expense
        </button>
      </form>
    </div>
  );
}

export default ExpenseForm;
