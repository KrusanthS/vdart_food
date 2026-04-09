import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRestaurants, getAvailableCuisines } from '../services/api';

export default function Home() {
  const [restaurants, setRestaurants] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [minRating, setMinRating] = useState('');
  const navigate = useNavigate();

  const fetchInitialData = async () => {
    try {
      const res = await getAvailableCuisines();
      setCategories(['All', ...res.data]);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  };

  const fetchRestaurants = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (activeCategory !== 'All') params.cuisine = activeCategory;
      if (minRating) params.rating = minRating;
      const res = await getRestaurants(params);
      setRestaurants(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchInitialData(); }, []);
  
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchRestaurants();
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [activeCategory, minRating, search]);

  const handleSearch = (e) => {
    e.preventDefault();
  };

  return (
    <div>
      {/* Hero */}
      <div className="hero">
        <h1>Delicious food, delivered fast 🍕</h1>
        <p>Order from your favorite restaurants with lightning speed</p>
        <form className="hero-search" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search for restaurants, cuisines..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>
      </div>

      <div className="container page" style={{ paddingTop: 32 }}>
        {/* Filters Row */}
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 28, alignItems: 'center' }}>
          {categories.map(c => (
            <button
              key={c}
              className={`tag ${activeCategory === c ? 'active' : ''}`}
              onClick={() => setActiveCategory(c)}
            >
              {c}
            </button>
          ))}
          <select
            className="input"
            style={{ width: 'auto', padding: '4px 12px', fontSize: 13 }}
            value={minRating}
            onChange={e => setMinRating(e.target.value)}
          >
            <option value="">All Ratings</option>
            <option value="4.5">4.5+ ⭐</option>
            <option value="4.0">4.0+ ⭐</option>
            <option value="3.5">3.5+ ⭐</option>
          </select>
        </div>

        {/* Results title */}
        <div style={{ marginBottom: 20 }}>
          <h2 className="section-title">
            {search ? `Results for "${search}"` : 'Top Restaurants'}
          </h2>
          <p className="section-subtitle">
            {restaurants.length} restaurant{restaurants.length !== 1 ? 's' : ''} found
          </p>
        </div>

        {loading ? (
          <div className="spinner" />
        ) : restaurants.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🍽️</div>
            <h3>No restaurants found</h3>
            <p>Try different filters or search terms</p>
            <button className="btn btn-primary" onClick={() => { setSearch(''); setActiveCategory('All'); setMinRating(''); }}>
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid-3">
            {restaurants.map(r => (
              <div key={r._id} className="card restaurant-card" onClick={() => navigate(`/restaurant/${r._id}`)}>
                <div style={{ overflow: 'hidden', height: 200 }}>
                  <img
                    src={r.image}
                    alt={r.name}
                    className="restaurant-card-img"
                    onError={e => { e.target.src = 'https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=800'; }}
                  />
                </div>
                <div className="restaurant-card-body">
                  <h3 className="restaurant-card-name">{r.name}</h3>
                  <div className="restaurant-card-meta" style={{ marginBottom: 4 }}>
                    📍 {r.location}
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--text-mid)', marginBottom: 12, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', height: 38 }}>
                    {r.description || 'Welcome to ' + r.name + ', where we serve the finest local cuisine...'}
                  </p>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                    {r.cuisine?.slice(0, 3).map(c => (
                      <span key={c} className="badge badge-red" style={{ fontSize: 11 }}>{c}</span>
                    ))}
                  </div>
                  <div className="flex-between">
                    <span className="badge badge-green">⭐ {r.rating?.toFixed?.(1) || r.rating}</span>
                    <span style={{ fontSize: 13, color: 'var(--primary)', fontWeight: 600 }}>View Menu →</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}


      </div>
    </div>
  );
}
