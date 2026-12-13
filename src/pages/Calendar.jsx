import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { calendarImages } from '../data/images.js';
import {
  formatINR,
  formatDateDisplay,
  getTodayISO,
  toLocalISODate
} from '../utils/formatters.js';
import ExpenseForm from '../components/ExpenseForm.jsx';
import ExpenseCard from '../components/ExpenseCard.jsx';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function Calendar() {
  const { expenses, addExpense, updateExpense, deleteExpense } = useApp();

  const todayISO = getTodayISO();
  const [selectedDate, setSelectedDate] = useState(todayISO);
  const [viewYear, setViewYear] = useState(() => new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(() => new Date().getMonth());
  const [editingExpense, setEditingExpense] = useState(null);

  // Map YYYY-MM-DD -> { total, count }
  const dailyMap = useMemo(() => {
    const map = {};
    expenses.forEach((exp) => {
      if (!exp.date) return;
      if (!map[exp.date]) map[exp.date] = { total: 0, count: 0 };
      map[exp.date].total += Number(exp.amount) || 0;
      map[exp.date].count += 1;
    });
    return map;
  }, [expenses]);

  // Build Mon-Sun calendar cells
  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    // Convert JS Sunday=0..Saturday=6 to Monday=0..Sunday=6
    const startOffset = (firstDay.getDay() + 6) % 7;

    const cells = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push({ empty: true, key: `empty-${i}` });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = toLocalISODate(new Date(viewYear, viewMonth, day));
      cells.push({
        empty: false,
        key: iso,
        day,
        iso,
        summary: dailyMap[iso] || null
      });
    }
    return cells;
  }, [viewYear, viewMonth, dailyMap]);

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric'
  });

  const selectedDayExpenses = useMemo(
    () => expenses.filter((e) => e.date === selectedDate),
    [expenses, selectedDate]
  );

  const selectedDayTotal = useMemo(
    () => selectedDayExpenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0),
    [selectedDayExpenses]
  );

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleJumpToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDate(todayISO);
    setEditingExpense(null);
  };

  const handleMonthPickerChange = (e) => {
    const val = e.target.value; // YYYY-MM
    if (!val) return;
    const [y, m] = val.split('-').map(Number);
    setViewYear(y);
    setViewMonth(m - 1);
  };

  return (
    <main className="tracker-container">
      <div className="page-banner-card">
        <div className="page-banner-copy">
          <h1>Day-Wise Expense Calendar 📅</h1>
          <p>
            Click any date in the Monday–Sunday calendar grid to inspect daily spending
            totals and log date-locked expenses directly for that day.
          </p>
        </div>
        <div className="page-banner-media">
          {calendarImages.map((img) => (
            <img key={img.id} src={img.src} alt={img.alt} />
          ))}
        </div>
      </div>

      <div className="tracker-grid">
        <section className="card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '10px',
              marginBottom: '16px'
            }}
          >
            <h2>{monthLabel}</h2>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <button type="button" className="secondary-button" onClick={handlePrevMonth}>
                ← Prev
              </button>
              <button type="button" className="secondary-button" onClick={handleJumpToday}>
                Today
              </button>
              <button type="button" className="secondary-button" onClick={handleNextMonth}>
                Next →
              </button>
              <input
                type="month"
                aria-label="Jump to month"
                value={`${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`}
                onChange={handleMonthPickerChange}
                style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid var(--border)' }}
              />
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              gap: '6px',
              marginBottom: '8px',
              textAlign: 'center',
              fontSize: '12.5px',
              fontWeight: 700,
              color: 'var(--text-muted)'
            }}
          >
            {WEEKDAYS.map((day) => (
              <div key={day}>{day}</div>
            ))}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              gap: '6px'
            }}
          >
            {calendarCells.map((cell) => {
              if (cell.empty) {
                return <div key={cell.key} style={{ minHeight: '68px' }} />;
              }
              const isSelected = cell.iso === selectedDate;
              const isToday = cell.iso === todayISO;
              const hasSpend = Boolean(cell.summary);

              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => {
                    setSelectedDate(cell.iso);
                    setEditingExpense(null);
                  }}
                  style={{
                    minHeight: '68px',
                    padding: '6px',
                    borderRadius: '10px',
                    border: isSelected
                      ? '2px solid var(--brand-green)'
                      : isToday
                      ? '1.5px dashed var(--brand-green)'
                      : '1px solid var(--border)',
                    background: isSelected
                      ? 'var(--brand-green-soft)'
                      : hasSpend
                      ? 'var(--bg-subtle)'
                      : 'var(--bg-card)',
                    color: 'var(--text-main)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    textAlign: 'left'
                  }}
                >
                  <span style={{ fontWeight: 700, fontSize: '13px' }}>{cell.day}</span>
                  {hasSpend && (
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        color: 'var(--brand-green)',
                        wordBreak: 'break-word'
                      }}
                    >
                      {formatINR(cell.summary.total)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <section className="card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '8px',
              marginBottom: '14px'
            }}
          >
            <div>
              <h2>{formatDateDisplay(selectedDate)}</h2>
              <small style={{ color: 'var(--text-muted)' }}>
                {selectedDayExpenses.length} expense(s) recorded
              </small>
            </div>
            <span className="preview-status-badge">
              Daily Total: {formatINR(selectedDayTotal)}
            </span>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ fontSize: '15px', marginBottom: '10px' }}>
              {editingExpense
                ? `Edit Expense on ${formatDateDisplay(selectedDate)}`
                : `Add Expense for ${formatDateDisplay(selectedDate)}`}
            </h3>
            <ExpenseForm
              initialData={editingExpense}
              lockedDate={selectedDate}
              onSubmit={async (payload) => {
                if (editingExpense) {
                  await updateExpense(editingExpense.id, payload);
                  setEditingExpense(null);
                } else {
                  await addExpense(payload);
                }
              }}
              onCancel={editingExpense ? () => setEditingExpense(null) : null}
            />
          </div>

          <h3 style={{ fontSize: '15px', marginBottom: '10px' }}>
            Expenses on {formatDateDisplay(selectedDate)}
          </h3>
          {selectedDayExpenses.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
              No expenses logged on this date. Use the form above to add one.
            </p>
          ) : (
            <div className="expense-list">
              {selectedDayExpenses.map((exp) => (
                <ExpenseCard
                  key={exp.id}
                  expense={exp}
                  onEdit={(item) => setEditingExpense(item)}
                  onDelete={(item) => deleteExpense(item.id)}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
