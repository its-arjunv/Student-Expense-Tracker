import { STORAGE_KEYS, readStorageAsync, writeStorageAsync } from './storageService.js';
import { daysAgoISO, generateId, getTodayISO } from '../utils/formatters.js';

export function buildSampleSavings(userEmail) {
  const email = userEmail.toLowerCase();
  const g1 = generateId('goal');
  const g2 = generateId('goal');
  const g3 = generateId('goal');

  const goals = [
    {
      id: g1,
      userEmail: email,
      name: 'Buy a Laptop',
      targetAmount: 50000,
      savedAmount: 15000,
      deadline: '2026-12-31',
      description: 'Development laptop for B.E. CSE projects',
      completed: false,
      createdAt: new Date().toISOString()
    },
    {
      id: g2,
      userEmail: email,
      name: 'Emergency Fund',
      targetAmount: 10000,
      savedAmount: 6500,
      deadline: '2026-11-30',
      description: 'Hostel medical and urgent travel buffer',
      completed: false,
      createdAt: new Date().toISOString()
    },
    {
      id: g3,
      userEmail: email,
      name: 'Semester Certification Fee',
      targetAmount: 4000,
      savedAmount: 4000,
      deadline: '2026-10-31',
      description: 'Cloud & React certification exam voucher',
      completed: true,
      createdAt: new Date().toISOString()
    }
  ];

  const transactions = [
    {
      id: generateId('stx'),
      userEmail: email,
      goalId: g1,
      goalName: 'Buy a Laptop',
      type: 'deposit',
      amount: 15000,
      date: daysAgoISO(10),
      note: 'Internship stipend transfer'
    },
    {
      id: generateId('stx'),
      userEmail: email,
      goalId: g2,
      goalName: 'Emergency Fund',
      type: 'deposit',
      amount: 6500,
      date: daysAgoISO(6),
      note: 'Monthly pocket-money surplus'
    },
    {
      id: generateId('stx'),
      userEmail: email,
      goalId: g3,
      goalName: 'Semester Certification Fee',
      type: 'deposit',
      amount: 4000,
      date: daysAgoISO(3),
      note: 'Completed exam fee savings'
    }
  ];

  return { goals, transactions };
}

export function ensureDemoSavingsSeededAsync() {
  return new Promise(async (resolve, reject) => {
    try {
      const initialized = await readStorageAsync(STORAGE_KEYS.SAVINGS_INIT, false, 10);
      const allGoals = await readStorageAsync(STORAGE_KEYS.SAVINGS_GOALS, [], 10);
      if (!initialized && allGoals.length === 0) {
        const { goals, transactions } = buildSampleSavings('student@college.edu');
        await writeStorageAsync(STORAGE_KEYS.SAVINGS_GOALS, goals, 10);
        await writeStorageAsync(STORAGE_KEYS.SAVINGS_TX, transactions, 10);
        await writeStorageAsync(STORAGE_KEYS.SAVINGS_INIT, true, 10);
      }
      resolve(true);
    } catch (err) {
      reject(err);
    }
  });
}

export function fetchSavingsDataAsync(userEmail) {
  return new Promise(async (resolve, reject) => {
    try {
      await ensureDemoSavingsSeededAsync();
      const target = String(userEmail || 'student@college.edu').toLowerCase();
      const [allGoals, allTx] = await Promise.all([
        readStorageAsync(STORAGE_KEYS.SAVINGS_GOALS, [], 20),
        readStorageAsync(STORAGE_KEYS.SAVINGS_TX, [], 20)
      ]);
      resolve({
        goals: allGoals.filter((g) => g.userEmail?.toLowerCase() === target),
        transactions: allTx.filter((t) => t.userEmail?.toLowerCase() === target)
      });
    } catch (err) {
      reject(err);
    }
  });
}

export function createGoalAsync(userEmail, goalData) {
  return new Promise(async (resolve, reject) => {
    try {
      const name = String(goalData.name || '').trim();
      const targetAmount = Number(goalData.targetAmount);
      const initialSaved = Number(goalData.savedAmount || 0);

      if (!name) {
        reject(new Error('Savings goal name is required.'));
        return;
      }
      if (!Number.isFinite(targetAmount) || targetAmount <= 0) {
        reject(new Error('Target amount must be greater than ₹0.'));
        return;
      }
      if (!Number.isFinite(initialSaved) || initialSaved < 0) {
        reject(new Error('Initial saved amount cannot be negative.'));
        return;
      }

      const [allGoals, allTx] = await Promise.all([
        readStorageAsync(STORAGE_KEYS.SAVINGS_GOALS, [], 15),
        readStorageAsync(STORAGE_KEYS.SAVINGS_TX, [], 15)
      ]);

      const newGoal = {
        id: generateId('goal'),
        userEmail: userEmail.toLowerCase(),
        name,
        targetAmount,
        savedAmount: initialSaved,
        deadline: goalData.deadline || '',
        description: String(goalData.description || '').trim(),
        completed: initialSaved >= targetAmount,
        createdAt: new Date().toISOString()
      };

      const nextGoals = [newGoal, ...allGoals];
      let nextTx = allTx;
      if (initialSaved > 0) {
        nextTx = [
          {
            id: generateId('stx'),
            userEmail: userEmail.toLowerCase(),
            goalId: newGoal.id,
            goalName: newGoal.name,
            type: 'deposit',
            amount: initialSaved,
            date: getTodayISO(),
            note: 'Initial goal deposit'
          },
          ...allTx
        ];
      }

      await Promise.all([
        writeStorageAsync(STORAGE_KEYS.SAVINGS_GOALS, nextGoals, 20),
        writeStorageAsync(STORAGE_KEYS.SAVINGS_TX, nextTx, 20)
      ]);
      resolve(newGoal);
    } catch (err) {
      reject(err);
    }
  });
}

export function deleteGoalAsync(userEmail, goalId) {
  return new Promise(async (resolve, reject) => {
    try {
      const allGoals = await readStorageAsync(STORAGE_KEYS.SAVINGS_GOALS, [], 15);
      const nextGoals = allGoals.filter(
        (g) =>
          !(g.id === goalId && g.userEmail.toLowerCase() === userEmail.toLowerCase())
      );
      await writeStorageAsync(STORAGE_KEYS.SAVINGS_GOALS, nextGoals, 20);
      resolve(goalId);
    } catch (err) {
      reject(err);
    }
  });
}

export function recordSavingsTransactionAsync(userEmail, goalId, type, amount, note = '') {
  return new Promise(async (resolve, reject) => {
    try {
      const numeric = Number(amount);
      if (!Number.isFinite(numeric) || numeric <= 0) {
        reject(new Error('Transaction amount must be greater than ₹0.'));
        return;
      }

      const [allGoals, allTx] = await Promise.all([
        readStorageAsync(STORAGE_KEYS.SAVINGS_GOALS, [], 15),
        readStorageAsync(STORAGE_KEYS.SAVINGS_TX, [], 15)
      ]);

      const goal = allGoals.find(
        (g) => g.id === goalId && g.userEmail.toLowerCase() === userEmail.toLowerCase()
      );
      if (!goal) {
        reject(new Error('Selected savings goal could not be found.'));
        return;
      }

      if (type === 'withdraw' && numeric > Number(goal.savedAmount)) {
        reject(
          new Error(
            `Cannot withdraw ₹${numeric}. Available saved balance is ₹${goal.savedAmount}.`
          )
        );
        return;
      }

      const nextSaved =
        type === 'deposit'
          ? Number(goal.savedAmount) + numeric
          : Number(goal.savedAmount) - numeric;

      const updatedGoal = {
        ...goal,
        savedAmount: nextSaved,
        completed: nextSaved >= Number(goal.targetAmount)
      };

      const nextGoals = allGoals.map((g) => (g.id === goalId ? updatedGoal : g));
      const newTx = {
        id: generateId('stx'),
        userEmail: userEmail.toLowerCase(),
        goalId: goal.id,
        goalName: goal.name,
        type,
        amount: numeric,
        date: getTodayISO(),
        note: String(note || '').trim() || (type === 'deposit' ? 'Savings deposit' : 'Savings withdrawal')
      };

      await Promise.all([
        writeStorageAsync(STORAGE_KEYS.SAVINGS_GOALS, nextGoals, 20),
        writeStorageAsync(STORAGE_KEYS.SAVINGS_TX, [newTx, ...allTx], 20)
      ]);

      resolve({ goal: updatedGoal, transaction: newTx });
    } catch (err) {
      reject(err);
    }
  });
}

export function toggleGoalCompletedAsync(userEmail, goalId) {
  return new Promise(async (resolve, reject) => {
    try {
      const allGoals = await readStorageAsync(STORAGE_KEYS.SAVINGS_GOALS, [], 15);
      let updated = null;
      const next = allGoals.map((g) => {
        if (g.id === goalId && g.userEmail.toLowerCase() === userEmail.toLowerCase()) {
          updated = { ...g, completed: !g.completed };
          return updated;
        }
        return g;
      });
      if (!updated) {
        reject(new Error('Savings goal not found.'));
        return;
      }
      await writeStorageAsync(STORAGE_KEYS.SAVINGS_GOALS, next, 20);
      resolve(updated);
    } catch (err) {
      reject(err);
    }
  });
}

export function loadSampleSavingsAsync(userEmail) {
  return new Promise(async (resolve, reject) => {
    try {
      const [allGoals, allTx] = await Promise.all([
        readStorageAsync(STORAGE_KEYS.SAVINGS_GOALS, [], 15),
        readStorageAsync(STORAGE_KEYS.SAVINGS_TX, [], 15)
      ]);
      const otherGoals = allGoals.filter(
        (g) => g.userEmail.toLowerCase() !== userEmail.toLowerCase()
      );
      const otherTx = allTx.filter(
        (t) => t.userEmail.toLowerCase() !== userEmail.toLowerCase()
      );
      const sample = buildSampleSavings(userEmail);
      await Promise.all([
        writeStorageAsync(STORAGE_KEYS.SAVINGS_GOALS, [...sample.goals, ...otherGoals], 20),
        writeStorageAsync(STORAGE_KEYS.SAVINGS_TX, [...sample.transactions, ...otherTx], 20)
      ]);
      resolve(sample);
    } catch (err) {
      reject(err);
    }
  });
}

export function clearUserSavingsAsync(userEmail) {
  return new Promise(async (resolve, reject) => {
    try {
      const [allGoals, allTx] = await Promise.all([
        readStorageAsync(STORAGE_KEYS.SAVINGS_GOALS, [], 15),
        readStorageAsync(STORAGE_KEYS.SAVINGS_TX, [], 15)
      ]);
      await Promise.all([
        writeStorageAsync(
          STORAGE_KEYS.SAVINGS_GOALS,
          allGoals.filter((g) => g.userEmail.toLowerCase() !== userEmail.toLowerCase()),
          20
        ),
        writeStorageAsync(
          STORAGE_KEYS.SAVINGS_TX,
          allTx.filter((t) => t.userEmail.toLowerCase() !== userEmail.toLowerCase()),
          20
        )
      ]);
      resolve({ goals: [], transactions: [] });
    } catch (err) {
      reject(err);
    }
  });
}
