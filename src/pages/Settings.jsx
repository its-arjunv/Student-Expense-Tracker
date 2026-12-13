import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { settingsImages } from '../data/images.js';
import Modal from '../components/Modal.jsx';

export default function Settings() {
  const {
    currentUser,
    isDarkMode,
    toggleTheme,
    updateProfileName,
    loadSampleData,
    clearExpenses,
    clearSavings,
    expenses,
    monthlyBudget,
    savingsGoals,
    savingsTransactions,
    showToast
  } = useApp();

  const [displayName, setDisplayName] = useState(currentUser?.name || '');
  const [nameError, setNameError] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);

  const handleUpdateName = async (e) => {
    e.preventDefault();
    setNameError('');
    setSavingName(true);
    try {
      await updateProfileName(displayName);
    } catch (err) {
      setNameError(err.message || 'Could not update name.');
    } finally {
      setSavingName(false);
    }
  };

  const handleExportJSON = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      user: currentUser,
      monthlyBudget,
      expenses,
      savingsGoals,
      savingsTransactions
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `student-expense-tracker-backup.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported JSON backup file.');
  };

  const handleConfirmModalAction = async () => {
    if (confirmAction === 'clear-expenses') {
      await clearExpenses();
    } else if (confirmAction === 'clear-savings') {
      await clearSavings();
    }
    setConfirmAction(null);
  };

  return (
    <main className="tracker-container">
      <div className="page-banner-card">
        <div className="page-banner-copy">
          <h1>Settings & Preferences ⚙️</h1>
          <p>
            Manage your student profile, switch between light and dark themes, load sample
            demonstration data, or export a local JSON backup.
          </p>
        </div>
        <div className="page-banner-media">
          {settingsImages.map((img) => (
            <img key={img.id} src={img.src} alt={img.alt} />
          ))}
        </div>
      </div>

      <div className="settings-grid">
        <section className="settings-card">
          <h2>Student Profile</h2>
          <p>Signed in as <strong>{currentUser?.email}</strong></p>

          {nameError && <div className="error-alert-box">{nameError}</div>}

          <form onSubmit={handleUpdateName} noValidate>
            <div className="form-group">
              <label htmlFor="profileNameInput">Display Name</label>
              <input
                id="profileNameInput"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              className="primary-button"
              style={{ marginTop: '10px' }}
              disabled={savingName}
            >
              {savingName ? 'Saving...' : 'Update Display Name'}
            </button>
          </form>
        </section>

        <section className="settings-card">
          <h2>Appearance & Theme</h2>
          <p>
            Current theme: <strong>{isDarkMode ? 'Dark Mode 🌙' : 'Light Mode ☀️'}</strong>.
            Your preference is saved automatically in <code>localStorage</code>.
          </p>
          <button type="button" className="primary-button" onClick={toggleTheme}>
            {isDarkMode ? 'Switch to Light Mode ☀️' : 'Switch to Dark Mode 🌙'}
          </button>
        </section>

        <section className="settings-card">
          <h2>Data Management</h2>
          <p>
            Restore demo data for viva presentations, download a JSON backup, or clear records
            for your current account.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button type="button" className="secondary-button" onClick={loadSampleData}>
              📥 Load Sample Student Data
            </button>
            <button type="button" className="secondary-button" onClick={handleExportJSON}>
              💾 Export JSON Backup
            </button>
            <button
              type="button"
              className="btn-delete"
              style={{ padding: '10px 14px', borderRadius: '10px' }}
              onClick={() => setConfirmAction('clear-expenses')}
            >
              🗑️ Clear All Expenses
            </button>
            <button
              type="button"
              className="btn-delete"
              style={{ padding: '10px 14px', borderRadius: '10px' }}
              onClick={() => setConfirmAction('clear-savings')}
            >
              🗑️ Clear All Savings Goals
            </button>
          </div>
        </section>

        <section className="settings-card">
          <h2>CE3 Project Info</h2>
          <p>
            <strong>Project:</strong> Student Expense Tracker (React 18 SPA)<br />
            <strong>Team:</strong> CODE NOVA (G13-PID-04)<br />
            <strong>Course:</strong> B.E. CSE (25CSE0203) — Chitkara University
          </p>
          <p style={{ fontSize: '13px' }}>
            Implements React <code>useState</code>, <code>useRef</code>, <code>useEffect</code>,
            JavaScript image arrays rendered via <code>.map()</code>, and Promise-based{' '}
            <code>async/await</code> data services.
          </p>
        </section>
      </div>

      <Modal
        isOpen={Boolean(confirmAction)}
        title="Confirm Data Reset"
        onClose={() => setConfirmAction(null)}
      >
        <p style={{ marginBottom: '18px', color: 'var(--text-muted)' }}>
          {confirmAction === 'clear-expenses'
            ? 'This will remove all expense records for your current account. Continue?'
            : 'This will remove all savings goals and savings transactions for your current account. Continue?'}
        </p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="secondary-button"
            onClick={() => setConfirmAction(null)}
          >
            Cancel
          </button>
          <button
            type="button"
            className="primary-button"
            style={{ background: 'var(--danger)' }}
            onClick={handleConfirmModalAction}
          >
            Confirm Clear
          </button>
        </div>
      </Modal>
    </main>
  );
}
