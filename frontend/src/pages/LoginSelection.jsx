import { useNavigate } from 'react-router-dom';

export default function LoginSelection() {
  const navigate = useNavigate();

  const options = [
    {
      title: 'Customer',
      desc: 'Order food, track delivery, and more.',
      icon: '🍕',
      path: '/login/customer',
      color: '#FF4D4D'
    },
    {
      title: 'Seller',
      desc: 'Manage your restaurant and menu.',
      icon: '🏪',
      path: '/seller/login',
      color: '#F59E0B'
    },
    {
      title: 'Admin',
      desc: 'System administration and management.',
      icon: '🛡️',
      path: '/login/admin',
      color: '#3B82F6'
    }
  ];

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #F8F9FA 0%, #E8E8F0 100%)',
      padding: 20
    }}>
      <div style={{ maxWidth: 1000, width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h1 style={{ 
            fontFamily: 'Poppins, sans-serif', 
            fontSize: 42, 
            fontWeight: 800, 
            color: 'var(--text-dark)',
            marginBottom: 12
          }}>
            Welcome to <span style={{ color: 'var(--primary)' }}>vdartFood.</span>
          </h1>
          <p style={{ color: 'var(--text-mid)', fontSize: 18 }}>Select your portal to continue</p>
        </div>

        <div className="grid-3">
          {options.map(opt => (
            <div 
              key={opt.title}
              onClick={() => navigate(opt.path)}
              className="card"
              style={{
                padding: 40,
                textAlign: 'center',
                cursor: 'pointer',
                border: '2px solid transparent',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = opt.color;
                e.currentTarget.style.transform = 'translateY(-10px)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'transparent';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div style={{ 
                fontSize: 64, 
                marginBottom: 24,
                background: `${opt.color}10`,
                width: 120,
                height: 120,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '50%',
                margin: '0 auto 24px'
              }}>
                {opt.icon}
              </div>
              <h2 style={{ 
                fontFamily: 'Poppins, sans-serif', 
                fontSize: 24, 
                fontWeight: 700,
                color: 'var(--text-dark)',
                marginBottom: 12
              }}>
                {opt.title} Portal
              </h2>
              <p style={{ color: 'var(--text-mid)', fontSize: 15, lineHeight: 1.6 }}>
                {opt.desc}
              </p>
              <button className="btn" style={{ 
                marginTop: 24, 
                background: opt.color, 
                color: '#fff',
                width: '100%',
                justifyContent: 'center'
              }}>
                Enter Portal
              </button>
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: 48 }}>
          <button 
            onClick={() => navigate('/')}
            className="btn btn-ghost"
            style={{ fontSize: 14 }}
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}
