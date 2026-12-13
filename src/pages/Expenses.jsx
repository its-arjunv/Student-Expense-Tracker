import React, { useState, useMemo, useRef } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { CATEGORIES, formatINR } from '../utils/formatters.js';
import ExpenseForm from '../components/ExpenseForm.jsx';
import ExpenseCard from '../components/ExpenseCard.jsx';
import Modal from '../components/Modal.jsx';

export default function Expenses() {
  const { expenses, isLoadingData, addExpense, updateExpense, deleteExpense } = useApp();

  const [editingExpense, setEditingExpense] = useState(null);
  const [formFocusTrigger, setFormFocusTrigger] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('date-desc');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const searchInputRef = useRef(null);

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = expenses.filter((exp) => {
      const matchCat =
        selectedCategory === 'All' || exp.category === selectedCategory;
      const matchSearch =
        !q ||
        exp.title.toLowerCase().includes(q) ||
        (exp.notes || '').toLowerCase().includes(q) ||
        (exp.paymentMethod || '').toLowerCase().includes(q);
      return matchCat && matchSearch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'date-desc') return (b.date || '').localeCompare(a.date || '');
      if (sortBy === 'date-asc') return (a.date || '').localeCompare(b.date || '');
      if (sortBy === 'amount-desc') return Number(b.amount) - Number(a.amount);
      if (sortBy === 'amount-asc') return Number(a.amount) - Number(b.amount);
      return 0;
    });
  }, [expenses, searchQuery, selectedCategory, sortBy]);

  const filteredTotal = useMemo(
    () => filteredExpenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0),
    [filteredExpenses]
  );

  const handleSaveExpense = async (payload) => {
    if (editingExpense) {
      await updateExpense(editingExpense.id, payload);
      setEditingExpense(null);
    } else {
      await addExpense(payload);
    }
  };

  const handleStartEdit = (expense) => {
    setEditingExpense(expense);
    setFormFocusTrigger((n) => n + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteExpense(deleteTarget.id);
    if (editingExpense?.id === deleteTarget.id) {
      setEditingExpense(null);
    }
    setDeleteTarget(null);
  };

  return (
    <main className="tracker-container">
      <div className="tracker-header" style={{ marginBottom: '20px' }}>
        <div>
          <h1>Expense Management</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Add, edit, delete, search, filter, and sort your student expenses.
          </p>
        </div>
        <button
          type="button"
          className="secondary-button"
          onClick={() => searchInputRef.current?.focus()}
        >
          🔍 Focus Search
        </button>
      </div>

      {isLoadingData && (
        <div className="loading-banner">
          <span className="spinner-dot" /> Syncing expenses...
        </div>
      )}

      <div className="tracker-grid">
        <section className="card">
          <h2 style={{ marginBottom: '14px' }}>
            {editingExpense ? `Edit Expense: ${editingExpense.title}` : 'Add New Expense'}
          </h2>
          <ExpenseForm
            initialData={editingExpense}
            autoFocusTrigger={formFocusTrigger}
            onSubmit={handleSaveExpense}
            onCancel={editingExpense ? () => setEditingExpense(null) : null}
          />
        </section>

        <section className="card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '10px',
              marginBottom: '14px'
            }}
          >
            <h2>
              Expense History ({filteredExpenses.length})
            </h2>
            <span className="preview-status-badge">
              Showing Total: {formatINR(filteredTotal)}
            </span>
          </div>

          <div className="filter-bar" style={{ marginBottom: '16px' }}>
            <input
              ref={searchInputRef}
              id="expenseSearchInput"
              type="search"
              placeholder="Search title, notes, or UPI/Cash..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            <select
              id="expenseCategoryFilter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              id="expenseSortSelect"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="amount-desc">Highest Amount</option>
              <option value="amount-asc">Lowest Amount</option>
            </select>
          </div>

          {filteredExpenses.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', padding: '16px 0' }}>
              No expenses match your current filters.
            </p>
          ) : (
            <div className="expense-list">
              {filteredExpenses.map((exp) => (
                <ExpenseCard
                  key={exp.id}
                  expense={exp}
                  onEdit={handleStartEdit}
                  onDelete={(item) => setDeleteTarget(item)}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      <Modal
        isOpen={Boolean(deleteTarget)}
        title="Confirm Delete Expense"
        onClose={() => setDeleteTarget(null)}
      >
        <p style={{ marginBottom: '18px', color: 'var(--text-muted)' }}>
          Are you sure you want to permanently delete{' '}
          <strong>{deleteTarget?.title}</strong> ({formatINR(deleteTarget?.amount)})?
        </p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="secondary-button"
            onClick={() => setDeleteTarget(null)}
          >
            Cancel
          </button>
          <button
            type="button"
            className="primary-button"
            style={{ background: 'var(--danger)' }}
            onClick={handleConfirmDelete}
          >
            Yes, Delete
          </button>
        </div>
      </Modal>
    </main>
  );
}
