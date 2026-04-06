import { useNavigate } from 'react-router-dom';

const STATUS_COLORS = {
  'Placed':           'badge-blue',
  'Preparing':        'badge-yellow',
  'Out for Delivery': 'badge-yellow',
  'Delivered':        'badge-green',
  'Cancelled':        'badge-red',
};

const STEPS = ['Placed', 'Preparing', 'Out for Delivery', 'Delivered'];

export default function OrderTracker({ order }) {
  const navigate = useNavigate();
  const currentStep = STEPS.indexOf(order.status);

  return (
    <div className="card" style={{ padding: 24, marginBottom: 20 }}>
      <div className="flex-between" style={{ marginBottom: 12 }}>
        <div>
          <p style={{ fontWeight: 700, fontSize: 15 }}>
            {order.restaurantId?.name || 'Restaurant'}
          </p>
          <p style={{ fontSize: 13, color: 'var(--text-mid)' }}>
            {new Date(order.createdAt).toLocaleString()} · ₹{order.totalPrice}
          </p>
        </div>
        <span className={`badge ${STATUS_COLORS[order.status] || 'badge-blue'}`}>
          {order.status}
        </span>
      </div>

      {/* Tracker */}
      {order.status !== 'Cancelled' && (
        <div className="order-tracker">
          {STEPS.map((step, idx) => (
            <div key={step} style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, minWidth: 56 }}>
                <div className={`tracker-dot ${idx < currentStep ? 'done' : idx === currentStep ? 'active' : ''}`}>
                  {idx < currentStep ? '✓' : idx + 1}
                </div>
                <span className="tracker-label">{step}</span>
              </div>
              {idx < STEPS.length - 1 && (
                <div className={`tracker-line ${idx < currentStep ? 'done' : ''}`} />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Items */}
      <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
        {order.items?.map((item, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
            <span>{item.menuId?.name || 'Item'} × {item.quantity}</span>
            <span style={{ fontWeight: 600 }}>₹{item.price * item.quantity}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
