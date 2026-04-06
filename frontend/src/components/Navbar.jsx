import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, dbUser, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">
        zomato<span>.</span>
      </Link>

      <div className="navbar-links">
        <Link to="/" className="btn btn-ghost btn-sm">Home</Link>

        {user ? (
          <>
            <Link to="/orders" className="btn btn-ghost btn-sm">My Orders</Link>
            {dbUser?.role === 'admin' && (
              <Link to="/admin" className="btn btn-ghost btn-sm">Admin</Link>
            )}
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
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 8 }}>
              {user.photoURL && (
                <img src={user.photoURL} alt="avatar"
                  style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover' }} />
              )}
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-mid)' }}>
                {user.displayName?.split(' ')[0]}
              </span>
              <button className="btn btn-ghost btn-sm" onClick={logout}>Logout</button>
            </div>
          </>
        ) : (
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/login')}>
            Sign In
          </button>
        )}
      </div>
    </nav>
  );
}
