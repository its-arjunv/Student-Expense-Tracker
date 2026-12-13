import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { dashboardImages } from '../data/images.js';
import { formatINR } from '../utils/formatters.js';
import ExpenseForm from '../components/ExpenseForm.jsx';
import ExpenseCard from '../components/ExpenseCard.jsx';
import Modal from '../components/Modal.jsx';

export default function Dashboard() {
  const {
    currentUser,
    expenses,
    monthlyBudget,
    savingsGoals,
    isLoadingData,
    dataError,
    addExpense,
    deleteExpense
  } = useApp();

  const [quickAddOpen, setQuickAddOpen] = useState(false);

  const metrics = useMemo(() => {
    const totalSpent = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const remaining = monthlyBudget - totalSpent;
    const usedPercent = monthlyBudget > 0 ? (totalSpent / monthlyBudget) * 100 : 0;
    const totalSaved = savingsGoals.reduce((sum, g) => sum + (Number(g.savedAmount) || 0), 0);
    const totalTarget = savingsGoals.reduce((sum, g) => sum + (Number(g.targetAmount) || 0), 0);
    return { totalSpent, remaining, usedPercent, totalSaved, totalTarget };
  }, [expenses, monthlyBudget, savingsGoals]);

  const recentExpenses = useMemo(() => {
    return [...expenses]
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .slice(0, 5);
  }, [expenses]);

  const budgetAlertState =
    monthlyBudget <= 0
      ? 'unset'
      : metrics.usedPercent >= 100
      ? 'danger'
      : metrics.usedPercent >= 80
      ? 'warning'
      : 'safe';

  return (
    <main className="tracker-container">
      <div className="page-banner-card">
        <div className="page-banner-copy">
          <h1>Welcome, {currentUser?.name || 'Student'} 👋</h1>
          <p>
            Here is your live student finance snapshot. Ordinary expenses count
            toward your monthly budget, while savings goals are tracked separately.
          </p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '14px' }}>
            <button
              type="button"
              className="primary-button"
              id="dashboardQuickAddBtn"
              onClick={() => setQuickAddOpen(true)}
            >
              + Quick Add Expense
            </button>
            <Link to="/expenses" className="secondary-button">
              Manage All Expenses
            </Link>
            <Link to="/calendar" className="secondary-button">
              📅 Day-Wise Calendar
            </Link>
          </div>
        </div>

        <div className="page-banner-media">
          {dashboardImages.map((img) => (
            <img key={img.id} src={img.src} alt={img.alt} />
          ))}
        </div>
      </div>

      {isLoadingData && (
        <div className="loading-banner">
          <span className="spinner-dot" /> Loading student finance data...
        </div>
      )}
      {dataError && <div className="error-alert-box">{dataError}</div>}

      {budgetAlertState === 'danger' && (
        <div className="error-alert-box" role="alert">
          🚨 Over-Budget Alert: You have used {metrics.usedPercent.toFixed(1)}% of your{' '}
          {formatINR(monthlyBudget)} monthly budget!
        </div>
      )}
      {budgetAlertState === 'warning' && (
        <div
          className="error-alert-box"
          style={{
            background: '#fffbeb',
            color: '#b45309',
            borderColor: '#d97706'
          }}
          role="alert"
        >
          ⚠️ Budget Warning: You have reached {metrics.usedPercent.toFixed(1)}% of your{' '}
          {formatINR(monthlyBudget)} monthly limit.
        </div>
      )}

      <section className="summary-grid" aria-label="Financial Summary Cards">
        <div className="summary-card">
          <span className="summary-label">Total Spent</span>
          <h2 className="summary-value">{formatINR(metrics.totalSpent)}</h2>
          <small>{expenses.length} recorded expenses</small>
        </div>

        <div className="summary-card">
          <span className="summary-label">Monthly Budget</span>
          <h2 className="summary-value">{formatINR(monthlyBudget)}</h2>
          <small>
            <Link to="/budget">Adjust budget →</Link>
          </small>
        </div>

        <div className="summary-card">
          <span className="summary-label">Remaining Balance</span>
          <h2
            className="summary-value"
            style={{ color: metrics.remaining < 0 ? 'var(--danger)' : 'var(--brand-green)' }}
          >
            {formatINR(metrics.remaining)}
          </h2>
          <small>
            {monthlyBudget > 0
              ? `${Math.min(metrics.usedPercent, 999).toFixed(1)}% utilized`
              : 'No monthly limit set'}
          </small>
        </div>

        <div className="summary-card">
          <span className="summary-label">Total Savings</span>
          <h2 className="summary-value">{formatINR(metrics.totalSaved)}</h2>
          <small>
            Target: {formatINR(metrics.totalTarget)} •{' '}
            <Link to="/savings">Goals →</Link>
          </small>
        </div>
      </section>

      <section className="card" style={{ marginTop: '22px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '14px',
            flexWrap: 'wrap',
            gap: '10px'
          }}
        >
          <h2>Recent Expenses</h2>
          <Link to="/expenses" className="feature-card-link">
            View & Filter All ({expenses.length}) →
          </Link>
        </div>

        {recentExpenses.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>
            No expenses recorded yet. Click "+ Quick Add Expense" above to log your first entry.
          </p>
        ) : (
          <div className="expense-list">
            {recentExpenses.map((exp) => (
              <ExpenseCard
                key={exp.id}
                expense={exp}
                onDelete={() => deleteExpense(exp.id)}
              />
            ))}
          </div>
        )}
      </section>

      <Modal
        isOpen={quickAddOpen}
        title="Quick Add Expense"
        onClose={() => setQuickAddOpen(false)}
      >
        <ExpenseForm
          onSubmit={async (payload) => {
            await addExpense(payload);
            setQuickAddOpen(false);
          }}
          onCancel={() => setQuickAddOpen(false)}
        />
      </Modal>
    </main>
  );
}
