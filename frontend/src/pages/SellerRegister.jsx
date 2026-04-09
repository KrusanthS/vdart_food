import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { sellerRegister } from '../services/api';

export default function SellerRegister() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    restaurantName: '',
    restaurantLocation: '',
    restaurantImage: '',
    restaurantCuisine: '',
    description: '',
    openingHours: ''
  });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await sellerRegister(formData);
      // Auto-login logic
      if (res.data.token) {
        localStorage.setItem('sellerToken', res.data.token);
        localStorage.setItem('sellerUser', JSON.stringify(res.data.user));
        toast.success('Registration successful! Welcome to your dashboard.');
        navigate('/seller/dashboard');
      } else {
        toast.success(res.data.message || 'Registration successful! Please login.');
        navigate('/seller/login');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => setFormData(f => ({ ...f, [e.target.name]: e.target.value }));

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: 'linear-gradient(135deg, #1A1A2E 0%, #16213E 50%, #0F3460 100%)',
      position: 'relative',
      overflow: 'hidden',
      padding: '40px 0'
    }}>
      {/* Main Form Container */}
      <div style={{ margin: 'auto', width: '100%', maxWidth: 640, position: 'relative', zIndex: 1, padding: '0 20px' }}>
        <div style={{
          background: '#fff', borderRadius: 24, padding: '40px 48px',
          boxShadow: '0 32px 80px rgba(0,0,0,0.4)'
        }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
             <h1 style={{ fontFamily: 'Poppins, sans-serif', fontSize: 26, fontWeight: 800, color: '#1A1A2E', marginBottom: 6 }}>
               Register Your Shop
             </h1>
             <p style={{ fontSize: 14, color: '#6B7280' }}>
               Partner with vdartFood and grow your business.
             </p>
          </div>

          <form onSubmit={handleRegister}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, color: '#111827', borderBottom: '1px solid #E5E7EB', paddingBottom: 8 }}>Owner Details</h3>
            <div className="grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Full Name</label>
                <input className="input" name="name" required value={formData.name} onChange={handleChange} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Phone</label>
                <input className="input" name="phone" required value={formData.phone} onChange={handleChange} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Email</label>
                <input className="input" type="email" name="email" required value={formData.email} onChange={handleChange} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <input className="input" type={showPass ? 'text' : 'password'} name="password" required value={formData.password} onChange={handleChange} style={{ paddingRight: 40 }} />
                  <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 12, top: 12, background: 'none', border: 'none', cursor: 'pointer' }}>{showPass ? '🙈' : '👁️'}</button>
                </div>
              </div>
            </div>

            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, color: '#111827', borderBottom: '1px solid #E5E7EB', paddingBottom: 8 }}>Shop Details</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Shop Name</label>
                <input className="input" name="restaurantName" required value={formData.restaurantName} onChange={handleChange} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Location / Address</label>
                <input className="input" name="restaurantLocation" required value={formData.restaurantLocation} onChange={handleChange} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Operating Hours</label>
                <input className="input" name="openingHours" placeholder="10:00 AM - 11:00 PM" required value={formData.openingHours} onChange={handleChange} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Cuisines (comma separated)</label>
                <input className="input" name="restaurantCuisine" required placeholder="Pizza, Burgers, Indian" value={formData.restaurantCuisine} onChange={handleChange} />
              </div>
            </div>

            <div className="form-group">
                <label className="form-label">Shop Image URL</label>
                <input className="input" name="restaurantImage" placeholder="https://images.unsplash.com/photo-..." value={formData.restaurantImage} onChange={handleChange} />
                {formData.restaurantImage && (
                  <div style={{ marginTop: 12, borderRadius: 12, overflow: 'hidden', height: 120, border: '2px solid #E5E7EB' }}>
                    <img src={formData.restaurantImage} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                      onError={(e) => { e.target.style.display = 'none'; }} />
                  </div>
                )}
                <p style={{ marginTop: 6, fontSize: 11, color: '#9CA3AF' }}>Paste an Unsplash image URL for the best premium look.</p>
            </div>

            <div className="form-group" style={{ marginBottom: 32 }}>
              <label className="form-label">Shop Description</label>
              <textarea className="input" name="description" rows="3" placeholder="Tell customers about your delicious food..." value={formData.description} onChange={handleChange} style={{ resize: 'none' }} />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{
                width: '100%', padding: '15px', fontSize: 16, fontWeight: 700, borderRadius: 12,
                background: loading ? '#ccc' : 'linear-gradient(135deg, #FF4D4D, #FF6B6B)',
                boxShadow: loading ? 'none' : '0 8px 24px rgba(255,77,77,0.4)', transition: 'all 0.3s', cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'Submitting...' : 'Submit Registration'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 24, fontSize: 14 }}>
            Already have an account? <Link to="/seller/login" style={{ color: '#FF4D4D', fontWeight: 600 }}>Sign In</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
