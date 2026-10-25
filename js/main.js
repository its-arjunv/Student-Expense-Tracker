/**
 * ============================================================================
 * Student Expense Tracker - Shared Utilities & Data Storage (js/main.js)
 * ============================================================================
 * Preserves all existing localStorage keys:
 * - set_users, set_current_user, set_expenses, set_budgets, set_theme
 * And adds dedicated, separate keys for Savings Management:
 * - set_savings_goals, set_savings_tx, set_savings_initialized
 *
 * Accounting Model:
 * - Monthly Spending Budget (set_budgets) tracks ordinary expenses (set_expenses).
 * - Savings Goals (set_savings_goals) and Savings Transactions (set_savings_tx)
 *   are stored separately so savings deposits are never counted as expenses or
 *   double-counted against the spending budget.
 * ============================================================================
 */

const STORAGE_KEYS = {
    USERS: 'set_users',
    CURRENT_USER: 'set_current_user',
    EXPENSES: 'set_expenses',
    BUDGETS: 'set_budgets',
    THEME: 'set_theme',
    INITIALIZED: 'set_demo_initialized',
    SAVINGS_GOALS: 'set_savings_goals',
    SAVINGS_TX: 'set_savings_tx',
    SAVINGS_INITIALIZED: 'set_savings_initialized'
};

const CATEGORY_META = {
    Food: { icon: '🍔', color: '#0a9f50' },
    Transport: { icon: '🚌', color: '#2563eb' },
    Education: { icon: '📚', color: '#7c3aed' },
    Shopping: { icon: '🛍️', color: '#db2777' },
    Entertainment: { icon: '🎬', color: '#ea580c' },
    Bills: { icon: '💡', color: '#ca8a04' },
    Other: { icon: '☕', color: '#64748b' }
};

/**
 * Safely reads and parses JSON from localStorage.
 */
function getStorageData(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
        console.warn('localStorage read error:', error);
        return fallback;
    }
}

/**
 * Safely serializes and saves JSON to localStorage.
 */
function setStorageData(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.warn('localStorage write error:', error);
        return false;
    }
}

/**
 * Formats a number into Indian Rupee currency format (e.g., ₹10,000 or ₹50,000).
 */
function formatINR(amount) {
    const num = Number(amount) || 0;
    const hasDecimals = num % 1 !== 0;
    return '₹' + num.toLocaleString('en-IN', {
        minimumFractionDigits: hasDecimals ? 2 : 0,
        maximumFractionDigits: 2
    });
}

/**
 * Formats an ISO date string (YYYY-MM-DD) into a readable Indian date (DD MMM YYYY)
 * using local integer components to avoid UTC timezone off-by-one-day bugs.
 */
function formatDateDisplay(dateStr) {
    if (!dateStr) return 'No Date';
    const parts = String(dateStr).split('-');
    if (parts.length !== 3) return dateStr;
    const dateObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (isNaN(dateObj.getTime())) return dateStr;
    return dateObj.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
}

/**
 * Builds a timezone-safe YYYY-MM-DD string from local year, month (1-12), and day (1-31).
 */
function toLocalISODate(year, monthOneBased, day) {
    const y = String(year);
    const m = String(monthOneBased).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

/**
 * Returns today's local date in YYYY-MM-DD format.
 */
function getTodayISO() {
    const now = new Date();
    return toLocalISODate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

/**
 * Normalizes legacy category names (e.g. "Travel" -> "Transport") and returns metadata.
 */
function getCategoryInfo(category) {
    const normalized = category === 'Travel' ? 'Transport' : category;
    return CATEGORY_META[normalized] || CATEGORY_META.Other;
}

/**
 * Generates sample transactions for a user so first-time demo matches the ₹3,450 overview.
 */
function createSampleTransactions(userEmail) {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const todayStr = getTodayISO();

    return [
        {
            id: 'tx_demo_1',
            userEmail: userEmail,
            title: 'College Canteen & Mess Lunch',
            category: 'Food',
            amount: 500,
            date: `${year}-${month}-05`,
            paymentMethod: 'UPI',
            notes: 'Weekly mess coupon and snacks'
        },
        {
            id: 'tx_demo_2',
            userEmail: userEmail,
            title: 'Metro Card & Shared Auto',
            category: 'Transport',
            amount: 300,
            date: `${year}-${month}-08`,
            paymentMethod: 'UPI',
            notes: 'Commute to college campus'
        },
        {
            id: 'tx_demo_3',
            userEmail: userEmail,
            title: 'DSA Textbook & Lab Record Print',
            category: 'Education',
            amount: 750,
            date: `${year}-${month}-11`,
            paymentMethod: 'Debit Card',
            notes: 'Semester reference book and spiral binding'
        },
        {
            id: 'tx_demo_4',
            userEmail: userEmail,
            title: 'College Fest T-Shirt & Stationery',
            category: 'Shopping',
            amount: 900,
            date: `${year}-${month}-14`,
            paymentMethod: 'UPI',
            notes: 'Department tech fest merchandise'
        },
        {
            id: 'tx_demo_5',
            userEmail: userEmail,
            title: 'Hostel Wi-Fi & Coffee Study Night',
            category: 'Other',
            amount: 1000,
            date: todayStr,
            paymentMethod: 'UPI',
            notes: 'Monthly data pack and group project coffee'
        }
    ];
}

/**
 * Generates sample student savings goals and transaction history for first-time demonstration.
 */
function createSampleSavingsData(userEmail) {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');

    const goals = [
        {
            id: 'goal_demo_1',
            userEmail: userEmail,
            name: 'Buy a Laptop',
            targetAmount: 50000,
            savedAmount: 15000,
            deadline: `${year + 1}-03-31`,
            description: 'Coding & project laptop for final year CSE',
            completed: false,
            createdAt: `${year}-${month}-01`
        },
        {
            id: 'goal_demo_2',
            userEmail: userEmail,
            name: 'Emergency Fund',
            targetAmount: 10000,
            savedAmount: 6500,
            deadline: `${year}-12-31`,
            description: 'Hostel medical and urgent travel reserve',
            completed: false,
            createdAt: `${year}-${month}-02`
        },
        {
            id: 'goal_demo_3',
            userEmail: userEmail,
            name: 'Semester Certification Fee',
            targetAmount: 4000,
            savedAmount: 4000,
            deadline: `${year}-${month}-28`,
            description: 'Cloud & React developer exam voucher',
            completed: true,
            createdAt: `${year}-${month}-03`
        }
    ];

    const transactions = [
        {
            id: 'stx_demo_1',
            userEmail: userEmail,
            goalId: 'goal_demo_1',
            goalName: 'Buy a Laptop',
            type: 'deposit',
            amount: 10000,
            date: `${year}-${month}-02`,
            note: 'Scholarship stipend saved'
        },
        {
            id: 'stx_demo_2',
            userEmail: userEmail,
            goalId: 'goal_demo_1',
            goalName: 'Buy a Laptop',
            type: 'deposit',
            amount: 5000,
            date: `${year}-${month}-12`,
            note: 'Internship part-time payout'
        },
        {
            id: 'stx_demo_3',
            userEmail: userEmail,
            goalId: 'goal_demo_2',
            goalName: 'Emergency Fund',
            type: 'deposit',
            amount: 6500,
            date: `${year}-${month}-10`,
            note: 'Monthly pocket money reserve'
        },
        {
            id: 'stx_demo_4',
            userEmail: userEmail,
            goalId: 'goal_demo_3',
            goalName: 'Semester Certification Fee',
            type: 'deposit',
            amount: 4000,
            date: `${year}-${month}-15`,
            note: 'Completed target for exam registration'
        }
    ];

    return { goals, transactions };
}

/**
 * Ensures a user has initial sample savings goals if none exist yet for their email.
 */
function ensureUserSavingsSeeded(userEmail) {
    if (!userEmail) return;
    const emailLower = userEmail.toLowerCase();
    const allGoals = getStorageData(STORAGE_KEYS.SAVINGS_GOALS, []);
    const userHasGoals = allGoals.some(
        g => g.userEmail && g.userEmail.toLowerCase() === emailLower
    );
    if (!userHasGoals) {
        const sample = createSampleSavingsData(emailLower);
        const suffix = Date.now();
        const idMap = {};
        const newGoals = sample.goals.map((g, idx) => {
            const newId = `goal_${suffix}_${idx}`;
            idMap[g.id] = newId;
            return { ...g, id: newId, userEmail: emailLower };
        });
        const newTx = sample.transactions.map((t, idx) => ({
            ...t,
            id: `stx_${suffix}_${idx}`,
            goalId: idMap[t.goalId] || t.goalId,
            userEmail: emailLower
        }));
        const allTx = getStorageData(STORAGE_KEYS.SAVINGS_TX, []);
        setStorageData(STORAGE_KEYS.SAVINGS_GOALS, [...allGoals, ...newGoals]);
        setStorageData(STORAGE_KEYS.SAVINGS_TX, [...allTx, ...newTx]);
    }
}

/**
 * Seeds default demo student account, expenses, and savings without overwriting existing data.
 */
function ensureDemoDataSeeded() {
    const users = getStorageData(STORAGE_KEYS.USERS, []);
    const demoEmail = 'student@college.edu';

    const hasDemoUser = users.some(u => u.email.toLowerCase() === demoEmail);
    if (!hasDemoUser) {
        users.push({
            id: 'usr_demo_1',
            name: 'Aarav Sharma',
            email: demoEmail,
            password: 'password123',
            createdAt: new Date().toISOString()
        });
        setStorageData(STORAGE_KEYS.USERS, users);
    }

    const isInitialized = getStorageData(STORAGE_KEYS.INITIALIZED, false);
    if (!isInitialized) {
        const existingExpenses = getStorageData(STORAGE_KEYS.EXPENSES, []);
        if (existingExpenses.length === 0) {
            setStorageData(STORAGE_KEYS.EXPENSES, createSampleTransactions(demoEmail));
        }

        const budgets = getStorageData(STORAGE_KEYS.BUDGETS, {});
        if (!budgets[demoEmail]) {
            budgets[demoEmail] = 10000;
            setStorageData(STORAGE_KEYS.BUDGETS, budgets);
        }

        setStorageData(STORAGE_KEYS.INITIALIZED, true);
    }

    const isSavingsInit = getStorageData(STORAGE_KEYS.SAVINGS_INITIALIZED, false);
    if (!isSavingsInit) {
        ensureUserSavingsSeeded(demoEmail);
        setStorageData(STORAGE_KEYS.SAVINGS_INITIALIZED, true);
    }
}

/**
 * Retrieves the currently logged-in user session, or null if unauthenticated.
 */
function getCurrentUser() {
    return getStorageData(STORAGE_KEYS.CURRENT_USER, null);
}

/**
 * Gets all expenses for a user email.
 */
function getUserExpensesShared(userEmail) {
    if (!userEmail) return [];
    const allExpenses = getStorageData(STORAGE_KEYS.EXPENSES, []);
    return allExpenses
        .filter(exp => exp.userEmail && exp.userEmail.toLowerCase() === userEmail.toLowerCase())
        .map(exp => ({
            ...exp,
            category: exp.category === 'Travel' ? 'Transport' : exp.category,
            amount: Number(exp.amount) || 0
        }));
}

/**
 * Saves updated expenses for a user back into localStorage.
 */
function saveUserExpensesShared(userEmail, updatedUserExpenses) {
    const allExpenses = getStorageData(STORAGE_KEYS.EXPENSES, []);
    const otherUsersExpenses = allExpenses.filter(
        exp => !exp.userEmail || exp.userEmail.toLowerCase() !== userEmail.toLowerCase()
    );
    setStorageData(STORAGE_KEYS.EXPENSES, [...otherUsersExpenses, ...updatedUserExpenses]);
}

/**
 * Gets all savings goals for a user email.
 */
function getUserSavingsGoals(userEmail) {
    if (!userEmail) return [];
    const allGoals = getStorageData(STORAGE_KEYS.SAVINGS_GOALS, []);
    return allGoals
        .filter(g => g.userEmail && g.userEmail.toLowerCase() === userEmail.toLowerCase())
        .map(g => ({
            ...g,
            targetAmount: Number(g.targetAmount) || 0,
            savedAmount: Number(g.savedAmount) || 0
        }));
}

/**
 * Saves updated savings goals for a user back into localStorage.
 */
function saveUserSavingsGoals(userEmail, updatedGoals) {
    const allGoals = getStorageData(STORAGE_KEYS.SAVINGS_GOALS, []);
    const others = allGoals.filter(
        g => !g.userEmail || g.userEmail.toLowerCase() !== userEmail.toLowerCase()
    );
    setStorageData(STORAGE_KEYS.SAVINGS_GOALS, [...others, ...updatedGoals]);
}

/**
 * Gets all savings transactions (deposits & withdrawals) for a user email.
 */
function getUserSavingsTransactions(userEmail) {
    if (!userEmail) return [];
    const allTx = getStorageData(STORAGE_KEYS.SAVINGS_TX, []);
    return allTx
        .filter(t => t.userEmail && t.userEmail.toLowerCase() === userEmail.toLowerCase())
        .map(t => ({
            ...t,
            amount: Number(t.amount) || 0
        }));
}

/**
 * Saves updated savings transactions for a user back into localStorage.
 */
function saveUserSavingsTransactions(userEmail, updatedTx) {
    const allTx = getStorageData(STORAGE_KEYS.SAVINGS_TX, []);
    const others = allTx.filter(
        t => !t.userEmail || t.userEmail.toLowerCase() !== userEmail.toLowerCase()
    );
    setStorageData(STORAGE_KEYS.SAVINGS_TX, [...others, ...updatedTx]);
}

/**
 * Applies saved theme (Light/Dark) and wires up the theme toggle button.
 */
function initTheme() {
    const savedTheme = getStorageData(STORAGE_KEYS.THEME, 'light');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
    updateThemeToggleLabels();

    const toggleButtons = document.querySelectorAll('.js-theme-toggle');
    toggleButtons.forEach(btn => {
        if (btn.dataset.themeBound === 'true') return;
        btn.dataset.themeBound = 'true';
        btn.addEventListener('click', () => {
            const isDark = document.body.classList.toggle('dark-mode');
            setStorageData(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');
            updateThemeToggleLabels();
        });
    });
}

function updateThemeToggleLabels() {
    const isDark = document.body.classList.contains('dark-mode');
    const toggleButtons = document.querySelectorAll('.js-theme-toggle');
    toggleButtons.forEach(btn => {
        btn.textContent = isDark ? '☀️ Light' : '🌙 Dark';
        btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    });
}

/**
 * Initializes mobile navigation drawer toggle on small screens.
 */
function initMobileNav() {
    const menuBtn = document.getElementById('mobileMenuBtn');
    const navControls = document.getElementById('navControls');
    if (menuBtn && navControls && menuBtn.dataset.navBound !== 'true') {
        menuBtn.dataset.navBound = 'true';
        menuBtn.addEventListener('click', () => {
            const isOpen = navControls.classList.toggle('open');
            menuBtn.setAttribute('aria-expanded', String(isOpen));
            menuBtn.textContent = isOpen ? '✕' : '☰';
        });
    }
}

/**
 * Displays or hides a feedback banner inside a container.
 */
function showBanner(bannerId, message, type = 'error') {
    const banner = document.getElementById(bannerId);
    if (!banner) return;
    banner.textContent = message;
    banner.className = `feedback-banner show ${type}`;
}

function hideBanner(bannerId) {
    const banner = document.getElementById(bannerId);
    if (!banner) return;
    banner.textContent = '';
    banner.className = 'feedback-banner';
}

document.addEventListener('DOMContentLoaded', () => {
    ensureDemoDataSeeded();
    const current = getCurrentUser();
    if (current && current.email) {
        ensureUserSavingsSeeded(current.email);
    }
    initTheme();
    initMobileNav();
});
