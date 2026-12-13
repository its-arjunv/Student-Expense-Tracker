import React, { useEffect, useRef } from 'react';

/**
 * Reusable accessible Modal component.
 * Demonstrates:
 * - useRef (closeBtnRef) to focus the close button when opened.
 * - useEffect to register and clean up an Escape keydown listener.
 */
export default function Modal({ isOpen, title, onClose, children }) {
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    if (closeBtnRef.current) {
      closeBtnRef.current.focus();
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop-react"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modalDialogTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog-react">
        <div className="modal-header-react">
          <h3 id="modalDialogTitle">{title}</h3>
          <button
            ref={closeBtnRef}
            type="button"
            className="modal-close-x"
            onClick={onClose}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
}
