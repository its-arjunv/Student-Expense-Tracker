import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { authImages } from '../data/images.js';

export default function Login() {
  const { login, loginDemo, currentUser } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailInputRef = useRef(null);
  const redirectPath = location.state?.from || '/dashboard';

  useEffect(() => {
    if (currentUser) {
      navigate(redirectPath, { replace: true });
      return;
    }
    emailInputRef.current?.focus();
  }, [currentUser, navigate, redirectPath]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await login({ email, password });
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setError(err.message || 'Sign-in failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setIsSubmitting(true);
    try {
      await loginDemo();
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setError(err.message || 'Could not load demo account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-container">
      <div className="auth-card">
        <div className="auth-illustration-wrap">
          {authImages.map((img) => (
            <img key={img.id} src={img.src} alt={img.alt} />
          ))}
        </div>

        <h1>Welcome Back</h1>
        <p className="auth-subtitle">
          Sign in to access your expenses, monthly budget, calendar, and savings goals.
        </p>

        {error && (
          <div className="error-alert-box" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="loginEmail">Email Address</label>
            <input
              ref={emailInputRef}
              id="loginEmail"
              type="email"
              placeholder="student@college.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="loginPassword">Password</label>
            <input
              id="loginPassword"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="primary-button"
            style={{ width: '100%' }}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div style={{ marginTop: '14px' }}>
          <button
            type="button"
            id="demoLoginBtn"
            className="secondary-button"
            style={{ width: '100%' }}
            onClick={handleDemoLogin}
            disabled={isSubmitting}
          >
            ⚡ 1-Click Demo Login (student@college.edu)
          </button>
        </div>

        <p className="auth-footer">
          New here? <Link to="/signup">Create a free student account</Link>
        </p>
      </div>
    </main>
  );
}
