import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PaintingCard from '../components/PaintingCard';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const Home = () => {
    const { user } = useAuth();
    const [featuredPaintings, setFeaturedPaintings] = useState([]);

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    const isAdmin = user?.user_type === 'admin';
    const isDelivery = user?.user_type === 'delivery';
    const showConsumerContent = !isAdmin && !isDelivery;

    useEffect(() => {
        // Fetch Featured
        api.get('/home/featured')
            .then(res => setFeaturedPaintings(res.data))
            .catch(err => console.error("Failed to load featured art", err));

        // Fetch Categories
        api.get('/paintings/categories')
            .then(res => {
                if (res.data && res.data.length > 0) {
                    setCategories(res.data);
                } else {
                    // Fallback if DB is empty
                    setCategories([
                        { category_id: 1, category_name: 'Modern Art' },
                        { category_id: 2, category_name: 'Abstract' },
                        { category_id: 3, category_name: 'Nature' },
                        { category_id: 4, category_name: 'Portrait' }
                    ]);
                }
            })
            .catch(err => {
                console.error("Failed to load categories, using fallback", err);
                setCategories([
                    { category_id: 1, category_name: 'Modern Art' },
                    { category_id: 2, category_name: 'Abstract' },
                    { category_id: 3, category_name: 'Nature' },
                    { category_id: 4, category_name: 'Portrait' }
                ]);
            })
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="home-page">
            {/* Premium Hero Section */}
            <section style={{
                height: '90vh',
                background: 'linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.6)), url("https://images.unsplash.com/photo-1547891654-e66ed7ebb968?q=80&w=2070&auto=format&fit=crop")',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundAttachment: 'fixed',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                textAlign: 'center',
                color: 'white',
                padding: '0 20px'
            }}>
                <span style={{
                    color: 'var(--secondary-color)', textTransform: 'uppercase', letterSpacing: '4px', marginBottom: '20px', fontWeight: '600'
                }}>
                    Welcome to ArtGallery
                </span>
                <h1 style={{
                    fontSize: '5rem', marginBottom: '30px', fontWeight: '700', lineHeight: 1.1, maxWidth: '1000px',
                    textShadow: '0 4px 10px rgba(0,0,0,0.3)'
                }}>
                    {isAdmin ? "Authority Portal" : isDelivery ? "Logistics Hub" : "Discover Art. Support Artists. Own Creativity."}
                </h1>
                <p style={{ fontSize: '1.4rem', marginBottom: '50px', maxWidth: '700px', color: '#f0f0f0' }}>
                    {isAdmin ? "Manage the gallery ecosystem, approve artists, and oversee global operations." :
                        isDelivery ? "Access your route manifests and ensure safe arrival of precious masterpieces." :
                            "Explore a curated collection of original paintings and digital art from independent artists around the world."}
                </p>
                <div style={{ display: 'flex', gap: '20px' }}>
                    {showConsumerContent ? (
                        <>
                            <Link to="/gallery" className="btn btn-primary" style={{ padding: '18px 50px', fontSize: '1.1rem', borderRadius: '50px' }}>
                                Explore Gallery
                            </Link>
                            <Link to="/register" className="btn btn-outline" style={{ padding: '18px 50px', fontSize: '1.1rem', color: 'white', borderColor: 'white', borderRadius: '50px' }}>
                                Become an Artist
                            </Link>
                        </>
                    ) : (
                        <Link to={isAdmin ? "/admin/dashboard" : "/delivery/dashboard"} className="btn btn-primary" style={{ padding: '18px 50px', fontSize: '1.1rem', borderRadius: '50px' }}>
                            Access Dashboard
                        </Link>
                    )}
                </div>
            </section>

            {showConsumerContent && (
                <>
                    {/* Categories Preview */}
                    <section className="container" style={{ padding: '100px 20px' }}>
                        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                            <h2 className="section-title">Browse by Category</h2>
                            <p style={{ color: 'gray', marginTop: '-30px' }}>Find the perfect piece that speaks to you</p>
                        </div>

                        <div className="grid grid-cols-4">
                            {categories.map((cat, i) => (
                                <Link
                                    to={`/gallery?category=${cat.category_id}`}
                                    key={cat.category_id}
                                    style={{ textDecoration: 'none', color: 'inherit' }}
                                >
                                    <div className="card category-card" style={{
                                        height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        background: i % 4 === 0 ? '#ffe5d9' : i % 4 === 1 ? '#d0f4de' : i % 4 === 2 ? '#a9def9' : '#e4c1f9',
                                        cursor: 'pointer', transition: 'transform 0.2s'
                                    }}>
                                        <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{cat.category_name}</h3>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>

                    {/* Featured Artwork */}
                    <section style={{ background: '#f9f9f9', padding: '100px 0' }}>
                        <div className="container">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', marginBottom: '60px' }}>
                                <div>
                                    <h2 className="section-title" style={{ textAlign: 'left', marginBottom: '10px' }}>Featured Masterpieces</h2>
                                    <p style={{ color: 'gray' }}>Hand-picked selections just for this week</p>
                                </div>
                                <Link to="/gallery" style={{ color: 'var(--primary-color)', fontWeight: 'bold', textDecoration: 'underline' }}>View All Works</Link>
                            </div>

                            <div className="grid grid-cols-4">
                                {featuredPaintings.map(p => (
                                    <PaintingCard key={p.painting_id} painting={p} />
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* CTA Section */}
                    <section style={{ padding: '100px 0', textAlign: 'center', background: 'var(--primary-color)', color: 'white' }}>
                        <div className="container">
                            <h2 style={{ fontSize: '3rem', marginBottom: '20px' }}>Join Our Community</h2>
                            <p style={{ fontSize: '1.2rem', marginBottom: '40px', opacity: 0.9 }}>
                                Whether you're an artist looking to sell or a collector looking to buy, we have a place for you.
                            </p>
                            <Link to="/register" className="btn" style={{
                                background: 'white', color: 'var(--primary-color)', padding: '18px 60px', borderRadius: '50px', fontWeight: 'bold', fontSize: '1.1rem'
                            }}>
                                Get Started Today
                            </Link>
                        </div>
                    </section>
                </>
            )}
        </div>
    );
};

export default Home;
