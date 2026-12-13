import {
  STORAGE_KEYS,
  readStorageAsync,
  writeStorageAsync,
  removeStorageAsync
} from './storageService.js';
import { generateId, isValidEmail } from '../utils/formatters.js';

export const DEMO_ACCOUNT = {
  id: 'usr_demo_aarav',
  name: 'Aarav Sharma',
  email: 'student@college.edu',
  password: 'password123',
  createdAt: '2026-01-01T00:00:00.000Z'
};

/**
 * Ensures the demo student account exists in localStorage.
 * Academic Note: Storing credentials in browser localStorage is strictly for
 * client-side college demonstration purposes; production apps require
 * server-side password hashing (e.g., bcrypt) and HTTP-only session tokens.
 */
export function ensureDemoAccountAsync() {
  return new Promise(async (resolve, reject) => {
    try {
      const users = await readStorageAsync(STORAGE_KEYS.USERS, [], 10);
      const exists = users.some(
        (u) => u.email.toLowerCase() === DEMO_ACCOUNT.email.toLowerCase()
      );
      if (!exists) {
        const updated = [...users, DEMO_ACCOUNT];
        await writeStorageAsync(STORAGE_KEYS.USERS, updated, 10);
      }
      resolve(true);
    } catch (err) {
      reject(err);
    }
  });
}

export function getCurrentUserAsync() {
  return readStorageAsync(STORAGE_KEYS.CURRENT_USER, null, 15);
}

export function registerUserAsync({ name, email, password }) {
  return new Promise(async (resolve, reject) => {
    try {
      const cleanName = String(name || '').trim();
      const cleanEmail = String(email || '').trim().toLowerCase();
      const cleanPassword = String(password || '');

      if (cleanName.length < 2) {
        reject(new Error('Please enter your full name (at least 2 characters).'));
        return;
      }
      if (!isValidEmail(cleanEmail)) {
        reject(new Error('Please enter a valid student email address.'));
        return;
      }
      if (cleanPassword.length < 6) {
        reject(new Error('Password must be at least 6 characters long.'));
        return;
      }

      const users = await readStorageAsync(STORAGE_KEYS.USERS, [], 20);
      const duplicate = users.find((u) => u.email.toLowerCase() === cleanEmail);
      if (duplicate) {
        reject(new Error('An account with this email already exists. Please sign in.'));
        return;
      }

      const newUser = {
        id: generateId('usr'),
        name: cleanName,
        email: cleanEmail,
        password: cleanPassword,
        createdAt: new Date().toISOString()
      };

      await writeStorageAsync(STORAGE_KEYS.USERS, [...users, newUser], 20);

      const sessionUser = {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email
      };
      await writeStorageAsync(STORAGE_KEYS.CURRENT_USER, sessionUser, 15);
      resolve(sessionUser);
    } catch (err) {
      reject(err);
    }
  });
}

export function loginUserAsync({ email, password }) {
  return new Promise(async (resolve, reject) => {
    try {
      await ensureDemoAccountAsync();
      const cleanEmail = String(email || '').trim().toLowerCase();
      const cleanPassword = String(password || '');

      if (!isValidEmail(cleanEmail)) {
        reject(new Error('Please enter a valid email address.'));
        return;
      }
      if (!cleanPassword) {
        reject(new Error('Please enter your password.'));
        return;
      }

      const users = await readStorageAsync(STORAGE_KEYS.USERS, [], 20);
      const matched = users.find(
        (u) => u.email.toLowerCase() === cleanEmail && u.password === cleanPassword
      );

      if (!matched) {
        reject(new Error('Invalid email or password. Try the 1-click Demo Login below.'));
        return;
      }

      const sessionUser = {
        id: matched.id,
        name: matched.name,
        email: matched.email
      };
      await writeStorageAsync(STORAGE_KEYS.CURRENT_USER, sessionUser, 15);
      resolve(sessionUser);
    } catch (err) {
      reject(err);
    }
  });
}

export function loginDemoUserAsync() {
  return loginUserAsync({
    email: DEMO_ACCOUNT.email,
    password: DEMO_ACCOUNT.password
  });
}

export function logoutUserAsync() {
  return removeStorageAsync(STORAGE_KEYS.CURRENT_USER, 15);
}

export function updateProfileNameAsync(email, newName) {
  return new Promise(async (resolve, reject) => {
    try {
      const cleanName = String(newName || '').trim();
      if (cleanName.length < 2) {
        reject(new Error('Display name must be at least 2 characters long.'));
        return;
      }

      const users = await readStorageAsync(STORAGE_KEYS.USERS, [], 15);
      const updatedUsers = users.map((u) =>
        u.email.toLowerCase() === email.toLowerCase() ? { ...u, name: cleanName } : u
      );
      await writeStorageAsync(STORAGE_KEYS.USERS, updatedUsers, 15);

      const current = await readStorageAsync(STORAGE_KEYS.CURRENT_USER, null, 10);
      if (current && current.email.toLowerCase() === email.toLowerCase()) {
        const updatedSession = { ...current, name: cleanName };
        await writeStorageAsync(STORAGE_KEYS.CURRENT_USER, updatedSession, 15);
        resolve(updatedSession);
        return;
      }
      resolve(current);
    } catch (err) {
      reject(err);
    }
  });
}
