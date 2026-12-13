import React, { useState, useEffect, useRef } from 'react';
import { CATEGORIES, PAYMENT_METHODS, getTodayISO } from '../utils/formatters.js';

/**
 * Controlled ExpenseForm component for Add and Edit operations.
 * Demonstrates:
 * - useState for form inputs, validation error, and async submitting flag.
 * - useRef (titleInputRef) + useEffect to auto-focus the expense title input
 *   whenever the form opens or switches into Edit mode.
 */
export default function ExpenseForm({
  initialData = null,
  lockedDate = '',
  onSubmit,
  onCancel,
  autoFocusTrigger = 0
}) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [amount, setAmount] = useState(initialData?.amount ? String(initialData.amount) : '');
  const [category, setCategory] = useState(initialData?.category || 'Food');
  const [date, setDate] = useState(lockedDate || initialData?.date || getTodayISO());
  const [paymentMethod, setPaymentMethod] = useState(initialData?.paymentMethod || 'UPI');
  const [notes, setNotes] = useState(initialData?.notes || '');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const titleInputRef = useRef(null);

  useEffect(() => {
    setTitle(initialData?.title || '');
    setAmount(initialData?.amount ? String(initialData.amount) : '');
    setCategory(initialData?.category || 'Food');
    setDate(lockedDate || initialData?.date || getTodayISO());
    setPaymentMethod(initialData?.paymentMethod || 'UPI');
    setNotes(initialData?.notes || '');
    setFormError('');
  }, [initialData, lockedDate]);

  useEffect(() => {
    if (titleInputRef.current) {
      titleInputRef.current.focus();
    }
  }, [initialData, autoFocusTrigger]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!title.trim()) {
      setFormError('Please enter an expense title.');
      titleInputRef.current?.focus();
      return;
    }

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setFormError('Please enter a valid positive amount in ₹.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        amount: numericAmount,
        category,
        date: lockedDate || date,
        paymentMethod,
        notes: notes.trim()
      });

      if (!initialData) {
        setTitle('');
        setAmount('');
        setNotes('');
        titleInputRef.current?.focus();
      }
    } catch (err) {
      setFormError(err.message || 'Could not save expense.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {formError && <div className="error-alert-box">{formError}</div>}

      <div className="form-group">
        <label htmlFor="expTitleInput">Expense Title *</label>
        <input
          ref={titleInputRef}
          id="expTitleInput"
          type="text"
          placeholder="e.g., Canteen Lunch, Bus Pass, DSA Book"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="expAmountInput">Amount (₹) *</label>
          <input
            id="expAmountInput"
            type="number"
            min="1"
            step="0.01"
            placeholder="e.g., 250"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="expCategoryInput">Category</label>
          <select
            id="expCategoryInput"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="expDateInput">
            Date {lockedDate ? '(Locked to Selected Day)' : '*'}
          </label>
          <input
            id="expDateInput"
            type="date"
            value={lockedDate || date}
            disabled={Boolean(lockedDate)}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="expPaymentInput">Payment Method</label>
          <select
            id="expPaymentInput"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
          >
            {PAYMENT_METHODS.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="expNotesInput">Notes (Optional)</label>
        <input
          id="expNotesInput"
          type="text"
          placeholder="Optional remark or receipt detail"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '12px' }}>
        <button type="submit" className="primary-button" disabled={isSubmitting}>
          {isSubmitting
            ? 'Saving...'
            : initialData
            ? 'Update Expense'
            : '+ Add Expense'}
        </button>

        {onCancel && (
          <button type="button" className="secondary-button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
