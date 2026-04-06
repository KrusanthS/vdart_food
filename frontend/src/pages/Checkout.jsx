import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { placeOrder } from '../services/api';
import toast from 'react-hot-toast';

const MOCK_PAYMENT_METHODS = ['💳 Credit/Debit Card', '📱 UPI / Google Pay', '💵 Cash on Delivery'];

export default function Checkout() {
  const { cart, totalPrice, restaurantId, clearCart } = useCart();
  const { dbUser, getIdToken } = useAuth();
  const navigate = useNavigate();

  const [address, setAddress] = useState({ street: '', city: '', state: '', zip: '' });
  const [paymentMethod, setPaymentMethod] = useState(MOCK_PAYMENT_METHODS[0]);
  const [step, setStep] = useState(1); // 1: address, 2: payment, 3: success
  const [placing, setPlacing] = useState(false);

  const taxAmount = Math.round(totalPrice * 0.05);
  const grandTotal = totalPrice + taxAmount;

  const handlePlaceOrder = async () => {
    if (!address.street || !address.city || !address.state) {
      toast.error('Please fill in all address fields');
      return;
    }
    setPlacing(true);
    try {
      const orderData = {
        userId: dbUser._id,
        restaurantId,
        items: cart.map(i => ({ menuId: i._id, quantity: i.quantity, price: i.price })),
        totalPrice: grandTotal,
        address
      };
      await placeOrder(orderData, getIdToken);
      setStep(3);
      clearCart();
    } catch (err) {
      toast.error('Failed to place order. Please try again.');
      console.error(err);
    } finally {
      setPlacing(false);
    }
  };

  if (step === 3) {
    return (
      <div className="page container">
        <div style={{
          maxWidth: 480, margin: '0 auto', textAlign: 'center',
          background: '#fff', borderRadius: 24, padding: '60px 40px',
          boxShadow: 'var(--shadow-lg)'
        }}>
          <div style={{ fontSize: 72, marginBottom: 16 }}>🎉</div>
          <h2 style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 800, fontSize: 28, marginBottom: 8 }}>Order Placed!</h2>
          <p style={{ color: 'var(--text-mid)', marginBottom: 32, fontSize: 16 }}>
            Your order has been placed successfully and is being prepared.
          </p>
          <div style={{ background: '#fff8f8', borderRadius: 12, padding: 16, marginBottom: 32, border: '1px dashed var(--primary)' }}>
            <p style={{ fontWeight: 700, color: 'var(--primary)' }}>Total Paid: ₹{grandTotal}</p>
            <p style={{ fontSize: 13, color: 'var(--text-mid)', marginTop: 4 }}>via {paymentMethod}</p>
          </div>
          <button className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={() => navigate('/orders')}>
            Track My Order →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page container">
      <h1 className="page-title" style={{ marginBottom: 32 }}>Checkout</h1>

      {/* Progress steps */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 40, background: '#fff', borderRadius: 16, padding: 8, boxShadow: 'var(--shadow-sm)' }}>
        {['Delivery Address', 'Payment'].map((label, idx) => (
          <div key={label} style={{
            flex: 1, padding: '12px 0', textAlign: 'center', borderRadius: 12,
            background: step === idx + 1 ? 'var(--primary)' : 'transparent',
            color: step === idx + 1 ? '#fff' : 'var(--text-mid)',
            fontWeight: 600, fontSize: 14, cursor: 'pointer',
            transition: 'all 0.25s'
          }} onClick={() => { if (idx + 1 < step) setStep(idx + 1); }}>
            {idx + 1}. {label}
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 32 }}>
        <div>
          {step === 1 && (
            <div className="card" style={{ padding: 28 }}>
              <h2 style={{ fontWeight: 700, marginBottom: 24 }}>📍 Delivery Address</h2>
              <div className="form-group">
                <label className="form-label">Street Address *</label>
                <input className="input" placeholder="123 Main Street, Apt 4B" value={address.street}
                  onChange={e => setAddress(a => ({ ...a, street: e.target.value }))} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">City *</label>
                  <input className="input" placeholder="Bangalore" value={address.city}
                    onChange={e => setAddress(a => ({ ...a, city: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">State *</label>
                  <input className="input" placeholder="Karnataka" value={address.state}
                    onChange={e => setAddress(a => ({ ...a, state: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">PIN Code</label>
                <input className="input" placeholder="560001" value={address.zip}
                  onChange={e => setAddress(a => ({ ...a, zip: e.target.value }))} />
              </div>
              <button className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 8 }}
                onClick={() => { if (address.street && address.city && address.state) setStep(2); else toast.error('Fill required fields'); }}>
                Continue to Payment →
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="card" style={{ padding: 28 }}>
              <h2 style={{ fontWeight: 700, marginBottom: 24 }}>💳 Payment Method</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 28 }}>
                {MOCK_PAYMENT_METHODS.map(m => (
                  <label key={m} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    background: paymentMethod === m ? '#fff8f8' : '#fafafa',
                    border: `2px solid ${paymentMethod === m ? 'var(--primary)' : 'var(--border)'}`,
                    borderRadius: 12, padding: '14px 18px', cursor: 'pointer',
                    transition: 'all 0.2s', fontWeight: 600
                  }}>
                    <input type="radio" name="payment" value={m} checked={paymentMethod === m}
                      onChange={() => setPaymentMethod(m)} style={{ accentColor: 'var(--primary)' }} />
                    {m}
                  </label>
                ))}
              </div>
              <div style={{ background: '#fafafa', borderRadius: 12, padding: 16, marginBottom: 28 }}>
                <p style={{ fontSize: 13, color: 'var(--text-mid)', textAlign: 'center' }}>
                  🔒 This is a <strong>demo app</strong> — no real payment will be processed.
                </p>
              </div>
              <button className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={handlePlaceOrder} disabled={placing}>
                {placing ? 'Placing Order...' : `Place Order · ₹${grandTotal}`}
              </button>
            </div>
          )}
        </div>

        {/* Cart Summary sidebar */}
        <div style={{ position: 'sticky', top: 80, height: 'fit-content' }}>
          <div className="card" style={{ padding: 24 }}>
            <h2 style={{ fontWeight: 700, fontSize: 17, marginBottom: 16 }}>Bill Details</h2>
            {cart.map(item => (
              <div key={item._id} className="flex-between" style={{ fontSize: 13, marginBottom: 8 }}>
                <span>{item.name} ×{item.quantity}</span>
                <span>₹{item.price * item.quantity}</span>
              </div>
            ))}
            <div style={{ borderTop: '1px dashed var(--border)', marginTop: 12, paddingTop: 12 }}>
              <div className="flex-between" style={{ fontSize: 13, marginBottom: 8 }}>
                <span style={{ color: 'var(--text-mid)' }}>Subtotal</span>
                <span>₹{totalPrice}</span>
              </div>
              <div className="flex-between" style={{ fontSize: 13, marginBottom: 8 }}>
                <span style={{ color: 'var(--text-mid)' }}>Delivery</span>
                <span style={{ color: '#1db954', fontWeight: 600 }}>FREE</span>
              </div>
              <div className="flex-between" style={{ fontSize: 13, marginBottom: 12 }}>
                <span style={{ color: 'var(--text-mid)' }}>Taxes (5%)</span>
                <span>₹{taxAmount}</span>
              </div>
              <div className="flex-between" style={{ fontWeight: 800, fontSize: 18 }}>
                <span>Grand Total</span>
                <span style={{ color: 'var(--primary)' }}>₹{grandTotal}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
