import React, { useState, useMemo, useRef } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { savingsImages } from '../data/images.js';
import { formatINR, formatDateDisplay } from '../utils/formatters.js';
import Modal from '../components/Modal.jsx';

export default function Savings() {
  const {
    savingsGoals,
    savingsTransactions,
    createSavingsGoal,
    deleteSavingsGoal,
    transactSavingsGoal,
    toggleGoalCompleted
  } = useApp();

  const [goalName, setGoalName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [initialSaved, setInitialSaved] = useState('0');
  const [deadline, setDeadline] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  // Deposit / Withdraw Modal state
  const [txModal, setTxModal] = useState({ open: false, goal: null, type: 'deposit' });
  const [txAmount, setTxAmount] = useState('');
  const [txNote, setTxNote] = useState('');
  const [txError, setTxError] = useState('');
  const [isTxSubmitting, setIsTxSubmitting] = useState(false);

  const goalNameInputRef = useRef(null);

  const summary = useMemo(() => {
    const totalSaved = savingsGoals.reduce((s, g) => s + (Number(g.savedAmount) || 0), 0);
    const totalTarget = savingsGoals.reduce((s, g) => s + (Number(g.targetAmount) || 0), 0);
    const remaining = Math.max(0, totalTarget - totalSaved);
    const progress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;
    return { totalSaved, totalTarget, remaining, progress };
  }, [savingsGoals]);

  const handleCreateGoal = async (e) => {
    e.preventDefault();
    setFormError('');
    setIsCreating(true);
    try {
      await createSavingsGoal({
        name: goalName,
        targetAmount: Number(targetAmount),
        savedAmount: Number(initialSaved || 0),
        deadline,
        description
      });
      setGoalName('');
      setTargetAmount('');
      setInitialSaved('0');
      setDeadline('');
      setDescription('');
      goalNameInputRef.current?.focus();
    } catch (err) {
      setFormError(err.message || 'Could not create savings goal.');
    } finally {
      setIsCreating(false);
    }
  };

  const openTxModal = (goal, type) => {
    setTxModal({ open: true, goal, type });
    setTxAmount('');
    setTxNote('');
    setTxError('');
  };

  const handleTxSubmit = async (e) => {
    e.preventDefault();
    setTxError('');
    setIsTxSubmitting(true);
    try {
      await transactSavingsGoal(txModal.goal.id, txModal.type, Number(txAmount), txNote);
      setTxModal({ open: false, goal: null, type: 'deposit' });
    } catch (err) {
      setTxError(err.message || 'Transaction failed.');
    } finally {
      setIsTxSubmitting(false);
    }
  };

  return (
    <main className="tracker-container">
      <div className="page-banner-card">
        <div className="page-banner-copy">
          <h1>Savings Management & Goals 🐷</h1>
          <p>
            Build dedicated student savings targets without affecting your monthly spending budget.
            Track deposits, validated withdrawals, and goal milestones.
          </p>
        </div>
        <div className="page-banner-media">
          {savingsImages.map((img) => (
            <img key={img.id} src={img.src} alt={img.alt} />
          ))}
        </div>
      </div>

      <section className="summary-grid" style={{ marginBottom: '22px' }}>
        <div className="summary-card">
          <span className="summary-label">Total Saved</span>
          <h2 className="summary-value">{formatINR(summary.totalSaved)}</h2>
          <small>{savingsGoals.length} active/completed goals</small>
        </div>

        <div className="summary-card">
          <span className="summary-label">Total Target</span>
          <h2 className="summary-value">{formatINR(summary.totalTarget)}</h2>
          <small>Combined goal targets</small>
        </div>

        <div className="summary-card">
          <span className="summary-label">Remaining to Save</span>
          <h2 className="summary-value">{formatINR(summary.remaining)}</h2>
          <small>Gap to reach all goals</small>
        </div>

        <div className="summary-card">
          <span className="summary-label">Overall Progress</span>
          <h2 className="summary-value">{summary.progress.toFixed(1)}%</h2>
          <small>Across all savings goals</small>
        </div>
      </section>

      <div className="tracker-grid">
        <section className="card">
          <h2 style={{ marginBottom: '14px' }}>Create New Savings Goal</h2>
          {formError && <div className="error-alert-box">{formError}</div>}

          <form onSubmit={handleCreateGoal} noValidate>
            <div className="form-group">
              <label htmlFor="goalNameInput">Goal Name *</label>
              <input
                ref={goalNameInputRef}
                id="goalNameInput"
                type="text"
                placeholder="e.g., Buy a Laptop, Gate Exam Fee"
                value={goalName}
                onChange={(e) => setGoalName(e.target.value)}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="goalTargetInput">Target Amount (₹) *</label>
                <input
                  id="goalTargetInput"
                  type="number"
                  min="1"
                  placeholder="e.g., 25000"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="goalInitialInput">Initial Deposit (₹)</label>
                <input
                  id="goalInitialInput"
                  type="number"
                  min="0"
                  value={initialSaved}
                  onChange={(e) => setInitialSaved(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="goalDeadlineInput">Target Date (Optional)</label>
              <input
                id="goalDeadlineInput"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="goalDescInput">Description</label>
              <input
                id="goalDescInput"
                type="text"
                placeholder="Why this goal matters"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <button
              type="submit"
              id="createGoalBtn"
              className="primary-button"
              style={{ marginTop: '10px' }}
              disabled={isCreating}
            >
              {isCreating ? 'Creating...' : '+ Create Savings Goal'}
            </button>
          </form>
        </section>

        <section className="card">
          <h2 style={{ marginBottom: '14px' }}>Your Savings Goals ({savingsGoals.length})</h2>
          {savingsGoals.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>
              No savings goals yet. Create your first target on the left!
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {savingsGoals.map((goal) => {
                const pct =
                  goal.targetAmount > 0
                    ? Math.min(100, (Number(goal.savedAmount) / Number(goal.targetAmount)) * 100)
                    : 0;
                return (
                  <div
                    key={goal.id}
                    style={{
                      border: '1px solid var(--border)',
                      borderRadius: '14px',
                      padding: '16px',
                      background: 'var(--bg-subtle)'
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '8px'
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: '16px' }}>{goal.name}</strong>
                        {goal.completed && (
                          <span
                            className="preview-status-badge"
                            style={{ marginLeft: '8px' }}
                          >
                            ✅ Completed
                          </span>
                        )}
                      </div>
                      <strong>
                        {formatINR(goal.savedAmount)} / {formatINR(goal.targetAmount)}
                      </strong>
                    </div>

                    {goal.description && (
                      <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
                        {goal.description}
                      </p>
                    )}

                    <div className="budget-meter-track">
                      <div className="budget-meter-fill" style={{ width: `${pct}%` }} />
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '8px',
                        fontSize: '13px',
                        color: 'var(--text-muted)'
                      }}
                    >
                      <span>
                        {pct.toFixed(1)}% saved
                        {goal.deadline ? ` • Due ${formatDateDisplay(goal.deadline)}` : ''}
                      </span>

                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn-edit"
                          onClick={() => openTxModal(goal, 'deposit')}
                        >
                          + Deposit
                        </button>
                        <button
                          type="button"
                          className="btn-edit"
                          onClick={() => openTxModal(goal, 'withdraw')}
                        >
                          − Withdraw
                        </button>
                        <button
                          type="button"
                          className="btn-edit"
                          onClick={() => toggleGoalCompleted(goal.id)}
                        >
                          {goal.completed ? 'Reopen' : 'Mark Done'}
                        </button>
                        <button
                          type="button"
                          className="btn-delete"
                          onClick={() => deleteSavingsGoal(goal.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <section className="card" style={{ marginTop: '22px' }}>
        <h2 style={{ marginBottom: '12px' }}>
          Savings Transaction History ({savingsTransactions.length})
        </h2>
        {savingsTransactions.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No savings transactions yet.</p>
        ) : (
          <table className="reports-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Goal</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {savingsTransactions.map((tx) => (
                <tr key={tx.id}>
                  <td>{formatDateDisplay(tx.date)}</td>
                  <td>{tx.goalName}</td>
                  <td>
                    <span
                      style={{
                        fontWeight: 700,
                        color: tx.type === 'deposit' ? 'var(--brand-green)' : 'var(--danger)'
                      }}
                    >
                      {tx.type === 'deposit' ? '▲ Deposit' : '▼ Withdraw'}
                    </span>
                  </td>
                  <td>
                    <strong>{formatINR(tx.amount)}</strong>
                  </td>
                  <td>{tx.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <Modal
        isOpen={txModal.open}
        title={
          txModal.type === 'deposit'
            ? `Deposit to "${txModal.goal?.name || ''}"`
            : `Withdraw from "${txModal.goal?.name || ''}"`
        }
        onClose={() => setTxModal({ open: false, goal: null, type: 'deposit' })}
      >
        <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginBottom: '12px' }}>
          Current Saved Balance: <strong>{formatINR(txModal.goal?.savedAmount || 0)}</strong>
        </p>

        {txError && <div className="error-alert-box">{txError}</div>}

        <form onSubmit={handleTxSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="txAmountInput">Amount (₹) *</label>
            <input
              id="txAmountInput"
              type="number"
              min="1"
              step="1"
              value={txAmount}
              onChange={(e) => setTxAmount(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="txNoteInput">Note (Optional)</label>
            <input
              id="txNoteInput"
              type="text"
              placeholder="e.g., Pocket money saved"
              value={txNote}
              onChange={(e) => setTxNote(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
            <button
              type="submit"
              id="confirmSavingsTxBtn"
              className="primary-button"
              disabled={isTxSubmitting}
            >
              {isTxSubmitting
                ? 'Processing...'
                : txModal.type === 'deposit'
                ? 'Confirm Deposit'
                : 'Confirm Withdrawal'}
            </button>
            <button
              type="button"
              className="secondary-button"
              onClick={() => setTxModal({ open: false, goal: null, type: 'deposit' })}
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
