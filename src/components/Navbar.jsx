import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

export default function Navbar() {
  const { currentUser, isDarkMode, toggleTheme, logout } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const closeMenu = () => setMobileMenuOpen(false);

  const handleLogout = async () => {
    closeMenu();
    await logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand" onClick={closeMenu}>
        <span className="brand-mark">₹</span>
        Student Expense Tracker
      </Link>

      <button
        type="button"
        className="mobile-menu-btn"
        id="mobileMenuBtn"
        aria-label="Toggle navigation"
        aria-expanded={mobileMenuOpen}
        onClick={() => setMobileMenuOpen((prev) => !prev)}
      >
        {mobileMenuOpen ? '✕' : '☰'}
      </button>

      <div className={`nav-controls ${mobileMenuOpen ? 'open' : ''}`} id="navControls">
        <nav className="nav-links" aria-label="Main Navigation">
          <NavLink to="/" end onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/dashboard" onClick={closeMenu}>
            Dashboard
          </NavLink>
          <NavLink to="/expenses" onClick={closeMenu}>
            Expenses
          </NavLink>
          <NavLink to="/budget" onClick={closeMenu}>
            Budget
          </NavLink>
          <NavLink to="/savings" onClick={closeMenu}>
            Savings
          </NavLink>
          <NavLink to="/calendar" onClick={closeMenu}>
            Calendar
          </NavLink>
          <NavLink to="/reports" onClick={closeMenu}>
            Reports
          </NavLink>
          <NavLink to="/settings" onClick={closeMenu}>
            Settings
          </NavLink>

          {!currentUser ? (
            <>
              <NavLink to="/signup" id="navSignUp" onClick={closeMenu}>
                Sign Up
              </NavLink>
              <NavLink to="/login" id="navSignIn" onClick={closeMenu}>
                Sign In
              </NavLink>
            </>
          ) : (
            <button
              type="button"
              className="nav-link-btn js-signout-btn"
              id="navSignOut"
              onClick={handleLogout}
            >
              Logout ({currentUser.name.split(' ')[0]})
            </button>
          )}
        </nav>

        <button
          type="button"
          className="theme-toggle-btn"
          id="themeToggleBtn"
          onClick={toggleTheme}
          aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDarkMode ? '☀️ Light' : '🌙 Dark'}
        </button>
      </div>
    </header>
  );
}
