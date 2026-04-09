import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  getSellerProfile, getSellerRestaurant, updateSellerRestaurant,
  getSellerMenu, addSellerMenuItem, updateSellerMenuItem, deleteSellerMenuItem,
  getSellerOrders, updateSellerOrderStatus, getSellerStats
} from '../services/api';

const TABS = ['📊 Overview', '🍽️ Restaurant', '📋 Menu', '📦 Orders'];
const STATUS_FLOW = ['Placed', 'Preparing', 'Out for Delivery', 'Delivered'];

export default function SellerDashboard() {
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);
  const [seller, setSeller] = useState(null);
  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editRest, setEditRest] = useState(null);
  const [menuForm, setMenuForm] = useState({ name:'', price:'', image:'', description:'', category:'Main Course' });
  const [editingItem, setEditingItem] = useState(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('sellerToken');
    if (!token) { navigate('/seller/login'); return; }
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [p, r, m, o, s] = await Promise.all([
        getSellerProfile(), getSellerRestaurant().catch(()=>({data:null})),
        getSellerMenu(), getSellerOrders(), getSellerStats()
      ]);
      setSeller(p.data); 
      setRestaurant(r.data); 
      setMenu(m.data);
      setOrders(o.data); 
      setStats(s.data);

      // Robust initialization of editRest
      const rData = r.data || {};
      setEditRest({ 
        name: rData.name || p.data?.name + "'s Special", 
        image: rData.image || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800', 
        location: rData.location || 'Your City, Street Address', 
        cuisine: rData.cuisine?.join(', ') || 'Multicuisine', 
        rating: rData.rating || 0,
        description: rData.description || 'Welcome to our restaurant! We serve delicious and healthy food made with fresh ingredients.',
        phone: rData.phone || p.data?.phone || '+91 99999 00000',
        openingHours: rData.openingHours || '10:00 AM - 11:00 PM'
      });
      
      if (!r.data) {
        toast.error('Restaurant profile not found. Please complete your profile.', { duration: 6000 });
      } else {
        toast.success('Dashboard data synchronized');
      }
    } catch (err) {
      if (err.response?.status === 401) { handleLogout(); return; }
      toast.error('Failed to load dashboard data');
    }
    setLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('sellerToken');
    localStorage.removeItem('sellerUser');
    navigate('/seller/login');
    toast.success('Logged out successfully');
  };

  const handleUpdateRestaurant = async (e) => {
    e.preventDefault();
    const loadingToast = toast.loading('Updating restaurant...');
    try {
      const data = { ...editRest, cuisine: editRest.cuisine.split(',').map(c=>c.trim()) };
      const res = await updateSellerRestaurant(data);
      setRestaurant(res.data);
      toast.success('Business profile updated!', { id: loadingToast });
    } catch { 
      toast.error('Failed to update profile', { id: loadingToast });
    }
  };

  const handleAddMenu = async (e) => {
    e.preventDefault();
    const loadingToast = toast.loading('Adding menu item...');
    try {
      const data = { ...menuForm, price: parseFloat(menuForm.price) };
      const res = await addSellerMenuItem(data);
      setMenu(prev => [res.data, ...prev]);
      setMenuForm({ name:'', price:'', image:'', description:'', category:'Main Course' });
      toast.success('Item added to menu!', { id: loadingToast });
    } catch { 
      toast.error('Could not add item', { id: loadingToast });
    }
  };

  const handleUpdateMenu = async (e) => {
    e.preventDefault();
    const loadingToast = toast.loading('Applying changes...');
    try {
      const data = { ...menuForm, price: parseFloat(menuForm.price) };
      const res = await updateSellerMenuItem(editingItem, data);
      setMenu(prev => prev.map(i => i._id === editingItem ? res.data : i));
      setEditingItem(null);
      setMenuForm({ name:'', price:'', image:'', description:'', category:'Main Course' });
      toast.success('Item updated successfully!', { id: loadingToast });
    } catch { 
      toast.error('Update failed', { id: loadingToast });
    }
  };

  const handleDeleteMenu = async (id) => {
    if (!confirm('Delete this item?')) return;
    try {
      await deleteSellerMenuItem(id);
      setMenu(prev => prev.filter(i => i._id !== id));
      toast.success('Item removed');
    } catch { toast.error('Failed to delete'); }
  };

  const handleOrderStatus = async (orderId, currentStatus) => {
    const idx = STATUS_FLOW.indexOf(currentStatus);
    if (idx >= STATUS_FLOW.length - 1) return;
    const next = STATUS_FLOW[idx + 1];
    try {
      const res = await updateSellerOrderStatus(orderId, next);
      setOrders(prev => prev.map(o => o._id === orderId ? res.data : o));
      toast.success(`Order advanced to: ${next}`);
    } catch { toast.error('Failed to update order status'); }
  };

  const startEdit = (item) => {
    setEditingItem(item._id);
    setMenuForm({ name: item.name, price: item.price, image: item.image||'', description: item.description||'', category: item.category||'Main Course' });
  };

  if (loading) return <div className="spinner" />;

  const st = stats || {};
  const pendingOrders = orders.filter(o => o.status === 'Placed' || o.status === 'Preparing');

  return (
    <div style={{ minHeight:'100vh', background:'#F0F2F5' }}>
      {/* Seller Navbar */}
      <nav style={{
        background:'linear-gradient(135deg,#1A1A2E,#16213E)', padding:'0 28px', height:64,
        display:'flex', alignItems:'center', justifyContent:'space-between',
        position:'sticky', top:0, zIndex:100, boxShadow:'0 4px 24px rgba(0,0,0,0.3)'
      }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <span style={{ fontSize:24 }}>🏪</span>
          <span style={{ fontFamily:'Poppins,sans-serif', fontSize:20, fontWeight:800, color:'#FF4D4D' }}>
            vdartFood <span style={{ color:'rgba(255,255,255,0.5)', fontWeight:400, fontSize:14 }}>Seller</span>
          </span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:16 }}>
          <span style={{ color:'rgba(255,255,255,0.7)', fontSize:14 }}>
            👋 {seller?.name || 'Seller'}
          </span>
          <button onClick={() => setShowLogoutModal(true)} className="btn btn-sm" style={{ background:'rgba(255,77,77,0.15)', color:'#FF4D4D', border:'1px solid rgba(255,77,77,0.3)' }}>
            Logout
          </button>
        </div>
      </nav>

      <div className="container" style={{ padding:'28px 20px' }}>
        {!seller?.isApproved && (
          <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', padding: '16px', borderRadius: '12px', marginBottom: '24px', color: '#92400E' }}>
            <strong>⚠️ Account Pending Approval:</strong> After admin approval only you have the permission to add the products. You can safely update your shop details in the meantime.
          </div>
        )}

        {/* Tabs */}
        <div style={{ display:'flex', gap:6, marginBottom:28, background:'#fff', borderRadius:14, padding:6, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', flexWrap:'wrap' }}>
          {TABS.map((t,i) => (
            <button key={t} onClick={()=>setTab(i)} className="btn"
              style={{ background:tab===i?'linear-gradient(135deg,#FF4D4D,#FF6B6B)':'transparent', color:tab===i?'#fff':'#6B7280', flex:1, justifyContent:'center', borderRadius:10, fontWeight:tab===i?700:500, boxShadow:tab===i?'0 4px 12px rgba(255,77,77,0.3)':'none', transition:'all 0.25s' }}>
              {t}
              {i===3 && pendingOrders.length > 0 && (
                <span style={{ background:'#FF4D4D', color:'#fff', borderRadius:99, padding:'2px 8px', fontSize:11, fontWeight:700, marginLeft:6 }}>{pendingOrders.length}</span>
              )}
            </button>
          ))}
        </div>

        {/* ═══ OVERVIEW TAB ═══ */}
        {tab === 0 && (
          <div>
            {/* Stats Cards */}
            <div className="grid-4" style={{ marginBottom:32 }}>
              {[
                { label:'Total Revenue', value:`₹${st.totalRevenue||0}`, icon:'💰', color:'#10B981', bg:'linear-gradient(135deg,#ECFDF5,#D1FAE5)', tab:3 },
                { label:'Total Orders', value:st.totalOrders||0, icon:'📦', color:'#F59E0B', bg:'linear-gradient(135deg,#FFFBEB,#FEF3C7)', tab:3 },
                { label:'Menu Items', value:st.menuItems||0, icon:'🍕', color:'#3B82F6', bg:'linear-gradient(135deg,#EFF6FF,#DBEAFE)', tab:2 },
                { label:'Pending Orders', value:st.pendingOrders||0, icon:'⏳', color:'#EF4444', bg:'linear-gradient(135deg,#FEF2F2,#FEE2E2)', tab:3 },
              ].map(s => (
                <div key={s.label} className="card" onClick={() => setTab(s.tab)} style={{ padding:24, background:s.bg, border:'none', cursor:'pointer', transition: 'transform 0.2s' }} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                  <div style={{ fontSize:32, marginBottom:8 }}>{s.icon}</div>
                  <div style={{ fontSize:28, fontWeight:800, color:s.color }}>{s.value}</div>
                  <div style={{ fontSize:13, color:'#6B7280', fontWeight:600, marginTop:4 }}>{s.label}</div>
                </div>
              ))}
            </div>
            {/* Today stats */}
            <div className="grid-2" style={{ marginBottom:32 }}>
              <div className="card" style={{ padding:24 }}>
                <h3 style={{ fontWeight:700, marginBottom:16, fontSize:16, color: '#1A1A2E' }}>📅 Today's Performance</h3>
                <div style={{ display:'flex', gap:32 }}>
                  <div>
                    <div style={{ fontSize:12, textTransform: 'uppercase', color:'#6B7280', fontWeight: 700, marginBottom: 4 }}>Revenue</div>
                    <div style={{ fontSize:28, fontWeight:800, color:'#10B981' }}>₹{st.todayRevenue||0}</div>
                  </div>
                  <div>
                    <div style={{ fontSize:12, textTransform: 'uppercase', color:'#6B7280', fontWeight: 700, marginBottom: 4 }}>New Orders</div>
                    <div style={{ fontSize:28, fontWeight:800, color:'#3B82F6' }}>{st.todayOrders||0}</div>
                  </div>
                </div>
              </div>

              <div className="card" style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 16 }}>
                <img src={restaurant?.image || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=200'} alt="" style={{ width: 80, height: 80, borderRadius: 12, objectFit: 'cover' }} />
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontWeight: 800, fontSize: 16, marginBottom: 4 }}>Your Business</h3>
                  <div style={{ fontSize: 13, color: 'var(--text-mid)', display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span>📍 {restaurant?.location}</span>
                    <span>📞 {restaurant?.phone}</span>
                    <span>🕒 {restaurant?.openingHours}</span>
                  </div>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => setTab(1)}>Edit →</button>
              </div>

              <div className="card" style={{ padding:24, gridColumn: 'span 2' }}>
                <h3 style={{ fontWeight:700, marginBottom:16, fontSize:16, color: '#1A1A2E' }}>📊 Order Health</h3>
                <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
                  {Object.entries(st.statusBreakdown||{}).map(([k,v])=>(
                    <span key={k} className={`badge ${k==='Delivered'?'badge-green':k==='Cancelled'?'badge-red':'badge-yellow'}`} style={{ fontSize:13, padding:'6px 14px', borderRadius: 10 }}>
                      {k}: <strong>{v}</strong>
                    </span>
                  ))}
                  {Object.keys(st.statusBreakdown||{}).length === 0 && <span style={{ color: '#9CA3AF', fontSize: 13 }}>No orders processed yet.</span>}
                </div>
              </div>
            </div>
            {/* 7-day chart */}
            {st.dailyRevenue && st.dailyRevenue.length > 0 && (
              <div className="card" style={{ padding:24 }}>
                <h3 style={{ fontWeight:700, marginBottom:20, fontSize:16 }}>📈 Last 7 Days Revenue</h3>
                <div style={{ display:'flex', alignItems:'flex-end', gap:8, height:160 }}>
                  {st.dailyRevenue.map((d,i) => {
                    const max = Math.max(...st.dailyRevenue.map(x=>x.revenue), 1);
                    const h = Math.max((d.revenue/max)*140, 4);
                    return (
                      <div key={i} style={{ flex:1, textAlign:'center' }}>
                        <div style={{ fontSize:11, fontWeight:700, color:'#374151', marginBottom:4 }}>₹{d.revenue}</div>
                        <div style={{ height:h, background:'linear-gradient(180deg,#FF4D4D,#FF8080)', borderRadius:8, margin:'0 auto', width:'70%', transition:'height 0.5s', minHeight:4 }} />
                        <div style={{ fontSize:10, color:'#9CA3AF', marginTop:6 }}>{d.date.slice(5)}</div>
                        <div style={{ fontSize:10, color:'#6B7280' }}>{d.orders} ord</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ═══ RESTAURANT TAB ═══ */}
        {tab === 1 && editRest && (
          <div className="card" style={{ padding:32, maxWidth:800 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
              <div>
                <h2 style={{ fontWeight:800, fontSize:24, color: '#1A1A2E', marginBottom: 4 }}>🏪 Business Profile</h2>
                <p style={{ color: '#6B7280', fontSize: 14 }}>Manage your shop's public information and contact details.</p>
              </div>
              <span className={`badge ${seller?.isApproved ? 'badge-green' : 'badge-yellow'}`} style={{ fontSize: 12, padding: '8px 16px' }}>
                {seller?.isApproved ? '✓ Licensed Seller' : '⏳ Pending Admin Approval'}
              </span>
            </div>

            {restaurant?.image && (
              <img src={restaurant.image} alt={restaurant.name} style={{ width:'100%', height:240, objectFit:'cover', borderRadius:20, marginBottom:32, boxShadow: '0 8px 24px rgba(0,0,0,0.1)' }}
                onError={e=>{e.target.style.display='none'}} />
            )}
            
            <form onSubmit={handleUpdateRestaurant}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
                <div className="form-group"><label className="form-label">Shop Name</label>
                  <input className="input" required value={editRest.name} onChange={e=>setEditRest(r=>({...r,name:e.target.value}))} /></div>
                <div className="form-group"><label className="form-label">Business Phone</label>
                  <input className="input" required placeholder="+91 XXXXX XXXXX" value={editRest.phone} onChange={e=>setEditRest(r=>({...r,phone:e.target.value}))} /></div>
              </div>

              <div className="form-group"><label className="form-label">Physical Address</label>
                <input className="input" required value={editRest.location} onChange={e=>setEditRest(r=>({...r,location:e.target.value}))} /></div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
                <div className="form-group"><label className="form-label">Operating Hours</label>
                  <input className="input" required placeholder="e.g. 10:00 AM - 11:00 PM" value={editRest.openingHours} onChange={e=>setEditRest(r=>({...r,openingHours:e.target.value}))} /></div>
                <div className="form-group"><label className="form-label">Cuisines (comma-separated)</label>
                  <input className="input" value={editRest.cuisine} onChange={e=>setEditRest(r=>({...r,cuisine:e.target.value}))} /></div>
              </div>

              <div className="form-group"><label className="form-label">Short Description</label>
                <textarea className="input" style={{ height: 100, padding: '12px 16px', resize: 'none' }} value={editRest.description} onChange={e=>setEditRest(r=>({...r,description:e.target.value}))} placeholder="Tell customers about your shop..." /></div>
              
              <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                <button type="submit" className="btn btn-primary" style={{ padding: '12px 28px' }}>💾 Save All Changes</button>
                <button type="button" className="btn btn-ghost" onClick={loadAll}>Reset</button>
              </div>
            </form>
          </div>
        )}

        {/* ═══ MENU TAB ═══ */}
        {tab === 2 && (
          <div>
            <div className="card" style={{ padding:28, marginBottom:28 }}>
              <h3 style={{ fontWeight:700, marginBottom:20, fontSize:16 }}>
                {editingItem ? '✏️ Edit Menu Item' : '➕ Add Menu Item'}
              </h3>
              <form onSubmit={editingItem ? handleUpdateMenu : handleAddMenu}>
                <fieldset disabled={!seller?.isApproved} style={{ border: 'none', padding: 0, margin: 0 }}>
                  <div className="grid-2">
                    <div className="form-group"><label className="form-label">Name</label>
                      <input className="input" required value={menuForm.name} onChange={e=>setMenuForm(f=>({...f,name:e.target.value}))} /></div>
                    <div className="form-group"><label className="form-label">Price (₹)</label>
                      <input className="input" type="number" required value={menuForm.price} onChange={e=>setMenuForm(f=>({...f,price:e.target.value}))} /></div>
                    <div className="form-group"><label className="form-label">Image URL</label>
                      <input className="input" value={menuForm.image} onChange={e=>setMenuForm(f=>({...f,image:e.target.value}))} /></div>
                    <div className="form-group"><label className="form-label">Category</label>
                      <select className="input" value={menuForm.category} onChange={e=>setMenuForm(f=>({...f,category:e.target.value}))}>
                        {['Main Course','Starters','South Indian','North Indian','Chinese','Biryani','Desserts','Beverages','Snacks'].map(c=><option key={c}>{c}</option>)}
                      </select></div>
                  </div>
                  <div className="form-group"><label className="form-label">Description</label>
                    <input className="input" value={menuForm.description} onChange={e=>setMenuForm(f=>({...f,description:e.target.value}))} /></div>
                  <div style={{ display:'flex', gap:10 }}>
                    <button type="submit" className={`btn ${!seller?.isApproved ? 'btn-ghost' : 'btn-primary'}`} disabled={!seller?.isApproved}>
                      {editingItem ? '💾 Update' : '➕ Add Item'}
                    </button>
                    {editingItem && <button type="button" className="btn btn-ghost" onClick={()=>{setEditingItem(null);setMenuForm({name:'',price:'',image:'',description:'',category:'Main Course'});}}>Cancel</button>}
                  </div>
                </fieldset>
              </form>
            </div>
            <h3 style={{ fontWeight:700, marginBottom:16, fontSize:16 }}>📋 Your Menu ({menu.length} items)</h3>
            <div className="grid-2">
              {menu.map(item => (
                <div key={item._id} className="card" style={{ display:'flex', overflow:'hidden' }}>
                  {item.image && <img src={item.image} alt={item.name} style={{ width:110, objectFit:'cover' }} onError={e=>{e.target.style.display='none'}} />}
                  <div style={{ padding:16, flex:1 }}>
                    <div style={{ fontWeight:700, fontSize:15, marginBottom:2 }}>{item.name}</div>
                    <div style={{ fontSize:12, color:'#6B7280', marginBottom:4 }}>{item.category}</div>
                    <div style={{ fontSize:13, color:'#9CA3AF', marginBottom:8, lineHeight:1.4 }}>{item.description?.slice(0,60)}</div>
                    <div style={{ fontWeight:800, color:'#FF4D4D', fontSize:16, marginBottom:10 }}>₹{item.price}</div>
                    {seller?.isApproved && (
                      <div style={{ display:'flex', gap:6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={()=>startEdit(item)}>✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={()=>handleDeleteMenu(item._id)}>🗑️</button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {menu.length === 0 && <div className="empty-state"><div className="empty-state-icon">📋</div><h3>No menu items yet</h3><p>Add items above to get started!</p></div>}
          </div>
        )}

        {/* ═══ ORDERS TAB ═══ */}
        {tab === 3 && (
          <div>
            {pendingOrders.length > 0 && (
              <div style={{ background:'linear-gradient(135deg,#FEF3C7,#FFFBEB)', border:'1px solid #FDE68A', borderRadius:14, padding:'16px 20px', marginBottom:24, display:'flex', alignItems:'center', gap:10 }}>
                <span style={{ fontSize:22 }}>🔔</span>
                <span style={{ fontWeight:700, color:'#92400E' }}>{pendingOrders.length} order{pendingOrders.length > 1 ? 's' : ''} need attention!</span>
              </div>
            )}
            <div className="card" style={{ overflow:'auto' }}>
              <table className="table">
                <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Time</th><th>Action</th></tr></thead>
                <tbody>
                  {orders.map(o => (
                    <tr key={o._id} style={{ background: (o.status==='Placed'||o.status==='Preparing') ? '#FFFBEB' : 'transparent' }}>
                      <td style={{ fontFamily:'monospace', fontSize:12, fontWeight:600 }}>#{o._id.slice(-6)}</td>
                      <td><div style={{ fontWeight:600 }}>{o.userId?.name||'-'}</div><div style={{ fontSize:11, color:'#9CA3AF' }}>{o.userId?.email||''}</div></td>
                      <td style={{ fontSize:13 }}>{o.items?.length||0} items</td>
                      <td style={{ fontWeight:700, color:'#059669' }}>₹{o.totalPrice}</td>
                      <td><span className={`badge ${o.status==='Delivered'?'badge-green':o.status==='Cancelled'?'badge-red':'badge-yellow'}`}>{o.status}</span></td>
                      <td style={{ fontSize:12, color:'#6B7280' }}>{new Date(o.createdAt).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}</td>
                      <td>
                        {o.status !== 'Delivered' && o.status !== 'Cancelled' && (
                          <button className="btn btn-primary btn-sm" onClick={()=>handleOrderStatus(o._id, o.status)}>
                            {o.status==='Placed'?'Start Preparing':'Advance →'}
                          </button>
                        )}
                        {o.status === 'Delivered' && <span style={{ color:'#10B981', fontWeight:600, fontSize:12 }}>✅ Done</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {orders.length === 0 && <div className="empty-state"><div className="empty-state-icon">📦</div><h3>No orders yet</h3><p>Orders will appear here when customers place them.</p></div>}
            </div>
          </div>
        )}
      </div>
      {/* Logout Modal */}
      {showLogoutModal && (
        <div style={{
          position:'fixed', top:0, left:0, right:0, bottom:0, background:'rgba(0,0,0,0.6)', 
          display:'flex', alignItems:'center', justifyContent:'center', zIndex:2000, backdropFilter:'blur(4px)'
        }}>
          <div className="card" style={{ maxWidth:400, width:'90%', padding:32, textAlign:'center', boxShadow:'0 24px 60px rgba(0,0,0,0.4)' }}>
             <div style={{ fontSize:48, marginBottom:16 }}>🚪</div>
             <h2 style={{ fontSize:22, fontWeight:800, marginBottom:12 }}>Confirm Logout</h2>
             <p style={{ color:'#6B7280', fontSize:15, lineHeight:1.6, marginBottom:28 }}>
                Are you sure you want to log out from <span style={{ color:'#FF4D4D', fontWeight:700 }}>vdartFood</span> seller portal?
             </p>
             <div style={{ display:'flex', gap:12 }}>
                <button onClick={() => setShowLogoutModal(false)} className="btn btn-ghost" style={{ flex:1, justifyContent:'center' }}>Cancel</button>
                <button onClick={handleLogout} className="btn btn-primary" style={{ flex:1, justifyContent:'center', background:'#FF4D4D' }}>Log Out</button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}
