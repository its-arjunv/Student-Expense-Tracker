/**
 * CE3 Mandatory Concept #5: JavaScript Promises — Storage Layer
 * -------------------------------------------------------------
 * Note on Web Architecture: Browser localStorage is natively synchronous.
 * Wrapping localStorage inside explicit Promise constructors does NOT turn
 * localStorage into a network call; instead, it standardizes an asynchronous
 * service contract (Promise + async/await + try/catch/finally) with loading
 * and error handling so the frontend can seamlessly migrate to a REST API
 * or database backend in the future without rewriting UI components.
 */

export const STORAGE_KEYS = {
  USERS: 'set_users',
  CURRENT_USER: 'set_current_user',
  EXPENSES: 'set_expenses',
  BUDGETS: 'set_budgets',
  SAVINGS_GOALS: 'set_savings_goals',
  SAVINGS_TX: 'set_savings_tx',
  THEME: 'set_theme',
  DEMO_INIT: 'set_demo_initialized',
  SAVINGS_INIT: 'set_savings_initialized'
};

export function readStorageAsync(key, fallback = null, delayMs = 25) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(key);
        if (raw === null || raw === undefined) {
          resolve(fallback);
          return;
        }
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(new Error(`Failed to read "${key}" from localStorage: ${err.message}`));
      }
    }, delayMs);
  });
}

export function writeStorageAsync(key, value, delayMs = 25) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
        resolve(value);
      } catch (err) {
        reject(new Error(`Failed to save "${key}" to localStorage: ${err.message}`));
      }
    }, delayMs);
  });
}

export function removeStorageAsync(key, delayMs = 15) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        window.localStorage.removeItem(key);
        resolve(true);
      } catch (err) {
        reject(new Error(`Failed to remove "${key}" from localStorage: ${err.message}`));
      }
    }, delayMs);
  });
}
