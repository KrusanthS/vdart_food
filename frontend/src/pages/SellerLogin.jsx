import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { sellerLogin } from '../services/api';

export default function SellerLogin() {
  const [email, setEmail] = useState('seller@vdartfood.com');
  const [password, setPassword] = useState('Seller@123');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('sellerToken');
    if (token) navigate('/seller/dashboard');
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await sellerLogin(email, password);
      localStorage.setItem('sellerToken', res.data.token);
      localStorage.setItem('sellerUser', JSON.stringify(res.data.user));
      toast.success(`Welcome back, ${res.data.user.name}! 🎉`);
      navigate('/seller/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Check credentials.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: 'linear-gradient(135deg, #1A1A2E 0%, #16213E 50%, #0F3460 100%)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Animated background bubbles */}
      <div style={{
        position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none'
      }}>
        {[...Array(6)].map((_, i) => (
          <div key={i} style={{
            position: 'absolute',
            borderRadius: '50%',
            background: 'rgba(255, 77, 77, 0.08)',
            width: `${120 + i * 60}px`,
            height: `${120 + i * 60}px`,
            left: `${[10, 70, 20, 80, 40, 90][i]}%`,
            top: `${[20, 10, 70, 60, 40, 80][i]}%`,
            transform: 'translate(-50%,-50%)',
            animation: `float ${4 + i}s ease-in-out infinite alternate`
          }} />
        ))}
      </div>

      <style>{`
        @keyframes float { from { transform: translate(-50%,-50%) scale(1); } to { transform: translate(-50%,-50%) scale(1.15); } }
        @keyframes slideUp { from { opacity:0; transform:translateY(30px); } to { opacity:1; transform:translateY(0); } }
      `}</style>

      {/* Left branding panel */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '60px 40px', color: '#fff'
      }} className="seller-left-panel">
        <div style={{ fontSize: 56, marginBottom: 16 }}>🍽️</div>
        <div style={{
          fontFamily: 'Poppins, sans-serif', fontSize: 36, fontWeight: 800,
          color: '#FF4D4D', marginBottom: 8, letterSpacing: '-1px'
        }}>
          vdartFood
        </div>
        <div style={{
          fontSize: 18, fontWeight: 600, color: 'rgba(255,255,255,0.9)',
          marginBottom: 16, letterSpacing: 2, textTransform: 'uppercase'
        }}>
          Seller Portal
        </div>
        <p style={{
          fontSize: 15, color: 'rgba(255,255,255,0.55)',
          maxWidth: 340, textAlign: 'center', lineHeight: 1.7
        }}>
          Manage your restaurant, menu and orders — all in one place. 
          Real-time dashboard built for food entrepreneurs.
        </p>

        <div style={{ marginTop: 48, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[
            { icon: '📊', text: 'Live sales analytics & charts' },
            { icon: '🍕', text: 'Easy menu management' },
            { icon: '📦', text: 'Real-time order tracking' },
            { icon: '⭐', text: 'Customer reviews & insights' },
          ].map(item => (
            <div key={item.text} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              color: 'rgba(255,255,255,0.7)', fontSize: 14
            }}>
              <span style={{ fontSize: 20 }}>{item.icon}</span>
              <span>{item.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right login form */}
      <div style={{
        width: 480, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '40px 32px', background: 'rgba(255,255,255,0.03)',
        borderLeft: '1px solid rgba(255,255,255,0.08)',
        backdropFilter: 'blur(20px)'
      }}>
        <div style={{
          width: '100%', animation: 'slideUp 0.5s ease'
        }}>
          {/* Card */}
          <div style={{
            background: '#fff', borderRadius: 24, padding: '48px 40px',
            boxShadow: '0 32px 80px rgba(0,0,0,0.4)'
          }}>
            <div style={{ textAlign: 'center', marginBottom: 36 }}>
              <div style={{
                width: 64, height: 64, borderRadius: 18,
                background: 'linear-gradient(135deg, #FF4D4D, #FF8080)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 28, margin: '0 auto 16px', boxShadow: '0 8px 24px rgba(255,77,77,0.4)'
              }}>🏪</div>
              <h1 style={{
                fontFamily: 'Poppins, sans-serif', fontSize: 26, fontWeight: 800,
                color: '#1A1A2E', marginBottom: 6
              }}>Seller Sign In</h1>
              <p style={{ fontSize: 14, color: '#6B7280' }}>
                Access your restaurant dashboard
              </p>
            </div>

            {/* Demo credentials hint */}
            <div style={{
              background: 'linear-gradient(135deg, #FFF8E1, #FFFBF0)',
              border: '1px solid #FDE68A', borderRadius: 12, padding: '12px 16px',
              marginBottom: 28, display: 'flex', alignItems: 'flex-start', gap: 10
            }}>
              <span style={{ fontSize: 18, flexShrink: 0 }}>💡</span>
              <div style={{ fontSize: 12, color: '#92400E', lineHeight: 1.6 }}>
                <strong>Demo Credentials Pre-filled:</strong><br />
                Email: seller@vdartfood.com &nbsp;|&nbsp; Password: Seller@123
              </div>
            </div>

            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label className="form-label" style={{ color: '#374151' }}>
                  📧 Email Address
                </label>
                <input
                  type="email"
                  className="input"
                  placeholder="seller@vdartfood.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  style={{ fontSize: 15 }}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 28 }}>
                <label className="form-label" style={{ color: '#374151' }}>
                  🔑 Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPass ? 'text' : 'password'}
                    className="input"
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    style={{ fontSize: 15, paddingRight: 44 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(p => !p)}
                    style={{
                      position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer',
                      fontSize: 18, color: '#9CA3AF'
                    }}
                  >{showPass ? '🙈' : '👁️'}</button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{
                  width: '100%', padding: '15px', fontSize: 16, fontWeight: 700,
                  borderRadius: 12, justifyContent: 'center',
                  background: loading ? '#ccc' : 'linear-gradient(135deg, #FF4D4D, #FF6B6B)',
                  boxShadow: loading ? 'none' : '0 8px 24px rgba(255,77,77,0.4)',
                  transition: 'all 0.3s', cursor: loading ? 'not-allowed' : 'pointer'
                }}
              >
                {loading ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                    <span style={{
                      width: 18, height: 18, border: '3px solid rgba(255,255,255,0.3)',
                      borderTopColor: '#fff', borderRadius: '50%',
                      animation: 'spin 0.7s linear infinite', display: 'inline-block'
                    }} />
                    Signing in...
                  </span>
                ) : '🚀 Sign In to Dashboard'}
              </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: 24 }}>
              <Link to="/" style={{ fontSize: 13, color: '#9CA3AF', textDecoration: 'none' }}>
                ← Back to vdartFood home
              </Link>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>
            Want to partner with us? <Link to="/seller/register" style={{ color: '#FF4D4D', fontWeight: 600 }}>Register your shop</Link>
          </div>

          <p style={{ textAlign: 'center', marginTop: 12, fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>
            Not a seller? <Link to="/login" style={{ color: 'rgba(255,77,77,0.7)' }}>Customer Login</Link>
          </p>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .seller-left-panel { display: none !important; }
        }
      `}</style>
    </div>
  );
}
