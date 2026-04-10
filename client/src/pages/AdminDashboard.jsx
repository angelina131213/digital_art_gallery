import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import PopUp from '../components/PopUp';

const AdminDashboard = () => {
    const [pendingPaintings, setPendingPaintings] = useState([]);
    const [stats, setStats] = useState({ earnings: 0, users: 0 });
    const [loading, setLoading] = useState(true);
    const [alert, setAlert] = useState({ open: false, message: '', type: 'success' });

    // Price Proposal State
    const [proposeId, setProposeId] = useState(null);
    const [proposedPrice, setProposedPrice] = useState('');
    const [proposeFeedback, setProposeFeedback] = useState('');

    const showAlert = (message, type = 'success') => {
        setAlert({ open: true, message, type });
    };

    useEffect(() => {
        fetchPending();
        fetchStats();
    }, []);

    const fetchPending = async () => {
        try {
            const res = await api.get('/admin/pending');
            setPendingPaintings(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const res = await api.get('/admin/stats');
            setStats(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleAction = async (id, action) => {
        if (!window.confirm(`Are you sure you want to ${action} this painting?`)) return;

        const payload = { painting_id: id, action };

        if (action === 'propose') {
            if (!proposedPrice) {
                showAlert('Please enter a suggested price', 'error');
                return;
            }
            payload.suggested_price = proposedPrice;
            payload.feedback = proposeFeedback || 'Admin suggested a new price for better market fit.';
        }

        try {
            await api.post('/admin/approve', payload);
            showAlert(`Painting ${action === 'propose' ? 'price negotiation sent' : action + 'd'}!`);
            setProposeId(null);
            setProposedPrice('');
            setProposeFeedback('');
            fetchPending(); // Refresh list
        } catch (err) {
            showAlert('Action failed', 'error');
        }
    };

    return (
        <div className="page container" style={{ padding: '60px 20px' }}>
            <PopUp
                message={alert.message}
                type={alert.type}
                isOpen={alert.open}
                onClose={() => setAlert({ ...alert, open: false })}
            />
            <h2 className="section-title">Admin Control Panel</h2>

            <div style={{ display: 'flex', gap: '15px', marginBottom: '30px', flexWrap: 'wrap' }}>
                <Link to="/admin/users" className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    👥 Users
                </Link>
                <Link to="/admin/delivery" className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    🚚 Delivery
                </Link>
                <Link to="/admin/analytics" className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    📊 Analytics
                </Link>
                <Link to="/admin/payments" className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    💳 Payments
                </Link>
                <Link to="/admin/settings" className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    ⚙️ Settings
                </Link>
                <Link to="/artist/dashboard" className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    🎨 Artist Tools
                </Link>
                <Link to="/delivery/dashboard" className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    📦 Courier Tools
                </Link>
            </div>

            {/* Stats Request */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: '60px', gap: '30px' }}>
                <div className="card" style={{ padding: '30px', textAlign: 'center', borderTop: '5px solid green' }}>
                    <h3 style={{ marginBottom: '10px', fontSize: '1rem' }}>Admin Commissions</h3>
                    <div style={{ fontSize: '2.2rem', fontWeight: 'bold', color: 'green' }}>
                        ₹{Number(stats?.earnings || 0).toFixed(2)}
                    </div>
                </div>
                <div className="card" style={{ padding: '30px', textAlign: 'center', borderTop: '5px solid #3498db' }}>
                    <h3 style={{ marginBottom: '10px', fontSize: '1rem' }}>Logistics Payouts</h3>
                    <div style={{ fontSize: '2.2rem', fontWeight: 'bold', color: '#3498db' }}>
                        ₹{Number(stats?.delivery_commissions || 0).toFixed(2)}
                    </div>
                </div>
                <div className="card" style={{ padding: '30px', textAlign: 'center', borderTop: '5px solid var(--primary-color)' }}>
                    <h3 style={{ marginBottom: '10px', fontSize: '1rem' }}>Total Users</h3>
                    <div style={{ fontSize: '2.2rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>
                        {stats.users || 0}
                    </div>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h3>Pending Artwork Approvals</h3>
                <span style={{ background: '#eee', padding: '5px 15px', borderRadius: '20px', fontSize: '0.9rem' }}>
                    {pendingPaintings.length} Pending
                </span>
            </div>

            {loading ? (
                <div>Loading...</div>
            ) : pendingPaintings.length === 0 ? (
                <div className="card" style={{ padding: '40px', textAlign: 'center', color: 'gray' }}>
                    <h4>No pending artwork to review.</h4>
                </div>
            ) : (
                <div className="grid grid-cols-2">
                    {pendingPaintings.map(p => (
                        <div key={p.painting_id} className="card" style={{ display: 'flex', padding: '20px' }}>
                            <img src={p.image_url} alt={p.title} style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '8px' }} />
                            <div style={{ marginLeft: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                <h4 style={{ marginBottom: '5px' }}>
                                    <Link to={`/painting/${p.painting_id}`} style={{ textDecoration: 'none', color: 'inherit', cursor: 'pointer' }} onMouseOver={(e) => e.target.style.color = 'var(--primary-color)'} onMouseOut={(e) => e.target.style.color = 'inherit'}>
                                        {p.title}
                                    </Link>
                                </h4>
                                <p style={{ fontSize: '0.9rem', color: 'gray', marginBottom: '5px' }}>By: {p.artist_name}</p>
                                <p style={{ fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--primary-color)' }}>₹{p.price}</p>

                                <div style={{ display: 'flex', gap: '8px', marginTop: 'auto', flexWrap: 'wrap' }}>
                                    <button onClick={() => handleAction(p.painting_id, 'approve')} className="btn btn-primary" style={{ padding: '8px 12px', fontSize: '0.8rem', flex: 1 }}>
                                        Approve
                                    </button>
                                    <button onClick={() => {
                                        setProposeId(proposeId === p.painting_id ? null : p.painting_id);
                                        setProposedPrice(p.price);
                                    }} className="btn btn-outline" style={{ padding: '8px 12px', fontSize: '0.8rem', color: '#f39c12', borderColor: '#f39c12', flex: 1, whiteSpace: 'nowrap' }}>
                                        Suggest Price
                                    </button>
                                    <button onClick={() => handleAction(p.painting_id, 'reject')} className="btn btn-outline" style={{ padding: '8px 12px', fontSize: '0.8rem', color: '#c0392b', borderColor: '#c0392b', flex: 1 }}>
                                        Reject
                                    </button>
                                </div>
                                {proposeId === p.painting_id && (
                                    <div style={{ marginTop: '15px', padding: '15px', background: '#fffbeb', borderRadius: '8px', border: '1px solid #fde68a' }}>
                                        <h5 style={{ fontSize: '0.85rem', color: '#92400e', marginBottom: '10px' }}>Suggest New Price</h5>
                                        <input
                                            type="number"
                                            value={proposedPrice}
                                            onChange={(e) => setProposedPrice(e.target.value)}
                                            placeholder="Suggested Price (₹)"
                                            style={{ width: '100%', padding: '8px', marginBottom: '10px', borderRadius: '5px', border: '1px solid #fcd34d' }}
                                        />
                                        <input
                                            type="text"
                                            value={proposeFeedback}
                                            onChange={(e) => setProposeFeedback(e.target.value)}
                                            placeholder="Reasoning (e.g. Current market value)"
                                            style={{ width: '100%', padding: '8px', marginBottom: '10px', borderRadius: '5px', border: '1px solid #fcd34d' }}
                                        />
                                        <button onClick={() => handleAction(p.painting_id, 'propose')} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.8rem', color: '#fff', background: '#d97706', border: 'none', width: '100%' }}>
                                            Send Proposal to Artist
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
