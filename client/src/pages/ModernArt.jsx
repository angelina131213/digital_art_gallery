import React, { useEffect, useState } from 'react';
import api from '../api';
import PaintingCard from '../components/PaintingCard';

const ModernArt = () => {
    const [paintings, setPaintings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch paintings specifically for Modern Art
        // Since we might not know the ID, we can fetch all and filter client side OR fetch categories first.
        // For efficiency/simplicity in this demo, let's assume we fetch all and filter or the backend supports name filtering.
        // Let's try to fetch categories to find the ID, then fetch paintings.
        const fetchModernPaintings = async () => {
            try {
                // 1. Get Categories to find "Modern Art" ID
                const catRes = await api.get('/paintings/categories');
                const modernCat = catRes.data.find(c => c.category_name === 'Modern Art');

                if (modernCat) {
                    // 2. Fetch paintings for this category
                    const paintRes = await api.get(`/paintings/?category_id=${modernCat.category_id}`);
                    setPaintings(paintRes.data);
                }
            } catch (err) {
                console.error("Failed to load Modern Art", err);
            } finally {
                setLoading(false);
            }
        };

        fetchModernPaintings();
    }, []);

    return (
        <div className="page" style={{ paddingTop: '60px', paddingBottom: '80px' }}>
            <div className="container">
                <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                    <h1 className="section-title">Modern Art Collection</h1>
                    <p style={{ color: 'gray', maxWidth: '600px', margin: '0 auto' }}>
                        Explore the radical shifts and innovative styles that define the modern era.
                    </p>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '50px' }}>Loading...</div>
                ) : paintings.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '50px', color: 'gray' }}>
                        <h3>No Modern Art pieces found at the moment.</h3>
                    </div>
                ) : (
                    <div className="grid grid-cols-4">
                        {paintings.map(p => (
                            <PaintingCard key={p.painting_id} painting={p} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ModernArt;
