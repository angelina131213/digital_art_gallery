import React, { useState, useEffect } from 'react';
import api from '../api';
import { FaUser, FaEnvelope, FaPhone, FaCircle } from 'react-icons/fa';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [roleFilter, setRoleFilter] = useState('all');

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await api.get('/admin/users');
            setUsers(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const getTypeColor = (type) => {
        switch (type) {
            case 'admin': return { bg: '#fee2e2', text: '#ef4444' };
            case 'artist': return { bg: '#fce7f3', text: '#db2777' };
            case 'delivery': return { bg: '#dcfce7', text: '#22c55e' };
            case 'customer': return { bg: '#dbeafe', text: '#3b82f6' };
            default: return { bg: '#f3f4f6', text: '#6b7280' };
        }
    };

    return (
        <div className="page container" style={{ padding: '60px 20px' }}>
            <h2 className="section-title">Network Directory</h2>
            <p style={{ color: '#666', marginBottom: '20px' }}>A complete registry of all registered platform partners and users.</p>

            {/* Filter Buttons */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '25px' }}>
                {['all', 'customer', 'artist'].map(role => (
                    <button
                        key={role}
                        onClick={() => setRoleFilter(role)}
                        style={{
                            padding: '8px 20px',
                            borderRadius: '20px',
                            border: roleFilter === role ? 'none' : '1px solid #ddd',
                            background: roleFilter === role ? (role === 'all' ? '#1c1917' : role === 'customer' ? '#3b82f6' : '#db2777') : '#fff',
                            color: roleFilter === role ? '#fff' : '#555',
                            cursor: 'pointer',
                            fontWeight: roleFilter === role ? 'bold' : 'normal',
                            fontSize: '0.9rem',
                            textTransform: 'capitalize',
                            transition: 'all 0.2s'
                        }}
                    >
                        {role === 'all' ? 'All Users' : role === 'customer' ? 'Customers' : 'Artists'}
                    </button>
                ))}
            </div>

            {loading ? (
                <div>Loading registry...</div>
            ) : (
                <div className="card" style={{ padding: '30px', overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
                        <thead>
                            <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #eee' }}>
                                <th style={{ padding: '15px' }}>Partner</th>
                                <th style={{ padding: '15px' }}>Contact Details</th>
                                <th style={{ padding: '15px' }}>Role</th>
                                <th style={{ padding: '15px' }}>Registration Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.filter(u => u.user_type !== 'delivery' && u.user_type !== 'admin').filter(u => roleFilter === 'all' ? true : u.user_type === roleFilter).map(u => {
                                const typeStyle = getTypeColor(u.user_type);
                                return (
                                    <tr key={u.user_id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                                        <td style={{ padding: '15px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                                {u.profile_image ? (
                                                    <img src={u.profile_image} alt={u.name} style={{ width: '45px', height: '45px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #ddd' }} />
                                                ) : (
                                                    <div style={{ width: '45px', height: '45px', borderRadius: '50%', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
                                                        <FaUser size={20} />
                                                    </div>
                                                )}
                                                <div>
                                                    <div style={{ fontWeight: 'bold', fontSize: '1.05rem', color: '#333' }}>{u.name}</div>
                                                    <div style={{ fontSize: '0.8rem', color: '#888' }}>ID: #{u.user_id}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ padding: '15px' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                                <span style={{ fontSize: '0.9rem', color: '#555', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                    <FaEnvelope size={12} color="#888" /> {u.email}
                                                </span>
                                                <span style={{ fontSize: '0.9rem', color: '#555', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                    <FaPhone size={12} color="#888" /> {u.phone || 'N/A'}
                                                </span>
                                            </div>
                                        </td>
                                        <td style={{ padding: '15px' }}>
                                            <span style={{
                                                background: typeStyle.bg,
                                                color: typeStyle.text,
                                                padding: '5px 12px',
                                                borderRadius: '20px',
                                                fontSize: '0.8rem',
                                                fontWeight: 'bold',
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.5px',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '6px'
                                            }}>
                                                <FaCircle size={6} />
                                                {u.user_type}
                                            </span>
                                        </td>
                                        <td style={{ padding: '15px', color: '#666', fontSize: '0.9rem' }}>
                                            {u.created_at ? new Date(u.created_at).toLocaleDateString('en-GB') : 'Unknown'}
                                        </td>
                                    </tr>
                                );
                            })}
                            {users.filter(u => u.user_type !== 'delivery' && u.user_type !== 'admin').filter(u => roleFilter === 'all' ? true : u.user_type === roleFilter).length === 0 && (
                                <tr>
                                    <td colSpan="4" style={{ padding: '30px', textAlign: 'center', color: '#999' }}>No {roleFilter === 'all' ? 'users' : roleFilter + 's'} found in the registry.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default AdminUsers;
