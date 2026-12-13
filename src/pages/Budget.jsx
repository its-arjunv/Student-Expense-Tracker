import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { formatINR, getCategoryInfo } from '../utils/formatters.js';

export default function Budget() {
  const { expenses, monthlyBudget, updateBudget } = useApp();
  const [budgetInput, setBudgetInput] = useState(String(monthlyBudget));
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const budgetInputRef = useRef(null);

  useEffect(() => {
    setBudgetInput(String(monthlyBudget));
  }, [monthlyBudget]);

  const stats = useMemo(() => {
    const totalSpent = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const remaining = monthlyBudget - totalSpent;
    const percent = monthlyBudget > 0 ? (totalSpent / monthlyBudget) * 100 : 0;

    const now = new Date();
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const daysLeft = Math.max(1, daysInMonth - now.getDate() + 1);
    const dailySafeAllowance = remaining > 0 ? remaining / daysLeft : 0;

    const byCategory = {};
    expenses.forEach((e) => {
      const cat = e.category === 'Travel' ? 'Transport' : e.category || 'Other';
      byCategory[cat] = (byCategory[cat] || 0) + (Number(e.amount) || 0);
    });
    const categoryRows = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);

    return {
      totalSpent,
      remaining,
      percent,
      daysLeft,
      dailySafeAllowance,
      categoryRows
    };
  }, [expenses, monthlyBudget]);

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    setError('');
    const num = Number(budgetInput);
    if (!Number.isFinite(num) || num < 0) {
      setError('Please enter ₹0 or a valid positive monthly budget.');
      budgetInputRef.current?.focus();
      return;
    }
    setIsSaving(true);
    try {
      await updateBudget(num);
    } catch (err) {
      setError(err.message || 'Could not update budget.');
    } finally {
      setIsSaving(false);
    }
  };

  const meterClass =
    monthlyBudget <= 0
      ? ''
      : stats.percent >= 100
      ? 'danger'
      : stats.percent >= 80
      ? 'warning'
      : '';

  return (
    <main className="tracker-container">
      <div style={{ marginBottom: '20px' }}>
        <h1>Monthly Budget Management</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Control your monthly student allowance with automatic 80% warning and 100% over-budget alerts.
        </p>
      </div>

      {monthlyBudget === 0 && (
        <div className="success-alert-box">
          ℹ️ Your monthly budget is currently set to ₹0 (unrestricted). Enter a monthly limit below to enable 80% and 100% alerts.
        </div>
      )}

      {monthlyBudget > 0 && stats.percent >= 100 && (
        <div className="error-alert-box" role="alert">
          🚨 Over-Budget Alert: You have exceeded your {formatINR(monthlyBudget)} monthly budget by{' '}
          {formatINR(Math.abs(stats.remaining))} ({stats.percent.toFixed(1)}% used).
        </div>
      )}

      {monthlyBudget > 0 && stats.percent >= 80 && stats.percent < 100 && (
        <div
          className="error-alert-box"
          style={{
            background: '#fffbeb',
            color: '#b45309',
            borderColor: '#d97706'
          }}
          role="alert"
        >
          ⚠️ Approaching Limit: You have used {stats.percent.toFixed(1)}% of your monthly budget. Only{' '}
          {formatINR(stats.remaining)} remains.
        </div>
      )}

      <section className="summary-grid" style={{ marginBottom: '22px' }}>
        <div className="summary-card">
          <span className="summary-label">Monthly Limit</span>
          <h2 className="summary-value">{formatINR(monthlyBudget)}</h2>
          <small>Active student budget</small>
        </div>

        <div className="summary-card">
          <span className="summary-label">Total Spent</span>
          <h2 className="summary-value">{formatINR(stats.totalSpent)}</h2>
          <small>
            {monthlyBudget > 0 ? `${stats.percent.toFixed(1)}% of limit` : 'No cap active'}
          </small>
        </div>

        <div className="summary-card">
          <span className="summary-label">Remaining Balance</span>
          <h2
            className="summary-value"
            style={{ color: stats.remaining < 0 ? 'var(--danger)' : 'var(--brand-green)' }}
          >
            {formatINR(stats.remaining)}
          </h2>
          <small>{stats.remaining < 0 ? 'Over monthly budget' : 'Available to spend'}</small>
        </div>

        <div className="summary-card">
          <span className="summary-label">Safe Daily Allowance</span>
          <h2 className="summary-value">{formatINR(stats.dailySafeAllowance)}</h2>
          <small>Across {stats.daysLeft} days left this month</small>
        </div>
      </section>

      <div className="tracker-grid">
        <section className="card">
          <h2>Update Monthly Budget</h2>
          <p style={{ color: 'var(--text-muted)', margin: '8px 0 14px', fontSize: '14px' }}>
            Adjust your hostel/pocket-money monthly cap anytime. Savings deposits are tracked separately.
          </p>

          {error && <div className="error-alert-box">{error}</div>}

          <form onSubmit={handleSaveBudget} noValidate>
            <div className="form-group">
              <label htmlFor="budgetAmountInput">Monthly Budget (₹)</label>
              <input
                ref={budgetInputRef}
                id="budgetAmountInput"
                type="number"
                min="0"
                step="100"
                value={budgetInput}
                onChange={(e) => setBudgetInput(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '12px' }}>
              <button
                type="submit"
                id="saveBudgetBtn"
                className="primary-button"
                disabled={isSaving}
              >
                {isSaving ? 'Saving...' : 'Save Monthly Budget'}
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => setBudgetInput('10000')}
              >
                Reset to ₹10,000
              </button>
            </div>
          </form>

          <div style={{ marginTop: '22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', fontWeight: 600 }}>
              <span>Budget Utilization</span>
              <span>{monthlyBudget > 0 ? `${Math.min(stats.percent, 999).toFixed(1)}%` : '0%'}</span>
            </div>
            <div className="budget-meter-track">
              <div
                className={`budget-meter-fill ${meterClass}`}
                style={{ width: `${Math.min(Math.max(stats.percent, 0), 100)}%` }}
              />
            </div>
          </div>
        </section>

        <section className="card">
          <h2>Category Share Against Budget</h2>
          {stats.categoryRows.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', marginTop: '12px' }}>
              No expenses recorded yet.
            </p>
          ) : (
            <table className="reports-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Spent</th>
                  <th>% of Budget</th>
                </tr>
              </thead>
              <tbody>
                {stats.categoryRows.map(([cat, amt]) => {
                  const meta = getCategoryInfo(cat);
                  const share = monthlyBudget > 0 ? (amt / monthlyBudget) * 100 : 0;
                  return (
                    <tr key={cat}>
                      <td>
                        {meta.icon} {cat}
                      </td>
                      <td>
                        <strong>{formatINR(amt)}</strong>
                      </td>
                      <td>{monthlyBudget > 0 ? `${share.toFixed(1)}%` : '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </main>
  );
}
