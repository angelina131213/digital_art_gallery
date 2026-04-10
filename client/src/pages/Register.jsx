import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        user_type: 'customer',
        bio: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
    });
    const [imageFile, setImageFile] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        setImageFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const data = new FormData();
        Object.keys(formData).forEach(key => data.append(key, formData[key]));
        if (imageFile) {
            data.append('image_file', imageFile);
        }

        try {
            await api.post('/auth/register', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page" style={{
            minHeight: '85vh',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.6)), url("https://images.unsplash.com/photo-1513364776144-60967b0f800f?ixlib=rb-1.2.1&auto=format&fit=crop&w=1951&q=80")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundAttachment: 'fixed',
            padding: '40px 20px',
            position: 'relative'
        }}>
            <div className="card" style={{ padding: '40px', width: '100%', maxWidth: '550px', backgroundColor: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(10px)', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)', border: 'none', borderRadius: '20px' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '10px', color: 'var(--primary-color)', fontWeight: '800' }}>Create Account</h2>
                <p style={{ textAlign: 'center', marginBottom: '30px', color: '#666' }}>Join our community of art lovers</p>

                {error && <div style={{
                    background: '#ffebee', color: '#c62828', padding: '10px', borderRadius: '4px', marginBottom: '20px', textAlign: 'center'
                }}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label>Full Name</label>
                        <input type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="John Doe" />
                    </div>

                    <div className="grid grid-cols-2" style={{ gap: '15px' }}>
                        <div className="input-group">
                            <label>Email Address</label>
                            <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="john@example.com" />
                        </div>
                        <div className="input-group">
                            <label>Phone Number</label>
                            <input type="text" name="phone" value={formData.phone} onChange={handleChange} required placeholder="+91 98765..." />
                        </div>
                    </div>

                    <div className="input-group">
                        <label>Password</label>
                        <input type="password" name="password" value={formData.password} onChange={handleChange} required placeholder="••••••••" />
                    </div>

                    <div className="input-group">
                        <label>I want to login as</label>
                        <select
                            name="user_type"
                            onChange={handleChange}
                            value={formData.user_type}
                            style={{ background: '#f8f9fa' }}
                        >
                            <option value="customer">Buy Art (Customer)</option>
                            <option value="artist">Sell Art (Artist)</option>
                        </select>
                    </div>

                    {/* Conditional Fields for Artist */}
                    {formData.user_type === 'artist' && (
                        <div style={{ padding: '20px', background: '#f0f0f0', borderRadius: '8px', marginBottom: '20px', animation: 'fadeIn 0.5s' }}>
                            <h4 style={{ marginBottom: '15px', color: 'var(--secondary-color)' }}>Artist Profile Details</h4>
                            <div className="input-group">
                                <label>Bio / Artist Statement</label>
                                <textarea name="bio" value={formData.bio} onChange={handleChange} rows="3" placeholder="Tell us about your style..."></textarea>
                            </div>
                            <div className="input-group">
                                <label>Profile Image (Required)</label>
                                <input type="file" accept="image/*" onChange={handleFileChange} required />
                                <small style={{ color: '#c0392b', fontSize: '0.8rem' }}>* Profile picture is mandatory for artists</small>
                            </div>

                            <h4 style={{ marginTop: '20px', marginBottom: '15px', color: 'var(--secondary-color)' }}>📍 Pickup Address (for shipping)</h4>
                            <p style={{ fontSize: '0.8rem', color: '#888', marginBottom: '10px' }}>This address will be used as the default pickup location for courier services.</p>
                            <div className="input-group">
                                <label>Full Address</label>
                                <input type="text" name="address" value={formData.address} onChange={handleChange} placeholder="House/Flat No, Street, Landmark" required />
                            </div>
                            <div className="grid grid-cols-2" style={{ gap: '15px' }}>
                                <div className="input-group">
                                    <label>City</label>
                                    <input type="text" name="city" value={formData.city} onChange={handleChange} placeholder="Mumbai" required />
                                </div>
                                <div className="input-group">
                                    <label>State</label>
                                    <input type="text" name="state" value={formData.state} onChange={handleChange} placeholder="Maharashtra" required />
                                </div>
                            </div>
                            <div className="input-group">
                                <label>Pincode</label>
                                <input type="text" name="pincode" value={formData.pincode} onChange={handleChange} placeholder="400001" required maxLength="6" />
                            </div>
                        </div>
                    )}

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', marginTop: '10px', padding: '12px', fontSize: '1.1rem' }}
                        disabled={loading}
                    >
                        {loading ? 'Creating Account...' : 'Register Now'}
                    </button>
                </form>

                <p style={{ marginTop: '20px', textAlign: 'center', fontSize: '0.9rem' }}>
                    Already have an account? <Link to="/login" style={{ color: 'var(--primary-color)', fontWeight: 'bold' }}>Login here</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
