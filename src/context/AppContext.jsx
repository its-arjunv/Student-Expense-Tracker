import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { STORAGE_KEYS, readStorageAsync, writeStorageAsync } from '../services/storageService.js';
import {
  ensureDemoAccountAsync,
  getCurrentUserAsync,
  registerUserAsync,
  loginUserAsync,
  loginDemoUserAsync,
  logoutUserAsync,
  updateProfileNameAsync
} from '../services/authService.js';
import {
  fetchExpensesAsync,
  addExpenseAsync,
  updateExpenseAsync,
  deleteExpenseAsync,
  fetchBudgetAsync,
  saveBudgetAsync,
  loadSampleExpensesAsync,
  clearUserExpensesAsync,
  DEFAULT_MONTHLY_BUDGET
} from '../services/expenseService.js';
import {
  fetchSavingsDataAsync,
  createGoalAsync,
  deleteGoalAsync,
  recordSavingsTransactionAsync,
  toggleGoalCompletedAsync,
  loadSampleSavingsAsync,
  clearUserSavingsAsync
} from '../services/savingsService.js';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const [expenses, setExpenses] = useState([]);
  const [monthlyBudget, setMonthlyBudget] = useState(DEFAULT_MONTHLY_BUDGET);
  const [savingsGoals, setSavingsGoals] = useState([]);
  const [savingsTransactions, setSavingsTransactions] = useState([]);

  const [isLoadingData, setIsLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  // Auto-dismiss toast notification with cleanup timer
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Bootstrap theme, demo account, and current session on mount
  useEffect(() => {
    let active = true;
    async function bootstrap() {
      try {
        await ensureDemoAccountAsync();
        const [savedTheme, user] = await Promise.all([
          readStorageAsync(STORAGE_KEYS.THEME, 'light', 10),
          getCurrentUserAsync()
        ]);
        if (!active) return;
        const dark = savedTheme === 'dark';
        setIsDarkMode(dark);
        document.body.classList.toggle('dark-mode', dark);
        setCurrentUser(user);
      } catch (err) {
        if (active) setDataError(err.message || 'Failed to initialize application.');
      } finally {
        if (active) setAuthReady(true);
      }
    }
    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  // Sync dark-mode class on document.body whenever theme state changes
  useEffect(() => {
    document.body.classList.toggle('dark-mode', isDarkMode);
  }, [isDarkMode]);

  // Fetch user's expenses, budget, and savings via Promise services whenever active user changes
  const refreshFinancialData = useCallback(async (emailOverride) => {
    const targetEmail = emailOverride || currentUser?.email || 'student@college.edu';
    setIsLoadingData(true);
    setDataError('');
    try {
      const [expList, budgetVal, savingsData] = await Promise.all([
        fetchExpensesAsync(targetEmail),
        fetchBudgetAsync(targetEmail),
        fetchSavingsDataAsync(targetEmail)
      ]);
      setExpenses(expList);
      setMonthlyBudget(budgetVal);
      setSavingsGoals(savingsData.goals);
      setSavingsTransactions(savingsData.transactions);
    } catch (err) {
      setDataError(err.message || 'Could not load your financial records.');
    } finally {
      setIsLoadingData(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (!authReady) return;
    refreshFinancialData(currentUser?.email || 'student@college.edu');
  }, [authReady, currentUser, refreshFinancialData]);

  // Theme toggle persisted via Promise service
  const toggleTheme = async () => {
    const nextDark = !isDarkMode;
    setIsDarkMode(nextDark);
    try {
      await writeStorageAsync(STORAGE_KEYS.THEME, nextDark ? 'dark' : 'light', 10);
    } catch (err) {
      showToast('Theme updated locally, but could not persist preference.', 'error');
    }
  };

  // Auth actions
  const register = async (payload) => {
    const user = await registerUserAsync(payload);
    setCurrentUser(user);
    showToast(`Welcome to Student Expense Tracker, ${user.name}!`);
    return user;
  };

  const login = async (payload) => {
    const user = await loginUserAsync(payload);
    setCurrentUser(user);
    showToast(`Signed in as ${user.name}.`);
    return user;
  };

  const loginDemo = async () => {
    const user = await loginDemoUserAsync();
    setCurrentUser(user);
    showToast(`Demo account loaded (${user.name}).`);
    return user;
  };

  const logout = async () => {
    await logoutUserAsync();
    setCurrentUser(null);
    showToast('You have been signed out.');
  };

  const updateProfileName = async (newName) => {
    if (!currentUser) return null;
    const updated = await updateProfileNameAsync(currentUser.email, newName);
    setCurrentUser(updated);
    showToast('Profile display name updated.');
    return updated;
  };

  // Expense actions
  const addExpense = async (expenseData) => {
    if (!currentUser) throw new Error('Please sign in first.');
    const created = await addExpenseAsync(currentUser.email, expenseData);
    setExpenses((prev) => [created, ...prev]);
    showToast(`Added "${created.title}" (₹${created.amount}).`);
    return created;
  };

  const updateExpense = async (expenseId, expenseData) => {
    if (!currentUser) throw new Error('Please sign in first.');
    const updated = await updateExpenseAsync(currentUser.email, expenseId, expenseData);
    setExpenses((prev) => prev.map((e) => (e.id === expenseId ? updated : e)));
    showToast(`Updated "${updated.title}".`);
    return updated;
  };

  const deleteExpense = async (expenseId) => {
    if (!currentUser) throw new Error('Please sign in first.');
    await deleteExpenseAsync(currentUser.email, expenseId);
    setExpenses((prev) => prev.filter((e) => e.id !== expenseId));
    showToast('Expense deleted.');
  };

  const updateBudget = async (amount) => {
    if (!currentUser) throw new Error('Please sign in first.');
    const saved = await saveBudgetAsync(currentUser.email, amount);
    setMonthlyBudget(saved);
    showToast(`Monthly budget saved: ₹${saved.toLocaleString('en-IN')}.`);
    return saved;
  };

  // Savings actions
  const createSavingsGoal = async (goalData) => {
    if (!currentUser) throw new Error('Please sign in first.');
    const created = await createGoalAsync(currentUser.email, goalData);
    await refreshFinancialData(currentUser.email);
    showToast(`Created savings goal "${created.name}".`);
    return created;
  };

  const deleteSavingsGoal = async (goalId) => {
    if (!currentUser) throw new Error('Please sign in first.');
    await deleteGoalAsync(currentUser.email, goalId);
    setSavingsGoals((prev) => prev.filter((g) => g.id !== goalId));
    showToast('Savings goal deleted.');
  };

  const transactSavingsGoal = async (goalId, type, amount, note) => {
    if (!currentUser) throw new Error('Please sign in first.');
    const result = await recordSavingsTransactionAsync(
      currentUser.email,
      goalId,
      type,
      amount,
      note
    );
    setSavingsGoals((prev) =>
      prev.map((g) => (g.id === goalId ? result.goal : g))
    );
    setSavingsTransactions((prev) => [result.transaction, ...prev]);
    showToast(
      type === 'deposit'
        ? `Deposited ₹${amount} into "${result.goal.name}".`
        : `Withdrew ₹${amount} from "${result.goal.name}".`
    );
    return result;
  };

  const toggleGoalCompleted = async (goalId) => {
    if (!currentUser) throw new Error('Please sign in first.');
    const updated = await toggleGoalCompletedAsync(currentUser.email, goalId);
    setSavingsGoals((prev) => prev.map((g) => (g.id === goalId ? updated : g)));
    showToast(
      updated.completed
        ? `Marked "${updated.name}" as completed!`
        : `Reopened "${updated.name}".`
    );
    return updated;
  };

  // Sample & Clear helpers
  const loadSampleData = async () => {
    if (!currentUser) throw new Error('Please sign in first.');
    await Promise.all([
      loadSampleExpensesAsync(currentUser.email),
      loadSampleSavingsAsync(currentUser.email)
    ]);
    await refreshFinancialData(currentUser.email);
    showToast('Sample student expenses and savings goals loaded.');
  };

  const clearExpenses = async () => {
    if (!currentUser) throw new Error('Please sign in first.');
    await clearUserExpensesAsync(currentUser.email);
    setExpenses([]);
    showToast('All expenses cleared for this account.');
  };

  const clearSavings = async () => {
    if (!currentUser) throw new Error('Please sign in first.');
    await clearUserSavingsAsync(currentUser.email);
    setSavingsGoals([]);
    setSavingsTransactions([]);
    showToast('All savings goals and transactions cleared.');
  };

  const value = {
    currentUser,
    authReady,
    isDarkMode,
    expenses,
    monthlyBudget,
    savingsGoals,
    savingsTransactions,
    isLoadingData,
    dataError,
    toast,
    showToast,
    toggleTheme,
    register,
    login,
    loginDemo,
    logout,
    updateProfileName,
    addExpense,
    updateExpense,
    deleteExpense,
    updateBudget,
    createSavingsGoal,
    deleteSavingsGoal,
    transactSavingsGoal,
    toggleGoalCompleted,
    loadSampleData,
    clearExpenses,
    clearSavings,
    refreshFinancialData
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside an AppProvider');
  }
  return ctx;
}
