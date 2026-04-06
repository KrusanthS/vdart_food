import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRestaurants } from '../services/api';

const CUISINES = ['All', 'Indian', 'Chinese', 'Italian', 'American', 'South Indian', 'Thai', 'Street Food'];

export default function Home() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCuisine, setActiveCuisine] = useState('All');
  const [minRating, setMinRating] = useState('');
  const navigate = useNavigate();

  const fetchRestaurants = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (activeCuisine !== 'All') params.cuisine = activeCuisine;
      if (minRating) params.rating = minRating;
      const res = await getRestaurants(params);
      setRestaurants(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRestaurants(); }, [activeCuisine, minRating]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchRestaurants();
  };

  return (
    <div>
      {/* Hero */}
      <div className="hero">
        <h1>Find the best food near you 🍕</h1>
        <p>Order from hundreds of restaurants with fast delivery</p>
        <form className="hero-search" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search restaurants, cuisines..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>
      </div>

      <div className="container page" style={{ paddingTop: 32 }}>
        {/* Filters Row */}
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 28, alignItems: 'center' }}>
          {CUISINES.map(c => (
            <button
              key={c}
              className={`tag ${activeCuisine === c ? 'active' : ''}`}
              onClick={() => setActiveCuisine(c)}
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
            <button className="btn btn-primary" onClick={() => { setSearch(''); setActiveCuisine('All'); setMinRating(''); }}>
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
                  <div className="restaurant-card-meta" style={{ marginBottom: 8 }}>
                    📍 {r.location}
                  </div>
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
