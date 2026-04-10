import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import { FaCreditCard, FaLock, FaCheckCircle } from 'react-icons/fa';
import PopUp from '../components/PopUp';

const Checkout = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [paymentDone, setPaymentDone] = useState(false);
    const [alert, setAlert] = useState({ open: false, message: '', type: 'error' });

    const showAlert = (message, type = 'error') => {
        setAlert({ open: true, message, type });
    };

    const [formData, setFormData] = useState({
        // Address
        addressLine: '',
        city: '',
        state: '',
        zip: ''
    });

    const loadRazorpay = () => {
        return new Promise((resolve) => {
            if (window.Razorpay) {
                resolve(true);
                return;
            }
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => {
                resolve(true);
            };
            script.onerror = () => {
                resolve(false);
            };
            document.body.appendChild(script);
        });
    };

    useEffect(() => {
        if (user) fetchCart();
    }, [user]);

    const fetchCart = async () => {
        try {
            const res = await api.get(`/cart/${user.user_id}`);
            setCartItems(res.data);
            if (res.data.length === 0) navigate('/cart');
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const calculateTotal = () => {
        return cartItems.reduce((acc, item) => acc + parseFloat(item.price), 0);
    };

    const handlePayment = async (e) => {
        e.preventDefault();

        // Basic validation
        if (!formData.addressLine || !formData.city || !formData.zip) {
            showAlert('Please fill in your shipping address.');
            return;
        }

        setProcessing(true);

        const res = await loadRazorpay();

        if (!res) {
            showAlert('Razorpay SDK failed to load. Are you online?');
            setProcessing(false);
            return;
        }

        const amount = calculateTotal();
        const deliveryAddress = `${formData.addressLine}, ${formData.city}, ${formData.state} - ${formData.zip}`;

        try {
            // ** Step 1: Request an Order ID from our backend **
            const orderRes = await api.post('/cart/create-razorpay-order', {
                amount: amount
            });

            const order_id = orderRes.data.order_id;
            const razorpay_key = orderRes.data.razorpay_key;

            if (orderRes.data.error) {
                showAlert("Order creation failed: " + orderRes.data.error);
                setProcessing(false);
                return;
            }

            // ** Step 2: Configure the REAL Razorpay options interface **
            const options = {
                key: razorpay_key, // Dynamically set from backend .env
                amount: Math.round(amount * 100), // Amount is in paise/subunits
                currency: "INR",
                name: "Digital Art Gallery",
                description: "Acquisition Transaction",
                image: "https://cdn-icons-png.flaticon.com/512/3659/3659899.png",
                order_id: order_id, // Passed from backend order creation
                handler: async function (response) {
                    try {
                        const cartId = cartItems[0].cart_id;
                        await api.post('/cart/checkout', {
                            user_id: user.user_id,
                            cart_id: cartId,
                            amount: amount,
                            delivery_address: deliveryAddress,
                            delivery_city: formData.city,
                            delivery_state: formData.state,
                            delivery_pincode: formData.zip,
                            payment_id: response.razorpay_payment_id,
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_signature: response.razorpay_signature
                        });
                        setPaymentDone(true);
                    } catch (err) {
                        showAlert('Order completion failed: ' + (err.response?.data?.error || 'Unknown error'));
                    } finally {
                        setProcessing(false);
                    }
                },
                prefill: {
                    name: user.name,
                    email: user.email,
                    contact: (user.phone || "").replace(/[^\d+]/g, '') || "9999999999"
                },
                theme: {
                    color: "#2ecc71"
                }
            };

            const rzp = new window.Razorpay(options);

            rzp.on('payment.failed', function (response) {
                showAlert('Payment failed! Reason: ' + response.error.description);
                setProcessing(false);
            });

            rzp.open();

        } catch (error) {
            console.error("Order creation setup failed", error);
            const backendError = error.response?.data?.error || error.message;
            showAlert(`Payment Initialization Failed: ${backendError}`);
            setProcessing(false);
        }
    };

    if (loading) return <div className="container page">Loading...</div>;

    if (paymentDone) {
        return (
            <div className="page container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
                <div className="card" style={{ textAlign: 'center', padding: '60px', maxWidth: '500px', animation: 'scaleIn 0.5s ease-out' }}>
                    <FaCheckCircle style={{ fontSize: '5rem', color: '#2ecc71', marginBottom: '20px' }} />
                    <h2 style={{ marginBottom: '15px' }}>Payment Successful!</h2>
                    <p style={{ color: '#666', marginBottom: '30px', lineHeight: '1.6' }}>
                        Your payment has been processed successfully. Your art is being prepared for delivery!
                    </p>
                    <button onClick={() => navigate('/customer/dashboard')} className="btn btn-primary" style={{ width: '100%' }}>
                        View My Orders
                    </button>
                    <button onClick={() => navigate('/gallery')} className="btn btn-text" style={{ marginTop: '15px' }}>
                        Continue Shopping
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="page container" style={{ padding: '60px 20px' }}>
            <PopUp
                message={alert.message}
                type={alert.type}
                isOpen={alert.open}
                onClose={() => setAlert({ ...alert, open: false })}
            />
            <h2 className="section-title" style={{ marginBottom: '40px' }}>Complete Your Acquisition</h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '40px' }}>

                {/* Left: Forms */}
                <div>
                    <form onSubmit={handlePayment}>
                        {/* Address Section */}
                        <div className="card" style={{ padding: '40px', marginBottom: '30px' }}>
                            <h3 style={{ marginBottom: '20px' }}>Shipping Address</h3>
                            <div className="input-group">
                                <label>Street Address</label>
                                <input
                                    type="text"
                                    value={formData.addressLine}
                                    onChange={(e) => setFormData({ ...formData, addressLine: e.target.value })}
                                    placeholder="123 Art Avenue"
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2" style={{ gap: '20px' }}>
                                <div className="input-group">
                                    <label>City</label>
                                    <input
                                        type="text"
                                        value={formData.city}
                                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="input-group">
                                    <label>State</label>
                                    <input
                                        type="text"
                                        value={formData.state}
                                        onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="input-group">
                                <label>Zip Code</label>
                                <input
                                    type="text"
                                    value={formData.zip}
                                    onChange={(e) => setFormData({ ...formData, zip: e.target.value })}
                                    required
                                    style={{ width: '50%' }}
                                />
                            </div>
                        </div>

                        {/* Payment Section */}
                        <div className="card" style={{ padding: '40px', background: 'linear-gradient(to bottom right, #ffffff, #fcfcfc)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
                                <FaCheckCircle style={{ fontSize: '1.5rem', color: '#3399cc' }} />
                                <h3 style={{ margin: 0 }}>Razorpay Secure Checkout</h3>
                            </div>

                            <p style={{ color: '#666', marginBottom: '30px', lineHeight: '1.6' }}>
                                You will be redirected to the secure Razorpay payment gateway to complete your transaction using credit, debit, or UPI.
                            </p>

                            <div style={{ background: '#f8f9fa', padding: '20px', borderRadius: '8px', marginBottom: '30px', display: 'flex', gap: '15px', alignItems: 'center' }}>
                                <FaLock style={{ color: '#27ae60' }} />
                                <span style={{ fontSize: '0.85rem', color: '#555' }}>Your payment interface is encrypted and secured by Razorpay infrastructure.</span>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                style={{ width: '100%', padding: '18px', fontSize: '1.1rem', borderRadius: '50px' }}
                                disabled={processing}
                            >
                                {processing ? 'Processing Payment...' : `Pay ₹${calculateTotal()}`}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Right: Summary Recap */}
                <div>
                    <div className="card" style={{ padding: '30px' }}>
                        <h3 style={{ marginBottom: '20px' }}>Investment Summary</h3>
                        <div style={{ maxHeight: '300px', overflowY: 'auto', marginBottom: '20px', pr: '10px' }}>
                            {cartItems.map(item => (
                                <div key={item.child_id} style={{ display: 'flex', gap: '15px', marginBottom: '15px', paddingBottom: '15px', borderBottom: '1px solid #f0f0f0' }}>
                                    <img src={item.image_url} alt={item.title} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '6px' }} />
                                    <div>
                                        <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{item.title} ({item.size})</div>
                                        <div style={{ color: 'var(--primary-color)', fontWeight: 'bold' }}>₹{item.price}</div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                            <span style={{ color: '#666' }}>Artworks ({cartItems.length})</span>
                            <span style={{ fontWeight: '600' }}>₹{calculateTotal()}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                            <span style={{ color: '#666' }}>Insurance & Logistics</span>
                            <span style={{ color: '#27ae60', fontWeight: 'bold' }}>COMPLIMENTARY</span>
                        </div>

                        <div style={{ paddingTop: '20px', borderTop: '2px solid #eee' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>Total Amount</span>
                                <span style={{ fontWeight: 'bold', fontSize: '1.5rem', color: 'var(--primary-color)' }}>₹{calculateTotal()}</span>
                            </div>
                        </div>
                    </div>

                    <div style={{ marginTop: '20px', textAlign: 'center', padding: '20px', border: '1px dashed #ccc', borderRadius: '8px' }}>
                        <p style={{ fontSize: '0.8rem', color: '#666', fontStyle: 'italic' }}>
                            "Owning art is not just a purchase, but an investment in creativity."
                        </p>
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes scaleIn {
                    from { transform: scale(0.9); opacity: 0; }
                    to { transform: scale(1); opacity: 1; }
                }
            `}</style>
        </div>
    );
};

export default Checkout;
