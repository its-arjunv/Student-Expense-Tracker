import { STORAGE_KEYS, readStorageAsync, writeStorageAsync } from './storageService.js';
import { daysAgoISO, generateId } from '../utils/formatters.js';

export const DEFAULT_MONTHLY_BUDGET = 10000;

export function buildSampleExpenses(userEmail) {
  const email = userEmail.toLowerCase();
  return [
    {
      id: generateId('exp'),
      userEmail: email,
      title: 'College Canteen Lunch & Tea',
      category: 'Food',
      amount: 500,
      date: daysAgoISO(0),
      paymentMethod: 'UPI',
      notes: 'Weekly campus canteen meals'
    },
    {
      id: generateId('exp'),
      userEmail: email,
      title: 'Campus Bus Pass Recharge',
      category: 'Transport',
      amount: 300,
      date: daysAgoISO(1),
      paymentMethod: 'UPI',
      notes: 'Monthly local shuttle pass'
    },
    {
      id: generateId('exp'),
      userEmail: email,
      title: 'DSA Reference Book & Lab Manual',
      category: 'Education',
      amount: 750,
      date: daysAgoISO(2),
      paymentMethod: 'Debit Card',
      notes: 'Semester CSE coursework materials'
    },
    {
      id: generateId('exp'),
      userEmail: email,
      title: 'Backpack & Notebook Bundle',
      category: 'Shopping',
      amount: 900,
      date: daysAgoISO(4),
      paymentMethod: 'UPI',
      notes: 'Stationery and study supplies'
    },
    {
      id: generateId('exp'),
      userEmail: email,
      title: 'Hostel Wi-Fi & Laundry',
      category: 'Other',
      amount: 1000,
      date: daysAgoISO(5),
      paymentMethod: 'Cash',
      notes: 'Monthly hostel utility share'
    }
  ];
}

export function ensureDemoExpensesSeededAsync() {
  return new Promise(async (resolve, reject) => {
    try {
      const initialized = await readStorageAsync(STORAGE_KEYS.DEMO_INIT, false, 10);
      const allExpenses = await readStorageAsync(STORAGE_KEYS.EXPENSES, [], 10);
      if (!initialized && allExpenses.length === 0) {
        const seeded = buildSampleExpenses('student@college.edu');
        await writeStorageAsync(STORAGE_KEYS.EXPENSES, seeded, 10);
        await writeStorageAsync(STORAGE_KEYS.DEMO_INIT, true, 10);
      }
      resolve(true);
    } catch (err) {
      reject(err);
    }
  });
}

export function fetchExpensesAsync(userEmail) {
  return new Promise(async (resolve, reject) => {
    try {
      await ensureDemoExpensesSeededAsync();
      const target = String(userEmail || 'student@college.edu').toLowerCase();
      const all = await readStorageAsync(STORAGE_KEYS.EXPENSES, [], 20);
      const filtered = all.filter(
        (e) => e.userEmail && e.userEmail.toLowerCase() === target
      );
      resolve(filtered);
    } catch (err) {
      reject(err);
    }
  });
}

export function addExpenseAsync(userEmail, expenseData) {
  return new Promise(async (resolve, reject) => {
    try {
      const title = String(expenseData.title || '').trim();
      const amount = Number(expenseData.amount);
      if (!title) {
        reject(new Error('Expense title is required.'));
        return;
      }
      if (!Number.isFinite(amount) || amount <= 0) {
        reject(new Error('Amount must be a positive number greater than ₹0.'));
        return;
      }
      if (!expenseData.date) {
        reject(new Error('Please select a valid date.'));
        return;
      }

      const all = await readStorageAsync(STORAGE_KEYS.EXPENSES, [], 15);
      const newExpense = {
        id: generateId('exp'),
        userEmail: userEmail.toLowerCase(),
        title,
        category: expenseData.category || 'Food',
        amount,
        date: expenseData.date,
        paymentMethod: expenseData.paymentMethod || 'UPI',
        notes: String(expenseData.notes || '').trim()
      };

      const updated = [newExpense, ...all];
      await writeStorageAsync(STORAGE_KEYS.EXPENSES, updated, 20);
      resolve(newExpense);
    } catch (err) {
      reject(err);
    }
  });
}

export function updateExpenseAsync(userEmail, expenseId, expenseData) {
  return new Promise(async (resolve, reject) => {
    try {
      const title = String(expenseData.title || '').trim();
      const amount = Number(expenseData.amount);
      if (!title) {
        reject(new Error('Expense title is required.'));
        return;
      }
      if (!Number.isFinite(amount) || amount <= 0) {
        reject(new Error('Amount must be greater than ₹0.'));
        return;
      }

      const all = await readStorageAsync(STORAGE_KEYS.EXPENSES, [], 15);
      let updatedItem = null;
      const next = all.map((item) => {
        if (
          item.id === expenseId &&
          item.userEmail.toLowerCase() === userEmail.toLowerCase()
        ) {
          updatedItem = {
            ...item,
            title,
            category: expenseData.category || item.category,
            amount,
            date: expenseData.date || item.date,
            paymentMethod: expenseData.paymentMethod || item.paymentMethod,
            notes: String(expenseData.notes || '').trim()
          };
          return updatedItem;
        }
        return item;
      });

      if (!updatedItem) {
        reject(new Error('Expense record not found.'));
        return;
      }

      await writeStorageAsync(STORAGE_KEYS.EXPENSES, next, 20);
      resolve(updatedItem);
    } catch (err) {
      reject(err);
    }
  });
}

export function deleteExpenseAsync(userEmail, expenseId) {
  return new Promise(async (resolve, reject) => {
    try {
      const all = await readStorageAsync(STORAGE_KEYS.EXPENSES, [], 15);
      const next = all.filter(
        (item) =>
          !(
            item.id === expenseId &&
            item.userEmail.toLowerCase() === userEmail.toLowerCase()
          )
      );
      await writeStorageAsync(STORAGE_KEYS.EXPENSES, next, 20);
      resolve(expenseId);
    } catch (err) {
      reject(err);
    }
  });
}

export function fetchBudgetAsync(userEmail) {
  return new Promise(async (resolve, reject) => {
    try {
      const budgets = await readStorageAsync(STORAGE_KEYS.BUDGETS, {}, 15);
      const key = String(userEmail || 'student@college.edu').toLowerCase();
      const val = budgets[key];
      resolve(val !== undefined && val !== null ? Number(val) : DEFAULT_MONTHLY_BUDGET);
    } catch (err) {
      reject(err);
    }
  });
}

export function saveBudgetAsync(userEmail, amount) {
  return new Promise(async (resolve, reject) => {
    try {
      const numeric = Number(amount);
      if (!Number.isFinite(numeric) || numeric < 0) {
        reject(new Error('Monthly budget must be ₹0 or a positive number.'));
        return;
      }
      const budgets = await readStorageAsync(STORAGE_KEYS.BUDGETS, {}, 15);
      const key = userEmail.toLowerCase();
      budgets[key] = numeric;
      await writeStorageAsync(STORAGE_KEYS.BUDGETS, budgets, 20);
      resolve(numeric);
    } catch (err) {
      reject(err);
    }
  });
}

export function loadSampleExpensesAsync(userEmail) {
  return new Promise(async (resolve, reject) => {
    try {
      const all = await readStorageAsync(STORAGE_KEYS.EXPENSES, [], 15);
      const others = all.filter(
        (e) => e.userEmail.toLowerCase() !== userEmail.toLowerCase()
      );
      const samples = buildSampleExpenses(userEmail);
      await writeStorageAsync(STORAGE_KEYS.EXPENSES, [...samples, ...others], 20);
      resolve(samples);
    } catch (err) {
      reject(err);
    }
  });
}

export function clearUserExpensesAsync(userEmail) {
  return new Promise(async (resolve, reject) => {
    try {
      const all = await readStorageAsync(STORAGE_KEYS.EXPENSES, [], 15);
      const remaining = all.filter(
        (e) => e.userEmail.toLowerCase() !== userEmail.toLowerCase()
      );
      await writeStorageAsync(STORAGE_KEYS.EXPENSES, remaining, 20);
      resolve([]);
    } catch (err) {
      reject(err);
    }
  });
}
