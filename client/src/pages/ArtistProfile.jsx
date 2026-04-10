import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import PaintingCard from '../components/PaintingCard';
import '../ArtisticStyle.css';

const ArtistProfile = () => {
    const { id } = useParams();
    const [artist, setArtist] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchArtist = async () => {
            try {
                const res = await axios.get(`http://127.0.0.1:5000/api/artists/${id}`);
                setArtist(res.data);
                setLoading(false);
            } catch (err) {
                console.error("Error fetching artist:", err);
                setLoading(false);
            }
        };

        if (id) {
            fetchArtist();
        }
    }, [id]);

    if (loading) return (
        <div className="page container" style={{ padding: '100px', textAlign: 'center' }}>
            <div className="loader"></div>
            <p style={{ fontFamily: 'Playfair Display', fontSize: '1.2rem', marginTop: '20px' }}>Unveiling the portfolio...</p>
        </div>
    );

    if (!artist) return (
        <div className="page container" style={{ padding: '100px', textAlign: 'center' }}>
            <h2 style={{ color: 'var(--secondary-color)' }}>Artist not found.</h2>
            <button onClick={() => navigate('/artists')} className="btn btn-primary" style={{ marginTop: '20px' }}>Back to Visionaries</button>
        </div>
    );

    return (
        <div className="page artist-page-bg" style={{ paddingBottom: '100px' }}>
            {/* Artistic Header Background */}
            <div className="colorful-header" style={{ height: '300px', padding: '0', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', marginBottom: '80px', borderRadius: '0' }}>
                <div style={{ transform: 'translateY(50%)', position: 'relative' }}>
                    <div style={{
                        width: '180px',
                        height: '180px',
                        borderRadius: '50%',
                        background: 'white',
                        padding: '8px',
                        boxShadow: 'var(--shadow-lg)'
                    }}>
                        {artist.profile_image ? (
                            <img src={artist.profile_image} alt={artist.name} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                        ) : (
                            <div style={{
                                width: '100%',
                                height: '100%',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'white',
                                fontSize: '4rem',
                                fontWeight: 'bold'
                            }}>
                                {artist.name.charAt(0)}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="container">
                {/* Artist Bio Section */}
                <div style={{ textAlign: 'center', marginBottom: '80px', paddingTop: '20px' }}>
                    <h1 style={{ fontSize: '3.5rem', marginBottom: '15px', color: 'var(--primary-color)' }}>{artist.name}</h1>
                    <div style={{
                        width: '50px',
                        height: '4px',
                        background: 'var(--secondary-color)',
                        margin: '0 auto 25px'
                    }}></div>
                    <p style={{
                        color: '#444',
                        fontSize: '1.2rem',
                        maxWidth: '800px',
                        margin: '0 auto',
                        lineHeight: '1.8',
                        fontStyle: 'italic'
                    }}>
                        "{artist.bio || "In search of beauty, one stroke at a time."}"
                    </p>
                    <div style={{ marginTop: '30px', color: '#999', fontSize: '0.9rem', letterSpacing: '2px', textTransform: 'uppercase' }}>
                        Creative Companion since {new Date(artist.created_at).getFullYear()}
                    </div>
                </div>

                {/* Artist's Gallery */}
                <div style={{ marginBottom: '40px', display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <h2 style={{ fontSize: '2.5rem', margin: '0' }}>Exhibited Works</h2>
                    <div style={{ flex: 1, height: '1px', background: '#eee' }}></div>
                </div>

                {artist.paintings && artist.paintings.length > 0 ? (
                    <div className="gallery-grid" style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                        gap: '40px'
                    }}>
                        {artist.paintings.map(painting => (
                            <PaintingCard key={painting.painting_id} painting={{
                                ...painting,
                                artist_name: artist.name
                            }} />
                        ))}
                    </div>
                ) : (
                    <div className="card glass-card" style={{ padding: '60px', textAlign: 'center' }}>
                        <p style={{ fontSize: '1.3rem', color: '#777' }}>
                            Currently preparing new masterpieces. Check back soon for the latest collection.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ArtistProfile;
