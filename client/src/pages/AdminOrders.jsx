import React, { useState, useEffect } from 'react';
import api from '../api';
import PopUp from '../components/PopUp';
import { FaBox, FaTruck, FaCheckCircle, FaClock, FaSearch } from 'react-icons/fa';

const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');
    const [alert, setAlert] = useState({ open: false, message: '', type: 'success' });
    const showAlert = (msg, type = 'success') => setAlert({ open: true, message: msg, type });

    useEffect(() => { fetchOrders(); }, []);

    const fetchOrders = async () => {
        try {
            const res = await api.get('/orders/all');
            setOrders(res.data);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const handleDeliver = async (orderId) => {
        if (!window.confirm("Mark this order as delivered?")) return;
        try {
            await api.put(`/orders/deliver/${orderId}`);
            showAlert('Order marked as delivered!');
            fetchOrders();
        } catch (err) { showAlert('Failed', 'error'); }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'pending': return { bg: '#fff3e0', color: '#ef6c00', icon: <FaClock size={11} /> };
            case 'accepted': return { bg: '#e3f2fd', color: '#1565c0', icon: <FaBox size={11} /> };
            case 'shipped': return { bg: '#e8f5e9', color: '#2e7d32', icon: <FaTruck size={11} /> };
            case 'delivered': return { bg: '#f3e5f5', color: '#7b1fa2', icon: <FaCheckCircle size={11} /> };
            default: return { bg: '#f5f5f5', color: '#666', icon: <FaClock size={11} /> };
        }
    };

    const filtered = orders
        .filter(o => filter === 'all' ? true : o.order_status === filter)
        .filter(o => {
            if (!search) return true;
            const s = search.toLowerCase();
            return (o.title?.toLowerCase().includes(s) || o.artist_name?.toLowerCase().includes(s) || o.customer_name?.toLowerCase().includes(s) || o.tracking_number?.toLowerCase().includes(s));
        });

    return (
        <div className="page container" style={{ padding: '60px 20px' }}>
            <PopUp message={alert.message} type={alert.type} isOpen={alert.open} onClose={() => setAlert({ ...alert, open: false })} />

            <h2 className="section-title">Order Management</h2>
            <p style={{ color: '#666', marginBottom: '20px' }}>Monitor all orders, shipping status, and courier details</p>

            {/* Filters & Search */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
                {['all', 'pending', 'accepted', 'shipped', 'delivered'].map(f => (
                    <button key={f} onClick={() => setFilter(f)} style={{
                        padding: '7px 16px', borderRadius: '20px',
                        border: filter === f ? 'none' : '1px solid #ddd',
                        background: filter === f ? '#1c1917' : '#fff',
                        color: filter === f ? '#fff' : '#555',
                        cursor: 'pointer', fontWeight: filter === f ? 'bold' : 'normal',
                        fontSize: '0.85rem', textTransform: 'capitalize'
                    }}>
                        {f === 'all' ? `All (${orders.length})` : `${f} (${orders.filter(o => o.order_status === f).length})`}
                    </button>
                ))}
                <div style={{ marginLeft: 'auto', position: 'relative' }}>
                    <FaSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#aaa' }} />
                    <input type="text" placeholder="Search orders..." value={search} onChange={(e) => setSearch(e.target.value)}
                        style={{ padding: '8px 12px 8px 35px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '0.9rem', width: '220px' }} />
                </div>
            </div>

            {loading ? <div>Loading...</div> : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {filtered.map(o => {
                        const ss = getStatusStyle(o.order_status);
                        return (
                            <div key={o.order_id} className="card" style={{ padding: '20px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                                <img src={o.image_url} alt="" style={{ width: '80px', height: '80px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0 }} />
                                <div style={{ flex: 1, minWidth: '300px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', gap: '8px' }}>
                                        <div>
                                            <h4 style={{ margin: '0 0 3px 0', fontSize: '1.05rem' }}>{o.title} <span style={{ color: '#aaa', fontSize: '0.8rem' }}>#{o.order_id}</span></h4>
                                            <span style={{ fontSize: '0.8rem', color: '#888' }}>{new Date(o.created_at).toLocaleDateString('en-GB')}</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <span style={{ fontWeight: 'bold', color: 'var(--primary-color)', fontSize: '1rem' }}>₹{Number(o.amount).toLocaleString()}</span>
                                            <span style={{
                                                background: ss.bg, color: ss.color,
                                                padding: '4px 10px', borderRadius: '20px',
                                                fontSize: '0.7rem', fontWeight: 'bold', textTransform: 'uppercase',
                                                display: 'inline-flex', alignItems: 'center', gap: '5px'
                                            }}>{ss.icon} {o.order_status}</span>
                                        </div>
                                    </div>

                                    {/* People Row */}
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '10px', fontSize: '0.85rem' }}>
                                        <div>
                                            <span style={{ fontWeight: '700', color: '#555' }}>Artist:</span> {o.artist_name}
                                            <div style={{ color: '#888', fontSize: '0.8rem' }}>{o.artist_phone}</div>
                                        </div>
                                        <div>
                                            <span style={{ fontWeight: '700', color: '#555' }}>Customer:</span> {o.customer_name}
                                            <div style={{ color: '#888', fontSize: '0.8rem' }}>{o.customer_phone}</div>
                                        </div>
                                    </div>

                                    {/* Addresses Row */}
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '10px' }}>
                                        <div style={{ padding: '10px', background: '#fef3c7', borderRadius: '8px', border: '1px solid #fde68a' }}>
                                            <div style={{ fontSize: '0.7rem', fontWeight: '800', color: '#92400e', marginBottom: '4px', textTransform: 'uppercase' }}>📍 Pickup (Artist)</div>
                                            <div style={{ fontSize: '0.8rem', color: '#78350f' }}>
                                                {o.pickup_address || 'Not set'}{o.pickup_city ? `, ${o.pickup_city}` : ''}{o.pickup_state ? `, ${o.pickup_state}` : ''}{o.pickup_pincode ? ` - ${o.pickup_pincode}` : ''}
                                            </div>
                                        </div>
                                        <div style={{ padding: '10px', background: '#dbeafe', borderRadius: '8px', border: '1px solid #93c5fd' }}>
                                            <div style={{ fontSize: '0.7rem', fontWeight: '800', color: '#1e40af', marginBottom: '4px', textTransform: 'uppercase' }}>🏠 Delivery (Customer)</div>
                                            <div style={{ fontSize: '0.8rem', color: '#1e3a5f' }}>
                                                {o.delivery_address || ''}{o.delivery_city ? `, ${o.delivery_city}` : ''}{o.delivery_state ? `, ${o.delivery_state}` : ''}{o.delivery_pincode ? ` - ${o.delivery_pincode}` : ''}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Courier Info */}
                                    {o.courier_name && (
                                        <div style={{ marginTop: '10px', padding: '8px 12px', background: '#f0fdf4', borderRadius: '8px', border: '1px solid #bbf7d0', fontSize: '0.8rem' }}>
                                            📦 <strong>{o.courier_name}</strong> — Tracking: <strong style={{ color: '#1565c0' }}>{o.tracking_number}</strong>
                                        </div>
                                    )}

                                    {/* Action */}
                                    {o.order_status === 'shipped' && (
                                        <button onClick={() => handleDeliver(o.order_id)} style={{
                                            marginTop: '10px', padding: '6px 16px', borderRadius: '8px', border: 'none',
                                            background: '#7b1fa2', color: '#fff', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '600'
                                        }}>
                                            ✅ Mark Delivered
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                    {filtered.length === 0 && (
                        <div className="card" style={{ padding: '40px', textAlign: 'center', color: '#999' }}>No orders found</div>
                    )}
                </div>
            )}
        </div>
    );
};

export default AdminOrders;
