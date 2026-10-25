import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar.jsx';
import HeroSection from './components/HeroSection.jsx';
import SpendingPreview from './components/SpendingPreview.jsx';
import FeatureHighlights from './components/FeatureHighlights.jsx';

const STORAGE_KEYS = {
  CURRENT_USER: 'set_current_user',
  EXPENSES: 'set_expenses',
  SAVINGS_GOALS: 'set_savings_goals',
  THEME: 'set_theme'
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    return fallback;
  }
}

function formatINR(amount) {
  const num = Number(amount) || 0;
  const hasDecimals = num % 1 !== 0;
  return '₹' + num.toLocaleString('en-IN', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2
  });
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [spendingSummary, setSpendingSummary] = useState({
    total: 3450,
    Food: 500,
    Transport: 300,
    Education: 750,
    Others: 1900
  });
  const [savingsSummary, setSavingsSummary] = useState({
    totalSaved: 25500,
    totalTarget: 64000,
    remaining: 38500,
    progressPercent: 39.8,
    goalCount: 3
  });

  useEffect(() => {
    const savedTheme = readStorage(STORAGE_KEYS.THEME, 'light');
    const dark = savedTheme === 'dark';
    setIsDarkMode(dark);
    document.body.classList.toggle('dark-mode', dark);

    const user = readStorage(STORAGE_KEYS.CURRENT_USER, null);
    setCurrentUser(user);

    const targetEmail = (user && user.email ? user.email : 'student@college.edu').toLowerCase();

    const allExpenses = readStorage(STORAGE_KEYS.EXPENSES, []);
    const userExpenses = allExpenses.filter(
      e => e.userEmail && e.userEmail.toLowerCase() === targetEmail
    );

    if (userExpenses.length > 0) {
      const totals = { total: 0, Food: 0, Transport: 0, Education: 0, Others: 0 };
      userExpenses.forEach(exp => {
        const amt = Number(exp.amount) || 0;
        totals.total += amt;
        const cat = exp.category === 'Travel' ? 'Transport' : exp.category;
        if (cat === 'Food') totals.Food += amt;
        else if (cat === 'Transport') totals.Transport += amt;
        else if (cat === 'Education') totals.Education += amt;
        else totals.Others += amt;
      });
      setSpendingSummary(totals);
    }

    const allGoals = readStorage(STORAGE_KEYS.SAVINGS_GOALS, []);
    const userGoals = allGoals.filter(
      g => g.userEmail && g.userEmail.toLowerCase() === targetEmail
    );

    if (userGoals.length > 0) {
      const totalSaved = userGoals.reduce((sum, g) => sum + (Number(g.savedAmount) || 0), 0);
      const totalTarget = userGoals.reduce((sum, g) => sum + (Number(g.targetAmount) || 0), 0);
      const remaining = Math.max(0, totalTarget - totalSaved);
      const progressPercent = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;
      setSavingsSummary({
        totalSaved,
        totalTarget,
        remaining,
        progressPercent,
        goalCount: userGoals.length
      });
    }
  }, []);

  const handleToggleTheme = () => {
    setIsDarkMode(prev => {
      const next = !prev;
      document.body.classList.toggle('dark-mode', next);
      try {
        localStorage.setItem(STORAGE_KEYS.THEME, JSON.stringify(next ? 'dark' : 'light'));
      } catch (e) {}
      return next;
    });
  };

  const handleSignOut = () => {
    try {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    } catch (e) {}
    setCurrentUser(null);
    window.location.href = 'signin.html';
  };

  return (
    <>
      <Navbar
        currentUser={currentUser}
        isDarkMode={isDarkMode}
        onToggleTheme={handleToggleTheme}
        onSignOut={handleSignOut}
      />

      <main className="hero">
        <HeroSection currentUser={currentUser} />
        <SpendingPreview
          currentUser={currentUser}
          spendingSummary={spendingSummary}
          savingsSummary={savingsSummary}
          formatINR={formatINR}
        />
      </main>

      <FeatureHighlights />

      <footer className="site-footer">
        Student Expense Tracker • React Homepage + Vanilla JS Finance Modules
      </footer>
    </>
  );
}
