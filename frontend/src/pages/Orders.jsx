import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getUserOrders } from '../services/api';
import OrderTracker from '../components/OrderTracker';

export default function Orders() {
  const { dbUser, getIdToken } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    if (!dbUser?._id) return;
    try {
      const res = await getUserOrders(dbUser._id, getIdToken);
      setOrders(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, [dbUser]);

  // Auto-refresh every 30s for "live" tracking
  useEffect(() => {
    const interval = setInterval(fetchOrders, 30000);
    return () => clearInterval(interval);
  }, [dbUser]);

  return (
    <div className="page container">
      <div className="page-header">
        <h1 className="page-title">My Orders</h1>
        <button className="btn btn-ghost btn-sm" onClick={fetchOrders}>🔄 Refresh</button>
      </div>

      {loading ? (
        <div className="spinner" />
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📦</div>
          <h3>No orders yet</h3>
          <p>Your order history will appear here</p>
          <a href="/" className="btn btn-primary">Order Now</a>
        </div>
      ) : (
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          {orders.map(order => (
            <OrderTracker key={order._id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}
