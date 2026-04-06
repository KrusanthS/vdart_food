import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

export default function Cart() {
  const { cart, totalPrice, removeItem, updateQty, clearCart } = useCart();
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="page container">
        <div className="empty-state">
          <div className="empty-state-icon">🛒</div>
          <h3>Your cart is empty</h3>
          <p>Add some delicious items from a restaurant!</p>
          <button className="btn btn-primary" onClick={() => navigate('/')}>Browse Restaurants</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page container">
      <div className="page-header">
        <h1 className="page-title">Your Cart</h1>
        <button className="btn btn-ghost btn-sm" style={{ color: 'var(--primary)' }} onClick={clearCart}>
          Clear All
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 32 }}>
        {/* Items */}
        <div>
          {cart.map(item => (
            <div key={item._id} style={{
              background: '#fff', borderRadius: 16, padding: 20, marginBottom: 16,
              display: 'flex', gap: 16, boxShadow: 'var(--shadow-sm)'
            }}>
              {item.image && (
                <img src={item.image} alt={item.name}
                  style={{ width: 80, height: 80, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
                  onError={e => { e.target.style.display = 'none'; }} />
              )}
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{item.name}</div>
                <div style={{ color: 'var(--primary)', fontWeight: 700, fontSize: 16, marginBottom: 12 }}>
                  ₹{item.price}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button className="btn btn-outline btn-sm" onClick={() => updateQty(item._id, item.quantity - 1)}>−</button>
                  <span style={{ fontWeight: 700, fontSize: 16, minWidth: 24, textAlign: 'center' }}>{item.quantity}</span>
                  <button className="btn btn-primary btn-sm" onClick={() => updateQty(item._id, item.quantity + 1)}>+</button>
                  <button className="btn btn-ghost btn-sm" style={{ marginLeft: 'auto', color: '#999' }} onClick={() => removeItem(item._id)}>
                    🗑
                  </button>
                </div>
              </div>
              <div style={{ fontWeight: 700, fontSize: 18, color: 'var(--text-dark)', minWidth: 64, textAlign: 'right' }}>
                ₹{item.price * item.quantity}
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div style={{ position: 'sticky', top: 80, height: 'fit-content' }}>
          <div className="card" style={{ padding: 24 }}>
            <h2 style={{ fontWeight: 700, fontSize: 18, marginBottom: 20 }}>Order Summary</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
              <div className="flex-between" style={{ fontSize: 14 }}>
                <span style={{ color: 'var(--text-mid)' }}>Subtotal</span>
                <span>₹{totalPrice}</span>
              </div>
              <div className="flex-between" style={{ fontSize: 14 }}>
                <span style={{ color: 'var(--text-mid)' }}>Delivery Fee</span>
                <span style={{ color: '#1db954', fontWeight: 600 }}>FREE</span>
              </div>
              <div className="flex-between" style={{ fontSize: 14 }}>
                <span style={{ color: 'var(--text-mid)' }}>Taxes (5%)</span>
                <span>₹{Math.round(totalPrice * 0.05)}</span>
              </div>
              <div style={{ borderTop: '1px dashed var(--border)', paddingTop: 12 }} className="flex-between">
                <span style={{ fontWeight: 700, fontSize: 18 }}>Total</span>
                <span style={{ fontWeight: 800, fontSize: 20, color: 'var(--primary)' }}>
                  ₹{totalPrice + Math.round(totalPrice * 0.05)}
                </span>
              </div>
            </div>
            <button className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={() => navigate('/checkout')}>
              Proceed to Checkout →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
