import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoginNew = () => {
  const navigate = useNavigate();
  const { user, login, signup, loginGoogle, loginApple } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [password2, setPassword2] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('login');

  // Auto-redirect if logged in
  useEffect(() => {
    if (user) {
      navigate('/location', { replace: true });
    }
  }, [user, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email || !password) {
      setError('Email and password required');
      setLoading(false);
      return;
    }

    try {
      const result = await login(email, password);
      if (result.success) {
        setSuccess('Login successful!');
        setTimeout(() => navigate('/location', { replace: true }), 1000);
      } else {
        setError(result.error || 'Login failed');
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!name || !email || !password || !password2) {
      setError('All fields required');
      setLoading(false);
      return;
    }

    if (password !== password2) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const result = await signup(email, password, name);
      if (result.success) {
        setSuccess('Account created!');
        setTimeout(() => navigate('/location', { replace: true }), 1000);
      } else {
        setError(result.error || 'Signup failed');
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', paddingTop: '2rem', paddingBottom: '2rem' }}>
      <div style={{ maxWidth: '28rem', width: '100%' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 'bold', color: '#16a34a', marginBottom: '0.5rem' }}>
            FoodHub
          </h1>
          <p style={{ color: '#6b7280', fontSize: '0.95rem' }}>Save Food, Save Money</p>
        </div>

        {/* Card */}
        <div style={{ backgroundColor: 'white', borderRadius: '1.5rem', boxShadow: '0 4px 20px -2px rgba(22, 163, 74, 0.15)', padding: '1.75rem', border: '1px solid #dcfce7' }}>
          
          {/* Error */}
          {error && (
            <div style={{ backgroundColor: '#fee2e2', border: '1px solid #fecaca', borderRadius: '0.5rem', padding: '1rem', marginBottom: '1.5rem', color: '#991b1b', fontSize: '0.875rem' }}>
              <strong>Error:</strong> {error}
            </div>
          )}

          {/* Success */}
          {success && (
            <div style={{ backgroundColor: '#dcfce7', border: '1px solid #bbf7d0', borderRadius: '0.5rem', padding: '1rem', marginBottom: '1.5rem', color: '#15803d', fontSize: '0.875rem' }}>
              <strong>Success!</strong> {success}
            </div>
          )}

          {/* Mode Tabs */}
          <div style={{ display: 'flex', gap: '0.5rem', backgroundColor: '#f0fdf4', borderRadius: '9999px', padding: '0.35rem', marginBottom: '1.5rem' }}>
            <button
              onClick={() => setMode('login')}
              style={{
                flex: 1,
                padding: '0.6rem',
                borderRadius: '9999px',
                fontWeight: '600',
                border: 'none',
                backgroundColor: mode === 'login' ? '#16a34a' : 'transparent',
                color: mode === 'login' ? 'white' : '#6b7280',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                fontSize: '0.95rem'
              }}
            >
              Login
            </button>
            <button
              onClick={() => setMode('signup')}
              style={{
                flex: 1,
                padding: '0.6rem',
                borderRadius: '9999px',
                fontWeight: '600',
                border: 'none',
                backgroundColor: mode === 'signup' ? '#16a34a' : 'transparent',
                color: mode === 'signup' ? 'white' : '#6b7280',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                fontSize: '0.95rem'
              }}
            >
              Sign Up
            </button>
          </div>

          {/* Form */}
          <form onSubmit={mode === 'login' ? handleLogin : handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Name (Signup) */}
            {mode === 'signup' && (
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                style={{ padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', fontSize: '1rem' }}
              />
            )}

            {/* Email */}
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              style={{ padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', fontSize: '1rem' }}
            />

            {/* Password */}
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              style={{ padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', fontSize: '1rem' }}
            />

            {/* Confirm Password (Signup) */}
            {mode === 'signup' && (
              <input
                type="password"
                value={password2}
                onChange={(e) => setPassword2(e.target.value)}
                placeholder="Confirm Password"
                style={{ padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', fontSize: '1rem' }}
              />
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '0.9rem',
                backgroundColor: loading ? '#86efac' : '#16a34a',
                color: 'white',
                border: 'none',
                borderRadius: '0.75rem',
                fontWeight: '700',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontSize: '1rem',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 12px -2px rgba(22, 163, 74, 0.4)',
                opacity: loading ? 0.7 : 1
              }}
            >
              {loading ? (mode === 'login' ? 'Logging in...' : 'Creating...') : (mode === 'login' ? 'Login' : 'Sign Up')}
            </button>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: '1.5rem 0' }}>
            <div style={{ flex: 1, height: '1px', backgroundColor: '#d1d5db' }}></div>
            <span style={{ color: '#9ca3af', fontSize: '0.875rem' }}>OR</span>
            <div style={{ flex: 1, height: '1px', backgroundColor: '#d1d5db' }}></div>
          </div>

          {/* OAuth Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <button
              onClick={async () => {
                setLoading(true);
                const result = await loginGoogle();
                if (result.success) navigate('/location', { replace: true });
                else setError(result.error);
                setLoading(false);
              }}
              disabled={loading}
              style={{
                padding: '0.9rem',
                border: '2px solid #dcfce7',
                backgroundColor: '#f0fdf4',
                borderRadius: '0.75rem',
                fontWeight: '600',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.5 : 1,
                color: '#16a34a',
                transition: 'all 0.3s ease'
              }}
            >
              Continue with Google
            </button>
            <button
              onClick={async () => {
                setLoading(true);
                const result = await loginApple();
                if (result.success) navigate('/location', { replace: true });
                else setError(result.error);
                setLoading(false);
              }}
              disabled={loading}
              style={{
                padding: '0.9rem',
                border: '2px solid #dcfce7',
                backgroundColor: '#f0fdf4',
                color: '#16a34a',
                borderRadius: '0.75rem',
                fontWeight: '600',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.5 : 1,
                transition: 'all 0.3s ease'
              }}
            >
              Continue with Apple
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginNew;
