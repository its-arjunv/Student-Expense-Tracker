import React, { useState } from 'react';

export default function Navbar({ currentUser, isDarkMode, onToggleTheme, onSignOut }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="navbar">
      <a href="home.html" className="brand">
        <span className="brand-mark">₹</span>
        Student Expense Tracker
      </a>

      <button
        type="button"
        className="mobile-menu-btn"
        id="mobileMenuBtn"
        aria-label="Toggle navigation"
        aria-expanded={mobileMenuOpen}
        onClick={() => setMobileMenuOpen(prev => !prev)}
      >
        {mobileMenuOpen ? '✕' : '☰'}
      </button>

      <div className={`nav-controls ${mobileMenuOpen ? 'open' : ''}`} id="navControls">
        <nav className="nav-links" aria-label="Main Navigation">
          <a href="home.html" className="active">Home</a>
          <a href="tracker.html">Dashboard</a>
          <a href="tracker.html#expensesSection">Expenses</a>
          <a href="calendar.html">Calendar</a>
          <a href="savings.html">Savings</a>
          <a href="tracker.html#reportsSection">Reports</a>

          {!currentUser ? (
            <>
              <a href="signup.html" id="navSignUp">Sign Up</a>
              <a href="signin.html" id="navSignIn">Sign In</a>
            </>
          ) : (
            <button
              type="button"
              className="nav-link-btn js-signout-btn"
              id="navSignOut"
              onClick={onSignOut}
            >
              Logout ({currentUser.name.split(' ')[0]})
            </button>
          )}
        </nav>

        <button
          type="button"
          className="theme-toggle-btn"
          onClick={onToggleTheme}
          aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDarkMode ? '☀️ Light' : '🌙 Dark'}
        </button>
      </div>
    </header>
  );
}
