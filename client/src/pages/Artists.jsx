import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import '../ArtisticStyle.css';

const Artists = () => {
    const [artists, setArtists] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchArtists = async () => {
            try {
                const response = await api.get('/artists/');
                setArtists(response.data);
                setLoading(false);
            } catch (err) {
                console.error("Error fetching artists:", err);
                setError("Failed to load artists. Please try again later.");
                setLoading(false);
            }
        };

        fetchArtists();
    }, []);

    if (loading) return (
        <div className="container" style={{ textAlign: 'center', marginTop: '100px' }}>
            <div className="loader"></div>
            <p style={{ fontFamily: 'Playfair Display', fontSize: '1.5rem', marginTop: '20px' }}>Curating the talent...</p>
        </div>
    );

    if (error) return (
        <div className="container" style={{ textAlign: 'center', marginTop: '100px', color: 'var(--secondary-color)' }}>
            <p style={{ fontSize: '1.2rem' }}>{error}</p>
        </div>
    );

    return (
        <div className="page artist-page-bg" style={{ paddingBottom: '100px', minHeight: '100vh' }}>
            {/* Artistic Header */}
            <div className="colorful-header" style={{ marginBottom: '60px' }}>
                <h1 style={{ fontSize: '4rem', marginBottom: '15px' }}>Meet Our Visionaries</h1>
                <p style={{ fontSize: '1.2rem', opacity: 0.9 }}>Discover the creative minds fueling the next evolution of contemporary art.</p>
            </div>

            <div className="container">
                {artists.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '80px', background: 'white', borderRadius: '20px', boxShadow: 'var(--shadow-md)' }}>
                        <div style={{ fontSize: '4rem', marginBottom: '20px' }}>🎭</div>
                        <h3 style={{ fontSize: '2rem', marginBottom: '15px' }}>No artists found.</h3>
                        <p style={{ color: '#666', fontSize: '1.1rem', marginBottom: '30px' }}>Be the first visionary to join our growing community!</p>
                        <Link to="/register" className="btn btn-primary" style={{ padding: '15px 40px', borderRadius: '30px' }}>Join as an Artist</Link>
                    </div>
                ) : (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                        gap: '40px'
                    }}>
                        {artists.map(artist => (
                            <div key={artist.user_id} className="card glass-card" style={{
                                padding: '0',
                                overflow: 'hidden',
                                transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                                border: 'none',
                                background: 'white'
                            }}>
                                <div style={{
                                    height: '240px',
                                    background: artist.profile_image ? `url(${artist.profile_image}) center/cover` : 'linear-gradient(135deg, #FF9A8B 0%, #FF6A88 55%, #FF99AC 100%)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    position: 'relative'
                                }}>
                                    {!artist.profile_image && <span style={{ fontSize: '4rem', color: 'white', fontWeight: 'bold', textShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>{artist.name.charAt(0)}</span>}
                                    <div style={{
                                        position: 'absolute',
                                        bottom: '0',
                                        left: '0',
                                        right: '0',
                                        height: '50%',
                                        background: 'linear-gradient(to top, rgba(0,0,0,0.4), transparent)'
                                    }}></div>
                                </div>

                                <div style={{ padding: '30px', position: 'relative' }}>
                                    <h3 style={{ margin: '0 0 12px 0', fontSize: '1.6rem', color: 'var(--primary-color)' }}>{artist.name}</h3>
                                    <p style={{
                                        color: '#555',
                                        fontSize: '0.95rem',
                                        lineHeight: '1.6',
                                        height: '60px',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        display: '-webkit-box',
                                        WebkitLineClamp: '3',
                                        WebkitBoxOrient: 'vertical',
                                        marginBottom: '25px'
                                    }}>
                                        {artist.bio || "Crafting masterpieces through vision and soul."}
                                    </p>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <Link to={`/gallery?artist_id=${artist.user_id}`} className="btn-text" style={{
                                            color: 'var(--secondary-color)',
                                            fontWeight: 'bold',
                                            textTransform: 'uppercase',
                                            letterSpacing: '1px',
                                            fontSize: '0.85rem'
                                        }}>
                                            Portfolio Exploration &rarr;
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Artists;
