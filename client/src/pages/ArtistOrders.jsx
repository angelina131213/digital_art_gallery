import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import PopUp from '../components/PopUp';
import { FaBox, FaTruck, FaCheckCircle, FaClock, FaShippingFast } from 'react-icons/fa';

const ArtistOrders = () => {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [alert, setAlert] = useState({ open: false, message: '', type: 'success' });
    const [shippingForm, setShippingForm] = useState(null); // order_id being shipped
    const [courierName, setCourierName] = useState('');
    const [trackingNumber, setTrackingNumber] = useState('');
    const [filter, setFilter] = useState('all');

    const showAlert = (msg, type = 'success') => setAlert({ open: true, message: msg, type });

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const res = await api.get(`/orders/artist/${user.user_id}`);
            setOrders(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAccept = async (orderId) => {
        if (!window.confirm("Accept this order? You'll be responsible for shipping.")) return;
        try {
            await api.put(`/orders/accept/${orderId}`);
            showAlert('Order accepted! Please ship soon.');
            fetchOrders();
        } catch (err) {
            showAlert('Failed to accept', 'error');
        }
    };

    const handleShip = async (orderId) => {
        if (!courierName || !trackingNumber) {
            showAlert('Please fill courier name and tracking number', 'error');
            return;
        }
        try {
            await api.put(`/orders/ship/${orderId}`, {
                courier_name: courierName,
                tracking_number: trackingNumber
            });
            showAlert('Order marked as shipped!');
            setShippingForm(null);
            setCourierName('');
            setTrackingNumber('');
            fetchOrders();
        } catch (err) {
            showAlert('Failed to ship', 'error');
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'pending': return { bg: '#fff3e0', color: '#ef6c00', icon: <FaClock /> };
            case 'accepted': return { bg: '#e3f2fd', color: '#1565c0', icon: <FaBox /> };
            case 'shipped': return { bg: '#e8f5e9', color: '#2e7d32', icon: <FaTruck /> };
            case 'delivered': return { bg: '#f3e5f5', color: '#7b1fa2', icon: <FaCheckCircle /> };
            default: return { bg: '#f5f5f5', color: '#666', icon: <FaClock /> };
        }
    };

    const filteredOrders = orders.filter(o => filter === 'all' ? true : o.order_status === filter);

    const couriers = ['Delhivery', 'Blue Dart', 'DTDC', 'India Post', 'Ekart', 'Shadowfax', 'Other'];

    return (
        <div className="page container" style={{ padding: '60px 20px' }}>
            <PopUp message={alert.message} type={alert.type} isOpen={alert.open} onClose={() => setAlert({ ...alert, open: false })} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '15px' }}>
                <div>
                    <h2 className="section-title" style={{ marginBottom: '5px' }}>My Orders</h2>
                    <p style={{ color: '#666' }}>Manage orders and ship directly to customers</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                    <FaShippingFast color="#2e7d32" /> <span style={{ color: '#666' }}>{orders.filter(o => o.order_status === 'pending').length} pending</span>
                </div>
            </div>

            {/* Filter Pills */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '25px', flexWrap: 'wrap' }}>
                {['all', 'pending', 'accepted', 'shipped', 'delivered'].map(f => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        style={{
                            padding: '7px 18px',
                            borderRadius: '20px',
                            border: filter === f ? 'none' : '1px solid #ddd',
                            background: filter === f ? '#1c1917' : '#fff',
                            color: filter === f ? '#fff' : '#555',
                            cursor: 'pointer',
                            fontWeight: filter === f ? 'bold' : 'normal',
                            fontSize: '0.85rem',
                            textTransform: 'capitalize',
                            transition: 'all 0.2s'
                        }}
                    >
                        {f === 'all' ? `All (${orders.length})` : `${f} (${orders.filter(o => o.order_status === f).length})`}
                    </button>
                ))}
            </div>

            {loading ? <div>Loading orders...</div> : filteredOrders.length === 0 ? (
                <div className="card" style={{ padding: '50px', textAlign: 'center', color: '#999' }}>
                    <FaBox size={40} style={{ marginBottom: '15px', opacity: 0.3 }} />
                    <h4>No {filter === 'all' ? '' : filter} orders found</h4>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {filteredOrders.map(order => {
                        const ss = getStatusStyle(order.order_status);
                        return (
                            <div key={order.order_id} className="card" style={{ padding: '25px', display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                                {/* Painting Thumbnail */}
                                <img src={order.image_url} alt={order.title} style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '12px', flexShrink: 0 }} />

                                {/* Order Info */}
                                <div style={{ flex: 1, minWidth: '250px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', gap: '10px' }}>
                                        <div>
                                            <h3 style={{ margin: '0 0 5px 0', fontSize: '1.15rem' }}>{order.title}</h3>
                                            <p style={{ margin: 0, fontSize: '0.85rem', color: '#888' }}>Order #{order.order_id} • {new Date(order.created_at).toLocaleDateString('en-GB')}</p>
                                        </div>
                                        <span style={{
                                            background: ss.bg, color: ss.color,
                                            padding: '5px 14px', borderRadius: '20px',
                                            fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase',
                                            display: 'inline-flex', alignItems: 'center', gap: '6px'
                                        }}>
                                            {ss.icon} {order.order_status}
                                        </span>
                                    </div>

                                    <div style={{ marginTop: '12px', fontSize: '0.9rem', color: '#555' }}>
                                        <p style={{ margin: '4px 0' }}><strong>Customer:</strong> {order.customer_name} ({order.customer_email})</p>
                                        <p style={{ margin: '4px 0' }}><strong>Phone:</strong> {order.customer_phone || 'N/A'}</p>
                                        <p style={{ margin: '4px 0' }}><strong>Amount:</strong> <span style={{ color: 'var(--primary-color)', fontWeight: 'bold' }}>₹{Number(order.amount).toLocaleString()}</span></p>
                                    </div>

                                    {/* Pickup & Delivery Addresses */}
                                    <div style={{ marginTop: '12px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                        <div style={{ padding: '12px', background: '#fef3c7', borderRadius: '10px', border: '1px solid #fde68a' }}>
                                            <div style={{ fontSize: '0.75rem', fontWeight: '800', color: '#92400e', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>📍 Pickup (Your Address)</div>
                                            <div style={{ fontSize: '0.85rem', color: '#78350f' }}>
                                                {order.pickup_address || 'Not set'}
                                                {order.pickup_city && <>, {order.pickup_city}</>}
                                                {order.pickup_state && <>, {order.pickup_state}</>}
                                                {order.pickup_pincode && <> - {order.pickup_pincode}</>}
                                            </div>
                                        </div>
                                        <div style={{ padding: '12px', background: '#dbeafe', borderRadius: '10px', border: '1px solid #93c5fd' }}>
                                            <div style={{ fontSize: '0.75rem', fontWeight: '800', color: '#1e40af', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>🏠 Delivery (Customer)</div>
                                            <div style={{ fontSize: '0.85rem', color: '#1e3a5f' }}>
                                                {order.delivery_address}
                                                {order.delivery_city && <>, {order.delivery_city}</>}
                                                {order.delivery_state && <>, {order.delivery_state}</>}
                                                {order.delivery_pincode && <> - {order.delivery_pincode}</>}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Tracking Info if shipped */}
                                    {order.courier_name && (
                                        <div style={{ marginTop: '10px', padding: '10px', background: '#f0fdf4', borderRadius: '8px', border: '1px solid #bbf7d0', fontSize: '0.85rem' }}>
                                            📦 <strong>{order.courier_name}</strong> — Tracking: <strong>{order.tracking_number}</strong>
                                            {order.shipped_date && <span style={{ color: '#888', marginLeft: '10px' }}>Shipped {new Date(order.shipped_date).toLocaleDateString('en-GB')}</span>}
                                        </div>
                                    )}

                                    {/* Action Buttons */}
                                    <div style={{ marginTop: '15px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                        {order.order_status === 'pending' && (
                                            <button onClick={() => handleAccept(order.order_id)} className="btn btn-primary" style={{ padding: '8px 20px', fontSize: '0.85rem' }}>
                                                ✅ Accept Order
                                            </button>
                                        )}
                                        {order.order_status === 'accepted' && (
                                            <button onClick={() => setShippingForm(shippingForm === order.order_id ? null : order.order_id)} className="btn btn-primary" style={{ padding: '8px 20px', fontSize: '0.85rem', background: '#2e7d32' }}>
                                                🚚 Ship Now
                                            </button>
                                        )}
                                    </div>

                                    {/* Shipping Form */}
                                    {shippingForm === order.order_id && (
                                        <div style={{ marginTop: '15px', padding: '20px', background: '#fefce8', borderRadius: '10px', border: '1px solid #fde68a' }}>
                                            <h4 style={{ margin: '0 0 12px 0', color: '#92400e', fontSize: '0.95rem' }}>Enter Shipment Details</h4>
                                            <select
                                                value={courierName}
                                                onChange={(e) => setCourierName(e.target.value)}
                                                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #fcd34d', marginBottom: '10px', fontSize: '0.9rem' }}
                                            >
                                                <option value="">Select Courier Service</option>
                                                {couriers.map(c => <option key={c} value={c}>{c}</option>)}
                                            </select>
                                            <input
                                                type="text"
                                                placeholder="Enter Tracking Number / AWB"
                                                value={trackingNumber}
                                                onChange={(e) => setTrackingNumber(e.target.value)}
                                                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #fcd34d', marginBottom: '12px', fontSize: '0.9rem' }}
                                            />
                                            <button onClick={() => handleShip(order.order_id)} className="btn btn-primary" style={{ width: '100%', padding: '10px', background: '#d97706', border: 'none' }}>
                                                Confirm & Ship
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default ArtistOrders;
