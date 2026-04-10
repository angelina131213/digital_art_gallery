import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import {
    FaBoxOpen, FaTruck, FaCheckCircle,
    FaHistory, FaPalette, FaStar,
    FaShippingFast, FaClock, FaClipboardList
} from 'react-icons/fa';
import PopUp from '../components/PopUp';

const OrderHistory = () => {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [artistOrders, setArtistOrders] = useState([]);
    const [stats, setStats] = useState({
        total: 0,
        processing: 0,
        shipping: 0,
        delivered: 0
    });
    const [alert, setAlert] = useState({ open: false, message: '', type: 'success' });
    const [feedbackModal, setFeedbackModal] = useState({
        open: false,
        paintingName: '',
        rating: 0,
        comment: '',
        paintingId: null,
        orderId: null
    });

    const showAlert = (message, type = 'success') => {
        setAlert({ open: true, message, type });
    };

    useEffect(() => {
        fetchOrderHistory();
    }, []);

    const fetchOrderHistory = async () => {
        try {
            const res = await api.get(`/cart/history/${user.user_id}`);
            setOrders(res.data);

            // Also fetch artist orders for tracking
            const aoRes = await api.get(`/orders/customer/${user.user_id}`);
            setArtistOrders(aoRes.data);

            // Calculate Stats from artist orders
            const ao = aoRes.data;
            const newStats = {
                total: res.data.length,
                processing: ao.filter(o => o.order_status === 'pending' || o.order_status === 'accepted').length,
                shipping: ao.filter(o => o.order_status === 'shipped').length,
                delivered: ao.filter(o => o.order_status === 'delivered').length
            };
            setStats(newStats);
        } catch (err) {
            console.error(err);
        }
    };

    const openFeedbackModal = (order) => {
        setFeedbackModal({
            open: true,
            paintingName: order.title,
            rating: 5,
            comment: '',
            paintingId: order.painting_id,
            orderId: order.payment_id
        });
    };

    const submitFeedback = async () => {
        try {
            await api.post('/feedback/add', {
                user_id: user.user_id,
                painting_id: feedbackModal.paintingId,
                rating: feedbackModal.rating,
                comment: feedbackModal.comment
            });
            showAlert('Feedback submitted successfully!');
            setFeedbackModal({ ...feedbackModal, open: false });
            fetchOrderHistory();
        } catch (err) {
            console.error(err);
            showAlert('Failed to submit feedback', 'error');
        }
    };

    return (
        <div className="page container" style={{ padding: '60px 20px', background: '#f8fafc' }}>
            <PopUp
                message={alert.message}
                type={alert.type}
                isOpen={alert.open}
                onClose={() => setAlert({ ...alert, open: false })}
            />
            <div style={{ marginBottom: '40px' }}>
                <h2 className="section-title" style={{ textAlign: 'left', margin: 0 }}>Acquisition History</h2>
                <p style={{ color: '#64748b' }}>A complete record of your art investments and their status.</p>
            </div>

            {/* Quick Stats Report */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '40px' }}>
                <StatCard icon={<FaClipboardList />} label="Total Acquisitions" value={stats.total} color="#4f46e5" />
                <StatCard icon={<FaClock />} label="Awaiting Creation" value={stats.processing} color="#f59e0b" />
                <StatCard icon={<FaShippingFast />} label="In Transit" value={stats.shipping} color="#3b82f6" />
                <StatCard icon={<FaCheckCircle />} label="Safely Delivered" value={stats.delivered} color="#10b981" />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {orders.length > 0 ? (
                    orders.map(order => {
                        // Find matching artist order for tracking info
                        const ao = artistOrders.find(a => a.painting_id === order.painting_id);
                        return <OrderCard key={order.payment_id + order.title} order={order} artistOrder={ao} onFeedback={() => openFeedbackModal(order)} />;
                    })
                ) : (
                    <div className="card" style={{ padding: '80px', textAlign: 'center', borderRadius: '24px', background: '#fff', border: '2px dashed #e2e8f0' }}>
                        <FaBoxOpen style={{ fontSize: '4rem', color: '#cbd5e1', marginBottom: '20px' }} />
                        <h3 style={{ color: '#1e293b', marginBottom: '10px' }}>No Acquisitions Record Found</h3>
                        <p style={{ color: '#94a3b8' }}>You haven't added any masterpieces to your collection yet.</p>
                        <button className="btn btn-primary" onClick={() => window.location.href = '/gallery'} style={{ marginTop: '30px', padding: '12px 30px' }}>Explore the Gallery</button>
                    </div>
                )}
            </div>

            {/* Feedback Modal */}
            {feedbackModal.open && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(15, 23, 42, 0.4)',
                    backdropFilter: 'blur(8px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div className="card" style={{ padding: '40px', width: '450px', background: 'white', borderRadius: '28px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
                        <div style={{ textAlign: 'center', marginBottom: '25px' }}>
                            <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 15px' }}>
                                <FaStar style={{ color: '#fbbf24', fontSize: '1.5rem' }} />
                            </div>
                            <h3 style={{ margin: 0 }}>Collector Review</h3>
                            <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '5px' }}>Shaping the value of <span style={{ fontWeight: 'bold', color: '#000' }}>{feedbackModal.paintingName}</span></p>
                        </div>

                        <div style={{ margin: '20px 0' }}>
                            <label style={{ display: 'block', textAlign: 'center', fontWeight: '600', marginBottom: '15px', color: '#475569' }}>Rating</label>
                            <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', fontSize: '2rem', cursor: 'pointer' }}>
                                {[1, 2, 3, 4, 5].map(star => (
                                    <span key={star} onClick={() => setFeedbackModal({ ...feedbackModal, rating: star })} style={{ color: star <= feedbackModal.rating ? '#fbbf24' : '#e2e8f0', transition: 'all 0.2s' }}>★</span>
                                ))}
                            </div>
                        </div>

                        <div style={{ marginTop: '25px' }}>
                            <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', color: '#475569' }}>Curator Note</label>
                            <textarea
                                rows="4"
                                placeholder="Your thoughts on the technique, composition, and arrival state..."
                                value={feedbackModal.comment}
                                onChange={(e) => setFeedbackModal({ ...feedbackModal, comment: e.target.value })}
                                style={{ width: '100%', padding: '15px', border: '2px solid #f1f5f9', borderRadius: '16px', resize: 'none' }}
                            ></textarea>
                        </div>

                        <div style={{ display: 'flex', gap: '12px', marginTop: '30px' }}>
                            <button className="btn btn-text" style={{ flex: 1, padding: '15px', borderRadius: '12px' }} onClick={() => setFeedbackModal({ ...feedbackModal, open: false })}>Dismiss</button>
                            <button className="btn btn-primary" style={{ flex: 2, padding: '15px', borderRadius: '12px', background: '#1e293b' }} onClick={submitFeedback}>Submit Testimony</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

const StatCard = ({ icon, label, value, color }) => (
    <div className="card" style={{ padding: '25px', display: 'flex', alignItems: 'center', gap: '20px', borderRadius: '24px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ background: `${color}15`, p: '15px', borderRadius: '18px', color: color, fontSize: '1.5rem' }}>
            {icon}
        </div>
        <div>
            <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#1e293b' }}>{value}</div>
            <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>{label}</div>
        </div>
        <div style={{ position: 'absolute', right: '-10px', top: '-10px', fontSize: '80px', color: `${color}08`, transform: 'rotate(-15deg)' }}>{icon}</div>
    </div>
);

const OrderCard = ({ order, artistOrder, onFeedback }) => {
    const getStatusTheme = (status) => {
        switch (status) {
            case 'pending': return { color: '#f59e0b', bg: '#fef3c7', icon: <FaClock />, label: 'Order Placed' };
            case 'accepted': return { color: '#3b82f6', bg: '#dbeafe', icon: <FaBoxOpen />, label: 'Artist Preparing' };
            case 'shipped': return { color: '#6366f1', bg: '#e0e7ff', icon: <FaShippingFast />, label: 'Shipped' };
            case 'delivered': return { color: '#10b981', bg: '#d1fae5', icon: <FaCheckCircle />, label: 'Delivered' };
            default: return { color: '#f59e0b', bg: '#fef3c7', icon: <FaClock />, label: 'Processing' };
        }
    };

    const currentStatus = artistOrder ? artistOrder.order_status : (order.delivery_status || 'pending');
    const statusTheme = getStatusTheme(currentStatus);

    const formatDate = (dateStr) => {
        if (!dateStr) return null;
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    // Progress steps
    const steps = ['pending', 'accepted', 'shipped', 'delivered'];
    const currentStep = steps.indexOf(currentStatus);

    return (
        <div style={{
            display: 'flex', flexDirection: 'column', gap: '15px', padding: '25px', borderRadius: '20px', background: 'white',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.03)', border: '1px solid #f1f5f9'
        }}>
            <div style={{ display: 'flex', gap: '20px' }}>
                <img src={order.image_url} alt={order.title} style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '16px' }} />
                <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <div style={{ fontWeight: '800', fontSize: '1.2rem', color: '#1e293b' }}>{order.title}</div>
                            <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Variant: {order.size || '12×16'} Selection</div>
                            {artistOrder && <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '3px' }}>By: {artistOrder.artist_name}</div>}
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: '1.2rem', color: '#1e293b', fontWeight: '800' }}>₹{order.price}</div>
                            <div style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 'bold' }}>ACQUIRED</div>
                        </div>
                    </div>

                    <div style={{ marginTop: '15px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <div style={{
                            display: 'inline-flex', alignItems: 'center', gap: '8px',
                            padding: '6px 12px', borderRadius: '50px',
                            background: statusTheme.bg, color: statusTheme.color,
                            fontSize: '0.75rem', fontWeight: '800'
                        }}>
                            {statusTheme.icon} {statusTheme.label}
                        </div>
                    </div>
                </div>
            </div>

            {/* Progress Bar */}
            <div style={{ padding: '0 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', marginBottom: '5px' }}>
                    {/* Line */}
                    <div style={{ position: 'absolute', top: '12px', left: '25px', right: '25px', height: '3px', background: '#e2e8f0', zIndex: 0 }}></div>
                    <div style={{ position: 'absolute', top: '12px', left: '25px', height: '3px', background: '#10b981', zIndex: 1, width: `${(currentStep / (steps.length - 1)) * (100 - 14)}%`, transition: 'width 0.5s' }}></div>
                    {steps.map((step, i) => (
                        <div key={step} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2, flex: 1 }}>
                            <div style={{
                                width: '26px', height: '26px', borderRadius: '50%',
                                background: i <= currentStep ? '#10b981' : '#e2e8f0',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: '#fff', fontSize: '0.7rem', fontWeight: 'bold',
                                transition: 'background 0.3s'
                            }}>
                                {i <= currentStep ? '✓' : i + 1}
                            </div>
                            <span style={{ fontSize: '0.7rem', color: i <= currentStep ? '#10b981' : '#94a3b8', marginTop: '6px', textTransform: 'capitalize', fontWeight: i === currentStep ? 'bold' : 'normal' }}>
                                {step === 'accepted' ? 'Preparing' : step}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Tracking Info */}
            {artistOrder && artistOrder.courier_name && (
                <div style={{ padding: '12px 18px', background: '#f0fdf4', borderRadius: '12px', border: '1px solid #bbf7d0', fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                        📦 <strong>{artistOrder.courier_name}</strong> — Tracking: <strong style={{ color: '#1565c0', letterSpacing: '0.5px' }}>{artistOrder.tracking_number}</strong>
                    </div>
                    {artistOrder.shipped_date && (
                        <span style={{ color: '#888', fontSize: '0.8rem' }}>Shipped on {formatDate(artistOrder.shipped_date)}</span>
                    )}
                </div>
            )}

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '12px' }}>
                <button className="btn" style={{ padding: '8px 16px', borderRadius: '10px', fontSize: '0.8rem', background: '#f1f5f9', color: '#475569', fontWeight: 'bold', border: 'none' }} onClick={onFeedback}>
                    <FaStar style={{ marginRight: '6px' }} /> Record Testimony
                </button>
            </div>
        </div>
    );
};

export default OrderHistory;
