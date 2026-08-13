import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetMessage, setResetMessage] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signIn(email, password);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e: FormEvent) => {
    e.preventDefault();
    setResetError('');
    setResetMessage('');
    setResetLoading(true);
    try {
      if (!supabase) {
        throw new Error('Supabase not configured');
      }
      const redirectTo = typeof window !== 'undefined' ? `${window.location.origin}/profile` : undefined;
      const { error } = await supabase.auth.resetPasswordForEmail(resetEmail, {
        redirectTo,
      });
      if (error) throw error;
      setResetMessage('Password reset link sent! Check your email.');
      setResetEmail('');
    } catch (err) {
      setResetError(err instanceof Error ? err.message : 'Failed to send reset link');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <h1>Login</h1>
      {!showReset ? (
        <>
          <form className="form-card" onSubmit={handleSubmit}>
            <label>
              Email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            {error && <p className="form-error">{error}</p>}
            <button type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
          <p>
            <button
              type="button"
              onClick={() => setShowReset(true)}
              style={{
                background: 'none',
                border: 'none',
                color: '#007bff',
                cursor: 'pointer',
                textDecoration: 'underline',
                padding: 0,
              }}
            >
              Forgot password?
            </button>
          </p>
          <p>
            No account? <Link to="/register">Register</Link>
          </p>
        </>
      ) : (
        <>
          <form className="form-card" onSubmit={handlePasswordReset}>
            <label>
              Email
              <input
                type="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                required
              />
            </label>
            {resetError && <p className="form-error">{resetError}</p>}
            {resetMessage && <p style={{ color: 'green' }}>{resetMessage}</p>}
            <button type="submit" disabled={resetLoading}>
              {resetLoading ? 'Sending...' : 'Send reset link'}
            </button>
          </form>
          <p>
            <button
              type="button"
              onClick={() => setShowReset(false)}
              style={{
                background: 'none',
                border: 'none',
                color: '#007bff',
                cursor: 'pointer',
                textDecoration: 'underline',
                padding: 0,
              }}
            >
              Back to login
            </button>
          </p>
        </>
      )}
    </div>
  );
}
