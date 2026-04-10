import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import PopUp from '../components/PopUp';

const PaintingDetail = () => {
    const { id } = useParams();
    const [painting, setPainting] = useState(null);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const navigate = useNavigate();
    const [alertState, setAlertState] = useState({ open: false, message: '', type: 'success' });

    const showAlert = (message, type = 'success') => {
        setAlertState({ open: true, message, type });
    };

    const [selectedSize, setSelectedSize] = useState('');
    const [selectedPrice, setSelectedPrice] = useState(0);

    useEffect(() => {
        api.get(`/paintings/${id}`)
            .then(res => {
                setPainting(res.data);
                if (res.data.sizes && res.data.sizes.length > 0) {
                    setSelectedSize(res.data.sizes[0].size_label);
                    setSelectedPrice(res.data.sizes[0].price);
                } else {
                    setSelectedPrice(res.data.price);
                    setSelectedSize('Standard');
                }
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, [id]);

    const addToCart = async () => {
        if (!user) {
            showAlert("Please login to purchase artwork.", "info");
            setTimeout(() => navigate('/login'), 2000);
            return;
        }
        if (user.user_type !== 'customer') {
            showAlert("Only customers can purchase artwork.", "error");
            return;
        }

        try {
            await api.post('/cart/add', {
                user_id: user.user_id,
                painting_id: painting.painting_id,
                price: selectedPrice,
                size: selectedSize
            });
            showAlert('Splendid choice! Added to your collection.', 'success');
        } catch (err) {
            console.error(err);
            const errMsg = err.response?.data?.error || 'Could not add to cart. It might already be there or sold.';
            showAlert(errMsg, 'error');
        }
    };

    if (loading) return <div className="page container" style={{ textAlign: 'center', padding: '50px' }}>Loading...</div>;
    if (!painting) return <div className="page container" style={{ textAlign: 'center', padding: '50px' }}>Painting not found.</div>;

    return (
        <div className="page" style={{ padding: '60px 0', background: '#f8f9fa' }}>
            <PopUp
                message={alertState.message}
                type={alertState.type}
                isOpen={alertState.open}
                onClose={() => setAlertState({ ...alertState, open: false })}
            />
            <div className="container">
                <div className="card" style={{ display: 'flex', flexDirection: 'row', overflow: 'hidden', minHeight: '600px', boxShadow: 'var(--shadow-lg)' }}>

                    {/* Image Section */}
                    <div style={{ flex: '1.2', background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <img
                            src={painting.image_url || 'https://via.placeholder.com/600x800?text=Art'}
                            alt={painting.title}
                            style={{ maxWidth: '100%', maxHeight: '600px', objectFit: 'contain' }}
                        />
                    </div>

                    {/* Details Section */}
                    <div style={{ flex: '1', padding: '50px', display: 'flex', flexDirection: 'column', justifyContent: 'center', background: 'white' }}>
                        <div>
                            <span style={{
                                color: 'var(--secondary-color)', fontWeight: 'bold', textTransform: 'uppercase',
                                letterSpacing: '2px', fontSize: '0.9rem', display: 'block', marginBottom: '10px'
                            }}>
                                {painting.category_name}
                            </span>

                            <h1 style={{ fontSize: '3rem', margin: '0 0 10px 0', color: 'var(--primary-color)', lineHeight: '1.2' }}>{painting.title}</h1>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
                                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: 'gray' }}>
                                    {painting.artist_name.charAt(0)}
                                </div>
                                <div>
                                    <span style={{ display: 'block', fontSize: '0.9rem', color: 'gray' }}>Created by</span>
                                    <span
                                        style={{ fontWeight: 'bold', fontSize: '1.1rem', cursor: 'pointer', color: 'var(--primary-color)', textDecoration: 'underline' }}
                                        onClick={() => navigate(`/artist/${painting.artist_id}`)}
                                    >
                                        {painting.artist_name}
                                    </span>
                                </div>
                                {painting.materials && (
                                    <div style={{ marginLeft: 'auto', background: '#fef3c7', padding: '5px 15px', borderRadius: '50px', border: '1px solid #fcd34d' }}>
                                        <span style={{ fontSize: '0.8rem', color: '#92400e', fontWeight: 'bold' }}>Material: {painting.materials}</span>
                                    </div>
                                )}
                            </div>

                            <div style={{ width: '50px', height: '3px', background: 'var(--secondary-color)', marginBottom: '30px' }}></div>

                            <p style={{ fontSize: '1.1rem', lineHeight: '1.8', marginBottom: '40px', color: '#555' }}>
                                {painting.description || 'No description available for this masterpiece.'}
                            </p>
                        </div>

                        <div style={{ marginTop: 'auto', borderTop: '1px solid #eee', paddingTop: '30px' }}>
                            <div style={{ marginBottom: '25px' }}>
                                <span style={{ display: 'block', fontSize: '1rem', fontWeight: 'bold', marginBottom: '15px' }}>Select Size:</span>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    {painting.sizes && painting.sizes.length > 0 ? painting.sizes.map((s, index) => (
                                        <label
                                            key={index}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                padding: '12px 15px',
                                                border: selectedSize === s.size_label ? '2px solid var(--primary-color)' : '1px solid #ddd',
                                                borderRadius: '8px',
                                                cursor: s.stock > 0 ? 'pointer' : 'not-allowed',
                                                background: selectedSize === s.size_label ? '#f0f8ff' : 'transparent',
                                                transition: 'all 0.2s',
                                                boxShadow: selectedSize === s.size_label ? '0 4px 6px rgba(0,0,0,0.05)' : 'none',
                                                opacity: s.stock <= 0 ? 0.6 : 1
                                            }}
                                        >
                                            <input
                                                type="radio"
                                                name="size_selector"
                                                value={s.size_label}
                                                checked={selectedSize === s.size_label}
                                                onChange={() => {
                                                    if (s.stock > 0) {
                                                        setSelectedSize(s.size_label);
                                                        setSelectedPrice(s.price);
                                                    }
                                                }}
                                                disabled={s.stock <= 0}
                                                style={{ marginRight: '15px', transform: 'scale(1.2)' }}
                                            />
                                            <span style={{ flex: 1, fontSize: '1.1rem', fontWeight: selectedSize === s.size_label ? 'bold' : 'normal' }}>
                                                {s.size_label}
                                                {s.stock <= 0 && <span style={{ marginLeft: '10px', fontSize: '0.8rem', background: '#ffebee', color: '#c62828', padding: '2px 6px', borderRadius: '4px' }}>Out of Stock</span>}
                                                {s.stock > 0 && s.stock <= 2 && <span style={{ marginLeft: '10px', fontSize: '0.8rem', background: '#fff3e0', color: '#e65100', padding: '2px 6px', borderRadius: '4px' }}>Only {s.stock} left</span>}
                                            </span>
                                            <span style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>₹{s.price}</span>
                                        </label>
                                    )) : (
                                        <div style={{ padding: '15px', background: '#f8f9fa', borderRadius: '8px', border: '1px solid #ddd' }}>
                                            <span style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>Standard Size</span>
                                            <span style={{ float: 'right', fontSize: '1.1rem', fontWeight: 'bold' }}>₹{painting.price}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {(() => {
                                let parsedExtras = [];
                                try {
                                    if (painting.extras) {
                                        parsedExtras = JSON.parse(painting.extras);
                                    }
                                } catch (e) {
                                    console.error("Error parsing extras", e);
                                }

                                return parsedExtras.length > 0 ? (
                                    <div style={{ background: '#fcfcfc', border: '1px dashed #ccc', padding: '15px', borderRadius: '8px', marginBottom: '25px' }}>
                                        <div style={{ fontWeight: 'bold', color: 'var(--primary-color)', marginBottom: '10px' }}>✨ Exclusive Launch Offer Extras Included:</div>
                                        <ul style={{ listStyleType: 'none', padding: 0, margin: 0, fontSize: '0.9rem', color: '#555', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            {parsedExtras.map((extra, idx) => (
                                                <li key={idx}>✔️ {extra}</li>
                                            ))}
                                        </ul>
                                    </div>
                                ) : null;
                            })()}

                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div>
                                    <span style={{ display: 'block', fontSize: '0.9rem', color: 'gray' }}>Total Price</span>
                                    <span style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>₹{selectedPrice}</span>
                                </div>

                                {painting.status === 'sold' ? (
                                    <button className="btn" disabled style={{ background: '#e0e0e0', color: '#999', cursor: 'not-allowed', padding: '15px 40px' }}>
                                        Sold Out
                                    </button>
                                ) : (!user || user.user_type === 'customer') ? (
                                    <button onClick={addToCart} className="btn btn-primary" style={{ padding: '15px 40px', fontSize: '1.2rem', borderRadius: '4px' }}>
                                        Add to Cart
                                    </button>
                                ) : null}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaintingDetail;
