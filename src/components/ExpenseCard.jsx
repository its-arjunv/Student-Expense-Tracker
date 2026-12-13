import React from 'react';
import { formatINR, formatDateDisplay, getCategoryInfo } from '../utils/formatters.js';

export default function ExpenseCard({ expense, onEdit, onDelete }) {
  const meta = getCategoryInfo(expense.category);

  return (
    <div className="expense-item">
      <div className="expense-left">
        <div
          className="expense-icon"
          style={{ background: meta.bg, color: meta.color }}
          aria-hidden="true"
        >
          {meta.icon}
        </div>
        <div className="expense-info">
          <div className="expense-title">{expense.title}</div>
          <div className="expense-meta">
            <span>{expense.category}</span>
            <span>•</span>
            <span>{formatDateDisplay(expense.date)}</span>
            <span>•</span>
            <span>{expense.paymentMethod || 'UPI'}</span>
          </div>
          {expense.notes && <div className="expense-note">{expense.notes}</div>}
        </div>
      </div>

      <div className="expense-right">
        <div className="expense-amount">{formatINR(expense.amount)}</div>
        <div className="expense-actions">
          {onEdit && (
            <button
              type="button"
              className="btn-edit"
              onClick={() => onEdit(expense)}
              aria-label={`Edit ${expense.title}`}
            >
              Edit
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              className="btn-delete"
              onClick={() => onDelete(expense)}
              aria-label={`Delete ${expense.title}`}
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
