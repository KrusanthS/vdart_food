import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await register(email, password);
            toast.success('Account created successfully!');
            navigate('/');
        } catch (err) {
            console.error(err);
            toast.error(err.message || 'Registration failed');
        }
    };

    return (
        <div style={{
            minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'linear-gradient(135deg, #FF4D4D 0%, #FFB3B3 100%)',
            padding: 20
        }}>
            <div style={{
                background: '#fff', borderRadius: 24, padding: '48px 40px',
                textAlign: 'center', width: '100%', maxWidth: 440,
                boxShadow: '0 24px 64px rgba(0,0,0,.16)'
            }}>
                <div style={{ fontSize: 42, fontWeight: 800, fontFamily: 'Poppins, sans-serif', color: '#FF4D4D', marginBottom: 8 }}>
                    vdartFood<span style={{ color: '#1A1A2E' }}>.</span>
                </div>
                <h2 style={{ fontWeight: 700, fontSize: 20, marginBottom: 8 }}>Create an Account</h2>
                <p style={{ color: 'var(--text-mid)', marginBottom: 32, fontSize: 14 }}>
                    Join us for the best shopping experience
                </p>

                <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
                    <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <input
                            type="text"
                            className="input"
                            placeholder="John Doe"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input
                            type="email"
                            className="input"
                            placeholder="john@example.com"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div className="form-group" style={{ marginBottom: 32 }}>
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            className="input"
                            placeholder="••••••••"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '14px' }}>
                        Register
                    </button>
                </form>
                
                <p style={{ fontSize: 13, color: 'var(--text-mid)', marginTop: 32 }}>
                    Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 700 }}>Sign In</Link>
                </p>

                <p style={{ fontSize: 12, color: 'var(--text-light)', marginTop: 24 }}>
                    By registering, you agree to our Terms of Service &amp; Privacy Policy.
                </p>
            </div>
        </div>
    );
};

export default Register;
