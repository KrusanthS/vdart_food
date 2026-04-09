import { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, dbUser, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const isAdminPage = location.pathname === '/admin';

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">
        vdartFood<span>.</span>
      </Link>

      <div className="navbar-links">
        {user ? (
          <>
            {!isAdminPage && dbUser?.role !== 'admin' && <Link to="/" className="btn btn-ghost btn-sm">Home</Link>}
            {!isAdminPage && dbUser?.role !== 'admin' && <Link to="/orders" className="btn btn-ghost btn-sm">My Orders</Link>}
            {dbUser?.role === 'admin' && !isAdminPage && (
              <Link to="/admin" className="btn btn-ghost btn-sm">Admin</Link>
            )}
            {!isAdminPage && dbUser?.role !== 'admin' && (
              <Link to="/cart" className="btn btn-outline btn-sm" style={{ position: 'relative' }}>
                🛒 Cart
                {totalItems > 0 && (
                  <span style={{
                    background: 'var(--primary)', color: '#fff',
                    borderRadius: '999px', fontSize: '11px',
                    padding: '1px 6px', marginLeft: 4, fontWeight: 700
                  }}>{totalItems}</span>
                )}
              </Link>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 8 }}>
              {user.photoURL && (
                <img src={user.photoURL} alt="avatar"
                  style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover' }} />
              )}
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-mid)' }}>
                {user.displayName?.split(' ')[0]}
              </span>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowLogoutModal(true)}>Logout</button>
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/login')}>
              Sign In
            </button>
          </div>
        )}
      </div>
      {/* Logout Modal */}
      {showLogoutModal && (
        <div style={{
          position:'fixed', top:0, left:0, right:0, bottom:0, background:'rgba(0,0,0,0.6)', 
          display:'flex', alignItems:'center', justifyContent:'center', zIndex:2000, backdropFilter:'blur(5px)'
        }}>
          <div className="card" style={{ maxWidth:400, width:'90%', padding:40, textAlign:'center', boxShadow:'0 32px 80px rgba(0,0,0,0.4)', borderRadius: 24 }}>
             <div style={{ fontSize:64, marginBottom:20 }}>🚪</div>
             <h2 style={{ fontSize:24, fontWeight:800, color: '#1A1A2E', marginBottom:12 }}>Confirm Logout</h2>
             <p style={{ color:'#6B7280', fontSize:16, lineHeight:1.6, marginBottom:32 }}>
                Are you sure you want to log out from your <span style={{ color:'var(--primary)', fontWeight:700 }}>vdartFood</span> account?
             </p>
             <div style={{ display:'flex', gap:10 }}>
                <button onClick={() => setShowLogoutModal(false)} className="btn btn-ghost" style={{ flex:1, height: 48, justifyContent:'center' }}>Keep Me In</button>
                <button onClick={() => { logout(); setShowLogoutModal(false); }} className="btn btn-primary" style={{ flex:1, height: 48, justifyContent:'center' }}>Yes, Logout</button>
             </div>
          </div>
        </div>
      )}
    </nav>
  );
}
