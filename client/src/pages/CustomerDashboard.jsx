import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import {
    FaUserEdit, FaPalette, FaMagic,
    FaPhone, FaEnvelope, FaUserCircle
} from 'react-icons/fa';
import PopUp from '../components/PopUp';

const CustomerDashboard = () => {
    const { user, updateUser } = useAuth();
    const [alert, setAlert] = useState({ open: false, message: '', type: 'success' });

    const showAlert = (message, type = 'success') => {
        setAlert({ open: true, message, type });
    };

    // Profile Form State
    const [profileData, setProfileData] = useState({
        name: user?.name || '',
        phone: user?.phone || '',
        bio: user?.bio || '',
        image_file: null
    });

    const [categories, setCategories] = useState([]);

    useEffect(() => {
        api.get('/paintings/categories').then(res => setCategories(res.data));
    }, []);

    const handleProfileChange = (e) => {
        setProfileData({ ...profileData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        setProfileData({ ...profileData, image_file: e.target.files[0] });
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('user_id', user.user_id);
        formData.append('name', profileData.name);
        formData.append('phone', profileData.phone);
        formData.append('bio', profileData.bio);
        if (profileData.image_file) {
            formData.append('image_file', profileData.image_file);
        }

        try {
            const res = await api.put('/auth/update-profile', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            updateUser(res.data.user);
            showAlert('Profile updated successfully!');
        } catch (err) {
            showAlert('Update failed: ' + (err.response?.data?.error || 'Unknown error'), 'error');
        }
    };

    const otherCategory = categories.find(c => c.category_name === 'Other');
    const customizeCategory = categories.find(c => c.category_name === 'Customize');

    return (
        <div className="page container" style={{ padding: '60px 20px', background: '#f8fafc' }}>
            <PopUp
                message={alert.message}
                type={alert.type}
                isOpen={alert.open}
                onClose={() => setAlert({ ...alert, open: false })}
            />
            {/* Header */}
            <div style={{
                background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
                padding: '40px',
                borderRadius: '24px',
                color: 'white',
                marginBottom: '40px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <div>
                    <h2 style={{ fontSize: '2.5rem', marginBottom: '10px', fontWeight: '800' }}>Collector Profile</h2>
                    <p style={{ opacity: 0.8, fontSize: '1.1rem' }}>Manage your identity within the art world.</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    {user.profile_image ? (
                        <img
                            src={user.profile_image}
                            alt="Profile"
                            style={{ width: '80px', height: '80px', borderRadius: '50%', border: '4px solid rgba(255,255,255,0.2)', objectFit: 'cover' }}
                        />
                    ) : (
                        <FaUserCircle style={{ fontSize: '70px', color: 'rgba(255,255,255,0.2)' }} />
                    )}
                </div>
            </div>

            <div className="grid grid-cols-2" style={{ gap: '40px', alignItems: 'start' }}>
                {/* Profile Form */}
                <div className="card" style={{ padding: '40px', borderRadius: '24px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
                        <FaUserEdit style={{ fontSize: '1.5rem', color: '#64748b' }} />
                        <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '700' }}>Personal Details</h3>
                    </div>

                    <form onSubmit={handleProfileUpdate}>
                        <div className="input-group">
                            <label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#64748b', marginBottom: '8px', display: 'block' }}>Display Name</label>
                            <input
                                type="text" name="name"
                                value={profileData.name} onChange={handleProfileChange} required
                                style={{ border: '2px solid #f1f5f9', padding: '12px 16px' }}
                            />
                        </div>
                        <div className="input-group">
                            <label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#64748b', marginBottom: '8px', display: 'block' }}>Contact Cipher</label>
                            <input
                                type="text" name="phone"
                                value={profileData.phone} onChange={handleProfileChange}
                                style={{ border: '2px solid #f1f5f9', padding: '12px 16px' }}
                            />
                        </div>
                        <div className="input-group">
                            <label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#64748b', marginBottom: '8px', display: 'block' }}>Avatar Manifest (Change Picture)</label>
                            <input type="file" accept="image/*" onChange={handleFileChange} className="form-control-file" />
                        </div>

                        <div className="input-group">
                            <label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#64748b', marginBottom: '8px', display: 'block' }}>Artistic Philosophy (Bio)</label>
                            <textarea
                                name="bio" value={profileData.bio}
                                onChange={handleProfileChange} rows="3"
                                placeholder="Your connection to the art world..."
                                style={{ border: '2px solid #f1f5f9', padding: '12px 16px' }}
                            ></textarea>
                        </div>

                        <div className="input-group">
                            <label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#64748b', marginBottom: '8px', display: 'block' }}>Verified Intelligence (Email)</label>
                            <input type="email" value={user.email} disabled style={{ backgroundColor: '#f8fafc', cursor: 'not-allowed', border: '2px solid #f1f5f9' }} />
                        </div>

                        <button type="submit" className="btn btn-primary" style={{
                            width: '100%', padding: '15px', borderRadius: '12px', fontWeight: 'bold', background: '#1e293b', border: 'none', marginTop: '10px'
                        }}>
                            Actualize Changes
                        </button>
                    </form>
                </div>

                {/* Discovery Section */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                    <div className="card" style={{
                        padding: '30px', borderRadius: '24px', background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)', border: '1px solid #fde68a'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
                            <FaMagic style={{ color: '#d97706' }} />
                            <h3 style={{ margin: 0, color: '#92400e', fontWeight: '800' }}>Masterpiece Commissions</h3>
                        </div>
                        <p style={{ fontSize: '0.95rem', color: '#92400e', marginBottom: '20px', opacity: 0.8 }}>
                            Bring your specific vision to life on canvas.
                        </p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {customizeCategory?.subcategories && customizeCategory.subcategories.length > 0 ? (
                                customizeCategory.subcategories.map(sub => (
                                    <button key={sub.subcategory_id} className="btn" style={{ background: 'white', color: '#92400e', border: 'none', padding: '8px 16px', borderRadius: '30px', fontSize: '0.85rem', fontWeight: 'bold' }}>
                                        {sub.subcategory_name}
                                    </button>
                                ))
                            ) : (
                                <div style={{ color: '#d97706', fontStyle: 'italic', fontSize: '0.85rem' }}>Bespoke services opening soon.</div>
                            )}
                        </div>
                    </div>

                    <div className="card" style={{
                        padding: '30px', borderRadius: '24px', background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)', border: '1px solid #bbf7d0'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
                            <FaPalette style={{ color: '#166534' }} />
                            <h3 style={{ margin: 0, color: '#14532d', fontWeight: '800' }}>Avant-Garde Curations</h3>
                        </div>
                        <p style={{ fontSize: '0.95rem', color: '#14532d', marginBottom: '20px', opacity: 0.8 }}>
                            Discover genres hand-picked for the modern collector.
                        </p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {otherCategory?.subcategories && otherCategory.subcategories.length > 0 ? (
                                otherCategory.subcategories.map(sub => (
                                    <button key={sub.subcategory_id} className="btn" style={{ background: 'white', color: '#166534', border: 'none', padding: '8px 16px', borderRadius: '30px', fontSize: '0.85rem', fontWeight: 'bold' }}>
                                        {sub.subcategory_name}
                                    </button>
                                ))
                            ) : (
                                <div style={{ color: '#166534', fontStyle: 'italic', fontSize: '0.85rem' }}>New movements arriving shortly.</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CustomerDashboard;
