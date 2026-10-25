/**
 * ============================================================================
 * Student Expense Tracker - Authentication & Navigation Controller (js/auth.js)
 * ============================================================================
 * Handles:
 * 1. Loading page (index.html) progress bar animation
 * 2. Shared Navigation bar state (Sign In / Sign Up vs. Logout) across all pages
 * 3. Homepage live preview synchronization (Spending & Savings tabs)
 * 4. Sign Up (signup.html) validation, duplicate check, and initial seeding
 * 5. Sign In (signin.html) credential verification and demo auto-fill
 * ============================================================================
 */

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(String(email).trim());
}

function setFieldError(inputId, errorId, message) {
    const inputEl = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    if (inputEl) {
        inputEl.classList.toggle('input-error', Boolean(message));
    }
    if (errorEl) {
        errorEl.textContent = message || '';
        errorEl.classList.toggle('visible', Boolean(message));
    }
}

/**
 * Handles the Loading Page (index.html) progress bar animation in JavaScript.
 */
function initLoadingPage() {
    const progressEl = document.getElementById('loadingProgress');
    const percentEl = document.getElementById('loadingPercent');
    const statusEl = document.getElementById('loadingStatus');
    if (!progressEl) return;

    let progress = 0;
    const currentUser = getCurrentUser();
    const targetUrl = currentUser ? 'tracker.html' : 'home.html';

    const interval = setInterval(() => {
        progress += 5;
        if (progress > 100) progress = 100;

        progressEl.style.width = `${progress}%`;
        if (percentEl) {
            percentEl.textContent = `${progress}%`;
        }
        if (statusEl) {
            if (progress < 45) {
                statusEl.textContent = 'Initializing Student Expense Tracker...';
            } else if (progress < 85) {
                statusEl.textContent = currentUser
                    ? `Welcome back, ${currentUser.name}! Loading your dashboard...`
                    : 'Loading your college budget workspace...';
            } else {
                statusEl.textContent = 'Ready! Redirecting...';
            }
        }

        if (progress >= 100) {
            clearInterval(interval);
            setTimeout(() => {
                window.location.href = targetUrl;
            }, 200);
        }
    }, 65);
}

/**
 * Updates shared navbar links across pages based on authentication state.
 */
function initSharedNavbarAuth() {
    if (window.__REACT_HOME_MOUNTED__) return;
    const currentUser = getCurrentUser();
    const navSignUp = document.getElementById('navSignUp');
    const navSignIn = document.getElementById('navSignIn');
    const navSignOut = document.getElementById('navSignOut');

    if (currentUser) {
        if (navSignUp) navSignUp.style.display = 'none';
        if (navSignIn) navSignIn.style.display = 'none';
        if (navSignOut) {
            navSignOut.style.display = 'inline-block';
            const firstName = currentUser.name ? currentUser.name.split(' ')[0] : 'Student';
            navSignOut.textContent = `Logout (${firstName})`;
        }
    } else {
        if (navSignUp) navSignUp.style.display = 'inline-block';
        if (navSignIn) navSignIn.style.display = 'inline-block';
        if (navSignOut) navSignOut.style.display = 'none';
    }
}

/**
 * Updates Homepage (home.html) when running in standalone/Live Server mode
 * (if Vite has not already mounted /src/main.jsx).
 */
function initHomePage() {
    if (window.__REACT_HOME_MOUNTED__) return;

    const startTrackingBtn = document.getElementById('startTrackingBtn');
    const secondaryHeroBtn = document.getElementById('secondaryHeroBtn');
    const currentUser = getCurrentUser();

    if (currentUser) {
        const firstName = currentUser.name ? currentUser.name.split(' ')[0] : 'Student';
        if (startTrackingBtn) {
            startTrackingBtn.href = 'tracker.html';
            startTrackingBtn.textContent = `Go to Dashboard (${firstName}) →`;
        }
        if (secondaryHeroBtn) {
            secondaryHeroBtn.href = 'savings.html';
            secondaryHeroBtn.textContent = '🐷 Manage Savings Goals';
        }
    } else {
        if (startTrackingBtn) {
            startTrackingBtn.href = 'signin.html';
            startTrackingBtn.textContent = 'Start Tracking →';
        }
    }

    const previewTotalEl = document.getElementById('previewTotalAmount');
    const previewFoodEl = document.getElementById('previewFoodAmount');
    const previewTransportEl = document.getElementById('previewTransportAmount');
    const previewEducationEl = document.getElementById('previewEducationAmount');
    const previewOthersEl = document.getElementById('previewOthersAmount');
    const previewBadgeEl = document.getElementById('previewStatusBadge');

    const targetEmail = (currentUser && currentUser.email ? currentUser.email : 'student@college.edu').toLowerCase();

    if (previewTotalEl) {
        const userExpenses = getUserExpensesShared(targetEmail);
        if (userExpenses.length > 0) {
            const totals = { Food: 0, Transport: 0, Education: 0, Others: 0 };
            let grandTotal = 0;

            userExpenses.forEach(exp => {
                const amt = Number(exp.amount) || 0;
                grandTotal += amt;
                const cat = exp.category === 'Travel' ? 'Transport' : exp.category;
                if (cat === 'Food') totals.Food += amt;
                else if (cat === 'Transport') totals.Transport += amt;
                else if (cat === 'Education') totals.Education += amt;
                else totals.Others += amt;
            });

            previewTotalEl.textContent = formatINR(grandTotal);
            if (previewFoodEl) previewFoodEl.textContent = formatINR(totals.Food);
            if (previewTransportEl) previewTransportEl.textContent = formatINR(totals.Transport);
            if (previewEducationEl) previewEducationEl.textContent = formatINR(totals.Education);
            if (previewOthersEl) previewOthersEl.textContent = formatINR(totals.Others);
        }
        if (previewBadgeEl) {
            previewBadgeEl.textContent = currentUser
                ? `${currentUser.name.split(' ')[0]}'s Live Data`
                : 'Live Demo Summary';
        }
    }

    // Populate Savings preview tab
    const userGoals = getUserSavingsGoals(targetEmail);
    const totalSaved = userGoals.reduce((s, g) => s + g.savedAmount, 0);
    const totalTarget = userGoals.reduce((s, g) => s + g.targetAmount, 0);
    const remaining = Math.max(0, totalTarget - totalSaved);
    const pct = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

    const sTotalEl = document.getElementById('previewSavingsTotal');
    const sCountEl = document.getElementById('previewSavingsGoalCount');
    const sTargetEl = document.getElementById('previewSavingsTarget');
    const sRemEl = document.getElementById('previewSavingsRemaining');
    const sPctEl = document.getElementById('previewSavingsPercent');

    if (sTotalEl) sTotalEl.textContent = formatINR(totalSaved);
    if (sCountEl) sCountEl.textContent = `🎯 Total Target (${userGoals.length} Goals)`;
    if (sTargetEl) sTargetEl.textContent = formatINR(totalTarget);
    if (sRemEl) sRemEl.textContent = formatINR(remaining);
    if (sPctEl) sPctEl.textContent = `${pct.toFixed(1)}%`;

    // Wire up Spending vs Savings Preview Tabs
    const tabSpending = document.getElementById('previewTabSpending');
    const tabSavings = document.getElementById('previewTabSavings');
    const panelSpending = document.getElementById('spendingPreviewPanel');
    const panelSavings = document.getElementById('savingsPreviewPanel');
    const cardTitle = document.getElementById('previewCardTitle');

    if (tabSpending && tabSavings && panelSpending && panelSavings) {
        tabSpending.addEventListener('click', () => {
            tabSpending.classList.add('active');
            tabSavings.classList.remove('active');
            tabSpending.setAttribute('aria-selected', 'true');
            tabSavings.setAttribute('aria-selected', 'false');
            panelSpending.style.display = 'block';
            panelSavings.style.display = 'none';
            if (cardTitle) cardTitle.textContent = 'Monthly Spending';
        });

        tabSavings.addEventListener('click', () => {
            tabSavings.classList.add('active');
            tabSpending.classList.remove('active');
            tabSavings.setAttribute('aria-selected', 'true');
            tabSpending.setAttribute('aria-selected', 'false');
            panelSavings.style.display = 'block';
            panelSpending.style.display = 'none';
            if (cardTitle) cardTitle.textContent = 'Savings Goals';
        });
    }
}

/**
 * Handles Sign Up form validation and registration (signup.html).
 */
function initSignUpForm() {
    const form = document.getElementById('signupForm');
    if (!form) return;

    form.addEventListener('submit', event => {
        event.preventDefault();
        hideBanner('signupBanner');

        const nameInput = document.getElementById('signupName');
        const emailInput = document.getElementById('signupEmail');
        const passwordInput = document.getElementById('signupPassword');
        const confirmInput = document.getElementById('signupConfirmPassword');

        const fullName = nameInput ? nameInput.value.trim() : '';
        const email = emailInput ? emailInput.value.trim().toLowerCase() : '';
        const password = passwordInput ? passwordInput.value : '';
        const confirmPassword = confirmInput ? confirmInput.value : '';

        let isValid = true;

        if (fullName.length < 2) {
            setFieldError('signupName', 'signupNameError', 'Please enter your full name (at least 2 characters).');
            isValid = false;
        } else {
            setFieldError('signupName', 'signupNameError', '');
        }

        if (!email) {
            setFieldError('signupEmail', 'signupEmailError', 'Email address is required.');
            isValid = false;
        } else if (!isValidEmail(email)) {
            setFieldError('signupEmail', 'signupEmailError', 'Please enter a valid email address (e.g., name@college.edu).');
            isValid = false;
        } else {
            setFieldError('signupEmail', 'signupEmailError', '');
        }

        if (!password || password.length < 6) {
            setFieldError('signupPassword', 'signupPasswordError', 'Password must be at least 6 characters long.');
            isValid = false;
        } else {
            setFieldError('signupPassword', 'signupPasswordError', '');
        }

        if (!confirmPassword) {
            setFieldError('signupConfirmPassword', 'signupConfirmError', 'Please confirm your password.');
            isValid = false;
        } else if (password !== confirmPassword) {
            setFieldError('signupConfirmPassword', 'signupConfirmError', 'Passwords do not match.');
            isValid = false;
        } else {
            setFieldError('signupConfirmPassword', 'signupConfirmError', '');
        }

        if (!isValid) {
            showBanner('signupBanner', 'Please fix the highlighted fields before creating your account.', 'error');
            return;
        }

        const users = getStorageData(STORAGE_KEYS.USERS, []);
        const duplicate = users.find(u => u.email.toLowerCase() === email);
        if (duplicate) {
            setFieldError('signupEmail', 'signupEmailError', 'An account with this email already exists.');
            showBanner('signupBanner', 'This email is already registered. Please sign in instead.', 'error');
            return;
        }

        const newUser = {
            id: 'usr_' + Date.now(),
            name: fullName,
            email: email,
            password: password,
            createdAt: new Date().toISOString()
        };
        users.push(newUser);
        setStorageData(STORAGE_KEYS.USERS, users);

        const budgets = getStorageData(STORAGE_KEYS.BUDGETS, {});
        if (!budgets[email]) {
            budgets[email] = 10000;
            setStorageData(STORAGE_KEYS.BUDGETS, budgets);
        }

        const allExpenses = getStorageData(STORAGE_KEYS.EXPENSES, []);
        const hasUserExpenses = allExpenses.some(e => e.userEmail.toLowerCase() === email);
        if (!hasUserExpenses) {
            const sample = createSampleTransactions(email).map((item, idx) => ({
                ...item,
                id: `tx_${Date.now()}_${idx}`
            }));
            setStorageData(STORAGE_KEYS.EXPENSES, [...allExpenses, ...sample]);
        }

        ensureUserSavingsSeeded(email);

        setStorageData(STORAGE_KEYS.CURRENT_USER, {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email
        });

        showBanner(
            'signupBanner',
            'Account created successfully! Redirecting to your expense dashboard...',
            'success'
        );
        form.reset();

        setTimeout(() => {
            window.location.href = 'tracker.html';
        }, 700);
    });
}

/**
 * Handles Sign In form validation, demo login button, and session management (signin.html).
 */
function initSignInForm() {
    const form = document.getElementById('signinForm');
    if (!form) return;

    const fillDemoBtn = document.getElementById('fillDemoCredentialsBtn');
    if (fillDemoBtn) {
        fillDemoBtn.addEventListener('click', () => {
            const emailInput = document.getElementById('signinEmail');
            const passwordInput = document.getElementById('signinPassword');
            if (emailInput) emailInput.value = 'student@college.edu';
            if (passwordInput) passwordInput.value = 'password123';
            hideBanner('signinBanner');
            setFieldError('signinEmail', 'signinEmailError', '');
            setFieldError('signinPassword', 'signinPasswordError', '');
        });
    }

    form.addEventListener('submit', event => {
        event.preventDefault();
        hideBanner('signinBanner');

        const emailInput = document.getElementById('signinEmail');
        const passwordInput = document.getElementById('signinPassword');

        const email = emailInput ? emailInput.value.trim().toLowerCase() : '';
        const password = passwordInput ? passwordInput.value : '';

        let isValid = true;
        if (!email || !isValidEmail(email)) {
            setFieldError('signinEmail', 'signinEmailError', 'Please enter a valid email address.');
            isValid = false;
        } else {
            setFieldError('signinEmail', 'signinEmailError', '');
        }

        if (!password) {
            setFieldError('signinPassword', 'signinPasswordError', 'Please enter your password.');
            isValid = false;
        } else {
            setFieldError('signinPassword', 'signinPasswordError', '');
        }

        if (!isValid) return;

        const users = getStorageData(STORAGE_KEYS.USERS, []);
        const matchedUser = users.find(
            u => u.email.toLowerCase() === email && u.password === password
        );

        if (!matchedUser) {
            showBanner(
                'signinBanner',
                'Invalid email or password. Try the demo account (student@college.edu / password123) or create a new account.',
                'error'
            );
            return;
        }

        ensureUserSavingsSeeded(matchedUser.email);

        setStorageData(STORAGE_KEYS.CURRENT_USER, {
            id: matchedUser.id,
            name: matchedUser.name,
            email: matchedUser.email
        });

        showBanner('signinBanner', `Welcome back, ${matchedUser.name}! Opening dashboard...`, 'success');
        setTimeout(() => {
            window.location.href = 'tracker.html';
        }, 500);
    });
}

/**
 * Attaches Sign Out event listeners to any element with .js-signout-btn.
 */
function initSignOutButtons() {
    const signOutButtons = document.querySelectorAll('.js-signout-btn');
    signOutButtons.forEach(btn => {
        if (btn.dataset.signoutBound === 'true') return;
        btn.dataset.signoutBound = 'true';
        btn.addEventListener('click', event => {
            event.preventDefault();
            localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
            window.location.href = 'signin.html';
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initLoadingPage();
    initSharedNavbarAuth();
    initHomePage();
    initSignUpForm();
    initSignInForm();
    initSignOutButtons();
});
