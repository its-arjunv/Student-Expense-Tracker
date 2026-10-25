# Student Expense Tracker (React Homepage + Savings + Expense Calendar)

An upgraded college finance web application combining a **React + Vite Homepage** (`src/App.jsx`, `src/components/*`) with modular **Vanilla JavaScript** pages for **Expense Management**, **Savings Goal Management**, and a **Day-Wise Expense Calendar**, all sharing a unified `localStorage` data layer.

## 1. Project File Structure

```text
Student_Expense_Tracker/
├── package.json              # Vite + React 18 dependencies & npm scripts
├── vite.config.js            # Multi-page Vite configuration + React plugin
├── index.html                # Animated Loading Screen (0% -> 100%)
├── home.html                 # React Homepage entry point (#react-home-root)
├── signup.html               # Student Registration Page
├── signin.html               # Student Login Page (with 1-click Demo Login)
├── tracker.html              # Expense Dashboard, Budget Alerts, Search/Filter & Charts
├── savings.html              # Savings Goals Dashboard & Deposit/Withdrawal History
├── calendar.html             # Monday-Sunday Day-Wise Expense Calendar & Daily CRUD
├── src/                      # React Homepage Source Components (JSX + Hooks)
│   ├── main.jsx              # React 18 createRoot mount into #react-home-root
│   ├── App.jsx               # Root component using useState & useEffect hooks
│   └── components/
│       ├── Navbar.jsx        # Responsive Navbar with auth state & theme toggle
│       ├── HeroSection.jsx   # Hero banner & dynamic CTA routing
│       ├── SpendingPreview.jsx # Interactive Spending vs. Savings preview tabs
│       └── FeatureHighlights.jsx # Feature cards linking to all modules
├── css/
│   └── style.css             # Unified green-themed stylesheet + Dark Mode + responsive grid
├── js/
│   ├── main.js               # Shared localStorage keys, ₹ INR formatter & safe migrations
│   ├── auth.js               # Authentication, session guard & standalone fallback
│   ├── tracker.js            # Expense CRUD, 80%/100% budget alerts, filters & charts
│   ├── savings.js            # Savings Goals CRUD, deposit/withdrawal validation & history
│   └── calendar.js           # Monday-Sunday calendar grid, date selection & daily CRUD
└── README.md                 # Setup, npm commands & Viva explanation guide
```

## 2. How to Run in VS Code (Vite + Live Server)

### Option A: Run with Vite Development Server (Recommended for React JSX)
1. Open the extracted `Student_Expense_Tracker` folder in **VS Code**.
2. Open the integrated terminal (`Ctrl + ~` or **Terminal → New Terminal**).
3. Install dependencies and start the Vite server:
   ```bash
   npm install
   npm run dev
   ```
4. Vite will start at `http://localhost:5173/home.html` and compile the React JSX components (`src/App.jsx` and `src/components/*.jsx`) with Hot Module Replacement (HMR).

### Option B: Run with VS Code Live Server
- You can also right-click `index.html` or `home.html` and select **"Open with Live Server"** (`http://127.0.0.1:5500`), as `home.html` includes an automatic fallback that renders the interactive homepage even if Node/Vite is not running.

## 3. Demo Account Credentials

- **Email:** `student@college.edu`
- **Password:** `password123`
