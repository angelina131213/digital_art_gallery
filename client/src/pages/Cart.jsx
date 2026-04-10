import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import PopUp from '../components/PopUp';

const Cart = () => {
    const { user } = useAuth();
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const [alert, setAlert] = useState({ open: false, message: '', type: 'success' });

    const showAlert = (message, type = 'success') => {
        setAlert({ open: true, message, type });
    };

    useEffect(() => {
        if (user) fetchCart();
    }, [user]);

    const fetchCart = async () => {
        try {
            const res = await api.get(`/cart/${user.user_id}`);
            setCartItems(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const calculateTotal = () => {
        return cartItems.reduce((acc, item) => acc + parseFloat(item.price), 0);
    };

    const handleCheckout = () => {
        if (cartItems.length === 0) return;
        navigate('/checkout');
    };

    const removeItem = async (childId) => {
        try {
            await api.delete('/cart/remove', { data: { child_id: childId } });
            setCartItems(cartItems.filter(item => item.child_id !== childId));
        } catch (err) {
            console.error("Failed to remove item:", err);
            showAlert("Failed to remove item.", "error");
        }
    };

    return (
        <div className="page container" style={{ paddingTop: '50px' }}>
            <PopUp
                message={alert.message}
                type={alert.type}
                isOpen={alert.open}
                onClose={() => setAlert({ ...alert, open: false })}
            />
            <h2 className="section-title">Your Art Collection</h2>

            {loading ? (
                <div>Loading...</div>
            ) : cartItems.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px', background: 'white', borderRadius: '8px', boxShadow: 'var(--shadow-sm)' }}>
                    <p style={{ fontSize: '1.5rem', marginBottom: '20px' }}>Your cart is empty.</p>
                    <button onClick={() => navigate('/gallery')} className="btn btn-primary">Browse Gallery</button>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '40px' }}>
                    {/* Items List */}
                    <div>
                        {cartItems.map(item => (
                            <div key={item.child_id} className="card" style={{ display: 'flex', padding: '20px', marginBottom: '20px', alignItems: 'center' }}>
                                <img src={item.image_url} alt={item.title} style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '8px' }} />
                                <div style={{ marginLeft: '25px', flex: 1 }}>
                                    <h3 style={{ marginBottom: '5px' }}>{item.title}</h3>
                                    <p style={{ color: 'gray' }}>Size: {item.size || '12×16'} inches</p>
                                    <div style={{ marginTop: '10px', fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>
                                        ₹{item.price}
                                    </div>
                                </div>
                                <button
                                    onClick={() => removeItem(item.child_id)}
                                    className="btn btn-text"
                                    style={{ color: '#c0392b', fontSize: '0.9rem', cursor: 'pointer' }}
                                >
                                    Remove
                                </button>
                            </div>
                        ))}
                    </div>
                    {/* Summary Card */}
                    <div className="card" style={{ padding: '30px', height: 'fit-content' }}>
                        <h3 style={{ marginBottom: '20px', borderBottom: '1px solid #eee', paddingBottom: '15px' }}>Order Summary</h3>

                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                            <span style={{ color: 'gray' }}>Subtotal ({cartItems.length} items)</span>
                            <span>₹{calculateTotal()}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '25px' }}>
                            <span style={{ color: 'gray' }}>Shipping & Handling</span>
                            <span style={{ color: 'green' }}>Free</span>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px', borderTop: '2px solid #eee', paddingTop: '20px' }}>
                            <span style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>Total</span>
                            <span style={{ fontWeight: 'bold', fontSize: '1.5rem', color: 'var(--primary-color)' }}>₹{calculateTotal()}</span>
                        </div>

                        <button onClick={handleCheckout} className="btn btn-primary" style={{ width: '100%', padding: '15px', borderRadius: '50px' }}>
                            Secure Checkout
                        </button>
                        <p style={{ textAlign: 'center', fontSize: '0.8rem', color: 'gray', marginTop: '15px' }}>
                            🔒 Encrypted Payment
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Cart;
