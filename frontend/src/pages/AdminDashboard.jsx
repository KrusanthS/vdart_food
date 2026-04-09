import { useState, useEffect } from 'react';
import { getAllUsers, getAllOrders, updateOrderStatus, updateUserRole, deleteUser,
  getRestaurants, createRestaurant, deleteRestaurant, getMenu, createMenuItem, deleteMenuItem } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const TABS = ['📊 Overview', '🍽️ Restaurants', '👤 Users', '📦 Orders'];

const STATUS_ORDER = ['Placed', 'Preparing', 'Out for Delivery', 'Delivered'];

export default function AdminDashboard() {
  const { getIdToken } = useAuth();
  const [activeTab, setActiveTab] = useState(0);

  // Data state
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [menu, setMenu] = useState({});      // { restaurantId: [...items] }
  const [loading, setLoading] = useState(true);
  const [expandedRestaurant, setExpandedRestaurant] = useState(null);

  // Forms
  const [restaurantForm, setRestaurantForm] = useState({ name: '', image: '', location: '', cuisine: '', rating: 4 });
  const [menuForm, setMenuForm] = useState({ name: '', price: '', image: '', description: '', category: 'Main Course' });

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [u, o, r] = await Promise.all([
        getAllUsers(getIdToken),
        getAllOrders(getIdToken),
        getRestaurants()
      ]);
      setUsers(u.data);
      setOrders(o.data);
      setRestaurants(r.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const fetchMenuForRestaurant = async (restaurantId) => {
    if (menu[restaurantId]) return;
    try {
      const { default: axiosCfg } = await import('../services/api');
    } catch {}
    const { getMenu: gm } = await import('../services/api');
    const res = await gm(restaurantId);
    setMenu(m => ({ ...m, [restaurantId]: res.data }));
  };

  const handleOrderStatus = async (orderId, currentStatus) => {
    const idx = STATUS_ORDER.indexOf(currentStatus);
    const nextStatus = STATUS_ORDER[Math.min(idx + 1, STATUS_ORDER.length - 1)];
    try {
      await updateOrderStatus(orderId, nextStatus, getIdToken);
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status: nextStatus } : o));
      toast.success(`Status → ${nextStatus}`);
    } catch { toast.error('Failed to update status'); }
  };

  const handleUserRole = async (userId, role) => {
    try {
      await updateUserRole(userId, role, getIdToken);
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, role } : u));
      toast.success('Role updated');
    } catch { toast.error('Failed'); }
  };

  const handleApproveSeller = async (userId, isApproved) => {
    try {
      const { approveSeller } = await import('../services/api');
      await approveSeller(userId, isApproved, getIdToken);
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, isApproved } : u));
      toast.success(isApproved ? 'Seller license approved' : 'Seller license revoked');
    } catch { toast.error('Failed to update seller approval'); }
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm('Delete this user?')) return;
    try {
      await deleteUser(userId, getIdToken);
      setUsers(prev => prev.filter(u => u._id !== userId));
      toast.success('User deleted');
    } catch { toast.error('Failed'); }
  };

  const handleCreateRestaurant = async (e) => {
    e.preventDefault();
    try {
      const data = { ...restaurantForm, cuisine: restaurantForm.cuisine.split(',').map(c => c.trim()) };
      const res = await createRestaurant(data, getIdToken);
      setRestaurants(prev => [...prev, res.data]);
      setRestaurantForm({ name: '', image: '', location: '', cuisine: '', rating: 4 });
      toast.success('Restaurant added!');
    } catch { toast.error('Failed to add restaurant'); }
  };

  const handleDeleteRestaurant = async (id) => {
    if (!confirm('Delete this restaurant?')) return;
    try {
      const { deleteRestaurant: dr } = await import('../services/api');
      await dr(id, getIdToken);
      setRestaurants(prev => prev.filter(r => r._id !== id));
      toast.success('Deleted');
    } catch { toast.error('Failed'); }
  };

  const handleAddMenuItem = async (e, restaurantId) => {
    e.preventDefault();
    try {
      const { createMenuItem: cm } = await import('../services/api');
      const res = await cm({ ...menuForm, restaurantId, price: parseFloat(menuForm.price) }, getIdToken);
      setMenu(m => ({ ...m, [restaurantId]: [...(m[restaurantId] || []), res.data] }));
      setMenuForm({ name: '', price: '', image: '', description: '', category: 'Main Course' });
      toast.success('Menu item added!');
    } catch { toast.error('Failed'); }
  };

  const handleDeleteMenuItem = async (restaurantId, itemId) => {
    try {
      const { deleteMenuItem: dm } = await import('../services/api');
      await dm(itemId, getIdToken);
      setMenu(m => ({ ...m, [restaurantId]: m[restaurantId].filter(i => i._id !== itemId) }));
      toast.success('Item deleted');
    } catch { toast.error('Failed'); }
  };

  const totalRevenue = orders.filter(o => o.status === 'Delivered').reduce((sum, o) => sum + o.totalPrice, 0);

  if (loading) return <div className="spinner" />;

  return (
    <div className="page container">
      <div className="page-header">
        <h1 className="page-title">Admin Dashboard</h1>
        <button className="btn btn-ghost btn-sm" onClick={fetchAll}>🔄 Refresh</button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 32, background: '#fff', borderRadius: 12, padding: 8, boxShadow: 'var(--shadow-sm)', flexWrap: 'wrap' }}>
        {TABS.map((t, idx) => (
          <button key={t} onClick={() => setActiveTab(idx)} className="btn"
            style={{ background: activeTab === idx ? 'var(--primary)' : 'transparent', color: activeTab === idx ? '#fff' : 'var(--text-mid)', flex: 1, justifyContent: 'center' }}>
            {t}
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === 0 && (
        <div>
          <div className="grid-4" style={{ marginBottom: 40 }}>
            {[
              { label: 'Total Users', value: users.length, icon: '👤', color: '#3b82f6' },
              { label: 'Restaurants', value: restaurants.length, icon: '🍽️', color: 'var(--primary)' },
              { label: 'Total Orders', value: orders.length, icon: '📦', color: '#f59e0b' },
              { label: 'Revenue', value: `₹${totalRevenue}`, icon: '💰', color: '#1db954' },
            ].map(stat => (
              <div key={stat.label} className="card" style={{ padding: 24 }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>{stat.icon}</div>
                <div style={{ fontSize: 32, fontWeight: 800, color: stat.color, marginBottom: 4 }}>{stat.value}</div>
                <div style={{ color: 'var(--text-mid)', fontWeight: 600 }}>{stat.label}</div>
              </div>
            ))}
          </div>

          <h2 style={{ fontWeight: 700, marginBottom: 16, fontSize: 18 }}>Recent Orders</h2>
          <div className="card" style={{ overflow: 'auto' }}>
            <table className="table">
              <thead>
                <tr><th>Customer</th><th>Restaurant</th><th>Total</th><th>Status</th><th>Date</th></tr>
              </thead>
              <tbody>
                {orders.slice(0, 10).map(o => (
                  <tr key={o._id}>
                    <td>{o.userId?.name || '-'}</td>
                    <td>{o.restaurantId?.name || '-'}</td>
                    <td style={{ fontWeight: 700 }}>₹{o.totalPrice}</td>
                    <td><span className={`badge ${o.status === 'Delivered' ? 'badge-green' : o.status === 'Cancelled' ? 'badge-red' : 'badge-yellow'}`}>{o.status}</span></td>
                    <td style={{ color: 'var(--text-mid)', fontSize: 13 }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Restaurants tab */}
      {activeTab === 1 && (
        <div>
          <h2 style={{ fontWeight: 700, marginBottom: 20, fontSize: 18 }}>Add Restaurant</h2>
          <form onSubmit={handleCreateRestaurant} className="card" style={{ padding: 24, marginBottom: 32 }}>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Name</label><input className="input" required value={restaurantForm.name} onChange={e => setRestaurantForm(f => ({ ...f, name: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Location</label><input className="input" required value={restaurantForm.location} onChange={e => setRestaurantForm(f => ({ ...f, location: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Image URL</label><input className="input" value={restaurantForm.image} onChange={e => setRestaurantForm(f => ({ ...f, image: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Cuisines (comma-separated)</label><input className="input" value={restaurantForm.cuisine} onChange={e => setRestaurantForm(f => ({ ...f, cuisine: e.target.value }))} placeholder="Pizza, Indian, Chinese" /></div>
            </div>
            <button type="submit" className="btn btn-primary">+ Add Restaurant</button>
          </form>

          <h2 style={{ fontWeight: 700, marginBottom: 16, fontSize: 18 }}>All Restaurants</h2>
          {restaurants.map(r => (
            <div key={r._id} className="card" style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: 20 }}>
                <img src={r.image} alt={r.name} style={{ width: 64, height: 64, borderRadius: 10, objectFit: 'cover' }}
                  onError={e => { e.target.style.display = 'none'; }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700 }}>{r.name}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-mid)' }}>📍 {r.location} · ⭐ {r.rating}</div>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={async () => {
                  const newExpanded = expandedRestaurant === r._id ? null : r._id;
                  setExpandedRestaurant(newExpanded);
                  if (newExpanded) await fetchMenuForRestaurant(r._id);
                }}>
                  {expandedRestaurant === r._id ? '▲ Menu' : '▼ Menu'}
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDeleteRestaurant(r._id)}>Delete</button>
              </div>

              {expandedRestaurant === r._id && (
                <div style={{ padding: '24px', borderTop: '1px solid var(--border)', background: '#F9FAFB' }}>
                  <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
                    {/* Left: Detailed Info */}
                    <div style={{ flex: 1, minWidth: 280 }}>
                      <h4 style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-light)', textTransform: 'uppercase', marginBottom: 16 }}>Restaurant Profile</h4>
                      <img src={r.image} alt={r.name} style={{ width: '100%', height: 160, borderRadius: 12, objectFit: 'cover', marginBottom: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                      <div style={{ display: 'grid', gap: 12 }}>
                        <div><span style={{ color: 'var(--text-light)', fontSize: 12 }}>Description</span><div style={{ fontSize: 14, lineHeight: 1.5, color: 'var(--text-mid)' }}>{r.description}</div></div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                          <div><span style={{ color: 'var(--text-light)', fontSize: 12 }}>Phone</span><div style={{ fontWeight: 600, fontSize: 14 }}>{r.phone}</div></div>
                          <div><span style={{ color: 'var(--text-light)', fontSize: 12 }}>Hours</span><div style={{ fontWeight: 600, fontSize: 14 }}>{r.openingHours}</div></div>
                        </div>
                        <div><span style={{ color: 'var(--text-light)', fontSize: 12 }}>Location</span><div style={{ fontWeight: 600, fontSize: 14 }}>{r.location}</div></div>
                        <div><span style={{ color: 'var(--text-light)', fontSize: 12 }}>Cuisine</span><div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 4 }}>{r.cuisine?.map(c => <span key={c} className="badge badge-red" style={{ fontSize: 10 }}>{c}</span>)}</div></div>
                        <div><span style={{ color: 'var(--text-light)', fontSize: 12 }}>Rating</span><div style={{ fontSize: 18, color: '#f59e0b', fontWeight: 800 }}>⭐ {r.rating}</div></div>
                      </div>
                    </div>
                    
                    {/* Right: Menu Management */}
                    <div style={{ flex: 2, minWidth: 320 }}>
                      <div className="flex-between" style={{ marginBottom: 16 }}>
                        <h4 style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-light)', textTransform: 'uppercase' }}>Menu Items ({menu[r._id]?.length || 0})</h4>
                      </div>
                      <div style={{ display: 'grid', gap: 10, maxHeight: 300, overflowY: 'auto', paddingRight: 8 }}>
                        {(menu[r._id] || []).map(item => (
                          <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: '#fff', border: '1px solid #eee', borderRadius: 8 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                {item.image && <img src={item.image} style={{ width: 32, height: 32, borderRadius: 4, objectFit: 'cover' }} />}
                                <span style={{ fontWeight: 500, fontSize: 14 }}>{item.name} <span style={{ color: 'var(--primary)', fontWeight: 700, marginLeft: 8 }}>₹{item.price}</span></span>
                            </div>
                            <button className="btn btn-ghost btn-sm" style={{ color: '#ff4d4f' }} onClick={() => handleDeleteMenuItem(r._id, item._id)}>🗑️</button>
                          </div>
                        ))}
                      </div>
                      <form onSubmit={e => handleAddMenuItem(e, r._id)} style={{ marginTop: 20, padding: 16, background: '#fff', border: '1px dashed #ddd', borderRadius: 12 }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
                          <input className="input" placeholder="Item name" required value={menuForm.name} onChange={e => setMenuForm(f => ({ ...f, name: e.target.value }))} />
                          <input className="input" placeholder="Price" required type="number" value={menuForm.price} onChange={e => setMenuForm(f => ({ ...f, price: e.target.value }))} />
                        </div>
                        <input className="input" style={{ marginBottom: 12 }} placeholder="Image URL" value={menuForm.image} onChange={e => setMenuForm(f => ({ ...f, image: e.target.value }))} />
                        <button type="submit" className="btn btn-primary btn-sm" style={{ width: '100%', justifyContent: 'center' }}>+ Add to Menu</button>
                      </form>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {activeTab === 2 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
          {/* Section Helper */}
          {[
            { title: '🛡️ System Administrators', type: 'admin', data: users.filter(u => u.role === 'admin') },
            { 
              title: '🏪 Restaurant Sellers', 
              type: 'seller', 
              data: users.filter(u => u.role === 'seller').sort((a, b) => (a.isApproved === b.isApproved ? 0 : a.isApproved ? 1 : -1)) 
            },
            { title: '👤 Customers', type: 'user', data: users.filter(u => u.role === 'user' || (u.role !== 'admin' && u.role !== 'seller')) }
          ].map(section => (
            <div key={section.title}>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-dark)', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                {section.title}
                <span style={{ fontSize: 13, background: 'var(--border)', color: 'var(--text-mid)', padding: '2px 10px', borderRadius: 20 }}>{section.data.length}</span>
              </h3>
              {section.data.length === 0 ? (
                <div style={{ padding: 20, background: '#f9f9f9', borderRadius: 12, border: '1px dashed #ddd', color: '#999', textAlign: 'center' }}>No users found in this category</div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
                  {section.data.map(u => (
                    <div key={u._id} className="card" style={{ padding: 20, border: section.type === 'seller' && !u.isApproved ? '2px solid #FF4D4D15' : '1px solid var(--border)', background: section.type === 'seller' && !u.isApproved ? '#FFF5F5' : '#fff' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 15, marginBottom: 20 }}>
                        <div style={{ position: 'relative' }}>
                          <img src={u.photo || `https://ui-avatars.com/api/?name=${u.name}&background=random`} alt="" 
                            style={{ width: 60, height: 60, borderRadius: '50%', objectFit: 'cover', border: '3px solid #fff', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }} />
                          {u.isApproved && u.role === 'seller' && (
                            <span title="Licensed Seller" style={{ position: 'absolute', bottom: 0, right: 0, background: '#1db954', color: '#fff', borderRadius: '50%', width: 20, height: 20, display: 'flex', alignItems: 'center', justifyCenter: 'center', fontSize: 10, border: '2px solid #fff' }}>✓</span>
                          )}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 2 }}>{u.name}</div>
                          <div style={{ fontSize: 13, color: 'var(--text-mid)', wordBreak: 'break-all' }}>{u.email}</div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <div className="flex-between">
                          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-light)', textTransform: 'uppercase' }}>Role</span>
                          <select value={u.role} onChange={e => handleUserRole(u._id, e.target.value)}
                            style={{ border: '1.5px solid var(--border)', borderRadius: 8, padding: '6px 10px', fontSize: 13, background: '#fff', cursor: 'pointer', fontWeight: 600 }}>
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                            <option value="seller">Seller</option>
                            <option value="delivery">Delivery</option>
                          </select>
                        </div>

                        {u.role === 'seller' && (
                          <div className="flex-between">
                            <span style={{ fontSize: 12, fontWeight: 700, color: !u.isApproved ? '#FF4D4D' : 'var(--text-light)', textTransform: 'uppercase' }}>
                              {!u.isApproved ? '⚠️ Pending Approval' : 'Approved'}
                            </span>
                            <button
                              onClick={() => handleApproveSeller(u._id, !u.isApproved)}
                              className={`btn btn-sm ${u.isApproved ? 'btn-danger' : 'btn-primary'}`}
                              style={{ borderRadius: 8, padding: '6px 12px', minWidth: 120, justifyContent: 'center' }}
                            >
                              {u.isApproved ? 'Revoke License' : 'Approve License'}
                            </button>
                          </div>
                        )}
                        
                        <div style={{ borderTop: '1px solid var(--border)', marginTop: 8, paddingTop: 16, display: 'flex', justifyContent: 'flex-end' }}>
                          <button className="btn btn-ghost btn-sm" style={{ color: '#ff4d4f', fontSize: 12 }} onClick={() => handleDeleteUser(u._id)}>
                            🗑️ Remove User
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Orders tab */}
      {activeTab === 3 && (
        <div className="card" style={{ overflow: 'auto' }}>
          <table className="table">
            <thead><tr><th>Order ID</th><th>Customer</th><th>Restaurant</th><th>Total</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {orders.map(o => (
                <tr key={o._id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 12 }}>#{o._id.slice(-6)}</td>
                  <td>{o.userId?.name || '-'}</td>
                  <td>{o.restaurantId?.name || '-'}</td>
                  <td style={{ fontWeight: 700 }}>₹{o.totalPrice}</td>
                  <td><span className={`badge ${o.status === 'Delivered' ? 'badge-green' : o.status === 'Cancelled' ? 'badge-red' : 'badge-yellow'}`}>{o.status}</span></td>
                  <td>
                    {o.status !== 'Delivered' && o.status !== 'Cancelled' && (
                      <button className="btn btn-primary btn-sm" onClick={() => handleOrderStatus(o._id, o.status)}>
                        Next →
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
