import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getRestaurantById, getMenu, getReviews, submitReview } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function RestaurantDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem, cart, restaurantId } = useCart();
  const { user, dbUser, getIdToken } = useAuth();

  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const [rRes, mRes, revRes] = await Promise.all([
          getRestaurantById(id),
          getMenu(id),
          getReviews(id)
        ]);
        setRestaurant(rRes.data);
        setMenu(mRes.data);
        setReviews(revRes.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, [id]);

  const categories = ['All', ...new Set(menu.map(m => m.category))];

  const filteredMenu = activeCategory === 'All' ? menu : menu.filter(m => m.category === activeCategory);

  const handleAddToCart = (item) => {
    if (restaurantId && restaurantId !== id) {
      toast.error('Clear your cart first — items from one restaurant only!');
      return;
    }
    addItem({ ...item, restaurantId: id });
    toast.success(`${item.name} added to cart!`);
  };

  const handleBuyNow = (item) => {
    if (restaurantId && restaurantId !== id) {
      toast.error('Clear your cart first — items from one restaurant only!');
      return;
    }
    addItem({ ...item, restaurantId: id });
    navigate('/checkout');
  };

  const getItemQty = (itemId) => {
    const found = cart.find(c => c._id === itemId);
    return found ? found.quantity : 0;
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    setSubmittingReview(true);
    try {
      await submitReview({ ...reviewForm, restaurantId: id, userId: dbUser._id }, getIdToken);
      const res = await getReviews(id);
      setReviews(res.data);
      setReviewForm({ rating: 5, comment: '' });
      toast.success('Review posted!');
    } catch (err) { toast.error('Failed to post review'); }
    finally { setSubmittingReview(false); }
  };

  if (loading) return <div className="spinner" />;
  if (!restaurant) return <div className="empty-state"><div className="empty-state-icon">🍽️</div><h3>Restaurant not found</h3></div>;

  return (
    <div className="page">
      {/* Restaurant Hero */}
      <div style={{ position: 'relative', height: 300, overflow: 'hidden' }}>
        <img src={restaurant.image} alt={restaurant.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=1200'; }} />
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to top, rgba(0,0,0,.7) 0%, transparent 50%)',
          display: 'flex', alignItems: 'flex-end', padding: '24px 32px'
        }}>
          <div style={{ color: '#fff', maxWidth: 800 }}>
            <h1 style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 800, fontSize: 36, marginBottom: 8 }}>
              {restaurant.name}
            </h1>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 12 }}>
              <span className="badge badge-green" style={{ fontSize: 13, padding: '4px 12px' }}>⭐ {parseFloat(restaurant.rating).toFixed(1)}</span>
              <span style={{ fontSize: 15, fontWeight: 500 }}>📍 {restaurant.location}</span>
            </div>
            <p style={{ opacity: .9, fontSize: 16, lineHeight: 1.6, marginBottom: 16, color: '#f0f0f0' }}>{restaurant.description}</p>
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ background: 'rgba(255,255,255,.15)', padding: '6px 14px', borderRadius: 12, fontSize: 13, border: '1px solid rgba(255,255,255,0.2)' }}>
                📞 {restaurant.phone}
              </div>
              <div style={{ background: 'rgba(255,255,255,.15)', padding: '6px 14px', borderRadius: 12, fontSize: 13, border: '1px solid rgba(255,255,255,0.2)' }}>
                🕒 {restaurant.openingHours}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ marginTop: 32 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 32 }}>
          {/* Menu */}
          <div>
            {/* Category filter */}
            <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
              {categories.map(c => (
                <button key={c} className={`tag ${activeCategory === c ? 'active' : ''}`} onClick={() => setActiveCategory(c)}>{c}</button>
              ))}
            </div>

            <h2 className="section-title" style={{ marginBottom: 20 }}>Menu</h2>
            {filteredMenu.length === 0 ? (
              <p style={{ color: 'var(--text-mid)' }}>No items in this category.</p>
            ) : filteredMenu.map(item => (
              <div key={item._id} className="food-card">
                <img src={item.image} alt={item.name} className="food-card-img"
                  onError={e => { e.target.src = 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=200'; }} />
                <div className="food-card-info">
                  <div className="food-card-name">{item.name}</div>
                  {item.category !== 'General' && (
                    <span className="badge badge-yellow" style={{ fontSize: 11, marginBottom: 4 }}>{item.category}</span>
                  )}
                  <div className="food-card-desc">{item.description}</div>
                  <div className="flex-between">
                    <span className="food-card-price">₹{item.price}</span>
                    <div className="food-card-actions">
                      {getItemQty(item._id) > 0 ? (
                        <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: 14 }}>
                          ×{getItemQty(item._id)} in cart
                        </span>
                      ) : null}
                      <button className="btn btn-primary btn-sm" onClick={() => handleAddToCart(item)}>
                        + Add
                      </button>
                      <button className="btn btn-outline btn-sm" style={{ marginLeft: 8 }} onClick={() => handleBuyNow(item)}>
                        Buy Now
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Reviews */}
            <div style={{ marginTop: 40 }}>
              <h2 className="section-title" style={{ marginBottom: 20 }}>Reviews</h2>
              {/* Submit review */}
              {user ? (
                <form onSubmit={handleReviewSubmit} style={{ background: '#fff', borderRadius: 16, padding: 20, marginBottom: 24, boxShadow: 'var(--shadow-sm)' }}>
                  <div className="form-group">
                    <label className="form-label">Rating</label>
                    <select className="input" style={{ width: 'auto' }} value={reviewForm.rating} onChange={e => setReviewForm(v => ({ ...v, rating: parseInt(e.target.value) }))}>
                      {[5,4,3,2,1].map(n => <option key={n} value={n}>{'⭐'.repeat(n)} {n}/5</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Your Review</label>
                    <textarea className="input" rows={3} placeholder="Share your experience..."
                      value={reviewForm.comment} onChange={e => setReviewForm(v => ({ ...v, comment: e.target.value }))} />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={submittingReview}>
                    {submittingReview ? 'Posting...' : 'Post Review'}
                  </button>
                </form>
              ) : (
                <div style={{ background: '#fff8f8', border: '1px dashed var(--primary)', borderRadius: 12, padding: 16, marginBottom: 20, textAlign: 'center' }}>
                  <button className="btn btn-primary btn-sm" onClick={() => navigate('/login')}>Sign in to write a review</button>
                </div>
              )}
              {reviews.length === 0 ? (
                <p style={{ color: 'var(--text-mid)' }}>No reviews yet. Be the first!</p>
              ) : reviews.map(r => (
                <div key={r._id} style={{ background: '#fff', borderRadius: 12, padding: 16, marginBottom: 12, boxShadow: 'var(--shadow-sm)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    {r.userId?.photo && <img src={r.userId.photo} alt="" style={{ width: 32, height: 32, borderRadius: '50%' }} />}
                    <span style={{ fontWeight: 600 }}>{r.userId?.name || 'User'}</span>
                    <span className="badge badge-yellow">{'⭐'.repeat(r.rating)}</span>
                    <span style={{ fontSize: 12, color: 'var(--text-light)', marginLeft: 'auto' }}>
                      {new Date(r.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p style={{ fontSize: 14, color: 'var(--text-mid)' }}>{r.comment}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Sticky Cart Preview */}
          <div style={{ position: 'sticky', top: 80, height: 'fit-content' }}>
            <div className="card" style={{ padding: 20 }}>
              <h3 style={{ fontWeight: 700, marginBottom: 16 }}>🛒 Your Order</h3>
              {cart.length === 0 ? (
                <p style={{ color: 'var(--text-mid)', fontSize: 14, textAlign: 'center', padding: '20px 0' }}>No items yet</p>
              ) : (
                <>
                  {cart.map(item => (
                    <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 14 }}>
                      <span>{item.name} ×{item.quantity}</span>
                      <span style={{ fontWeight: 600 }}>₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                  <div style={{ borderTop: '1px solid var(--border)', marginTop: 12, paddingTop: 12 }}>
                    <div className="flex-between" style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>
                      <span>Total</span>
                      <span style={{ color: 'var(--primary)' }}>
                        ₹{cart.reduce((sum, i) => sum + i.price * i.quantity, 0)}
                      </span>
                    </div>
                    <button className="btn btn-primary" style={{ width: '100%', marginBottom: 8 }} onClick={() => navigate('/cart')}>
                      Go to Cart →
                    </button>
                    <button className="btn btn-outline" style={{ width: '100%' }} onClick={() => navigate('/checkout')}>
                      Buy Now
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
