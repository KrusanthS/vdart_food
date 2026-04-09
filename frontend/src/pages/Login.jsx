import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login({ isAdmin = false }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { user, signInWithGoogle, login, resetPassword, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      if (isAdmin) {
        navigate('/admin');
      } else {
        navigate('/');
      }
    }
  }, [user, loading, navigate, isAdmin]);

  const handleGoogleLogin = async () => {
    try {
      await signInWithGoogle();
      toast.success('Logged in with Google');
    } catch (err) {
      console.error(err);
      toast.error('Google login failed');
    }
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
      toast.success('Logged in successfully');
    } catch (err) {
      console.error(err);
      toast.error('Invalid email or password');
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      toast.error('Please enter your email address first');
      return;
    }
    try {
      await resetPassword(email);
      toast.success('Password reset email sent!');
    } catch (err) {
      console.error(err);
      toast.error('Failed to send reset email');
    }
  };

  const themeColor = isAdmin ? '#3B82F6' : '#FF4D4D';
  const themeBg = isAdmin 
    ? 'linear-gradient(135deg, #3B82F6 0%, #93C5FD 100%)' 
    : 'linear-gradient(135deg, #FF4D4D 0%, #FFB3B3 100%)';

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: themeBg,
      padding: 20
    }}>
      <div style={{
        background: '#fff', borderRadius: 24, padding: '48px 40px',
        textAlign: 'center', width: '100%', maxWidth: 440,
        boxShadow: '0 24px 64px rgba(0,0,0,.16)'
      }}>
        {/* Logo */}
        <div style={{ 
          fontSize: 42, 
          fontWeight: 800, 
          fontFamily: 'Poppins, sans-serif', 
          color: themeColor, 
          marginBottom: 8 
        }}>
          vdartFood<span style={{ color: '#1A1A2E' }}>.</span>
        </div>
        <div style={{
          fontSize: 14,
          fontWeight: 700,
          color: themeColor,
          textTransform: 'uppercase',
          letterSpacing: 2,
          marginBottom: 16
        }}>
          {isAdmin ? '🛡️ Admin Portal' : '👤 Customer Portal'}
        </div>
        <p style={{ color: 'var(--text-mid)', marginBottom: 32, fontSize: 15 }}>
          {isAdmin ? 'System administration access' : 'Your one-stop shop for everything'}
        </p>

        <form onSubmit={handleEmailLogin} style={{ textAlign: 'left', marginBottom: 24 }}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input 
              type="email" 
              className="input" 
              placeholder="name@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group" style={{ marginBottom: 8 }}>
            <label className="form-label">Password</label>
            <input 
              type="password" 
              className="input" 
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>
          <div style={{ textAlign: 'right', marginBottom: 24 }}>
            <button 
              type="button"
              onClick={handleForgotPassword}
              style={{ background: 'none', color: themeColor, fontSize: 13, fontWeight: 600, padding: 0, border: 'none', cursor: 'pointer' }}
            >
              Forgot Password?
            </button>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '14px', background: themeColor }}>
            Sign In to {isAdmin ? 'Admin' : 'Account'}
          </button>
        </form>

        {/* Divider */}
        {!isAdmin && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
              <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
              <span style={{ fontSize: 12, color: 'var(--text-light)', fontWeight: 600 }}>OR</span>
              <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            </div>

            <button
              onClick={handleGoogleLogin}
              style={{
                width: '100%', padding: '14px 0',
                background: '#fff', border: '2px solid var(--border)',
                borderRadius: 12, cursor: 'pointer', fontFamily: 'inherit',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
                fontSize: 15, fontWeight: 600, color: 'var(--text-dark)',
                transition: 'all 0.25s', boxShadow: '0 2px 8px rgba(0,0,0,.06)'
              }}
              onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,.12)'}
              onMouseLeave={e => e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,.06)'}
            >
              <svg width="20" height="20" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </button>
          </>
        )}

        <div style={{ marginTop: 32 }}>
          {isAdmin ? (
            <Link to="/login" style={{ fontSize: 13, color: 'var(--text-mid)', fontWeight: 600 }}>
              ← Not an Admin? Back to Member Login
            </Link>
          ) : (
            <p style={{ fontSize: 13, color: 'var(--text-mid)' }}>
              New to vdartFood? <Link to="/register" style={{ color: themeColor, fontWeight: 700 }}>Create an account</Link>
            </p>
          )}
        </div>

        <p style={{ fontSize: 12, color: 'var(--text-light)', marginTop: 24 }}>
          By continuing, you agree to our Terms of Service & Privacy Policy.
        </p>
      </div>
    </div>
  );
}
