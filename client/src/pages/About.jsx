import React from 'react';
import '../ArtisticStyle.css';

const About = () => {
    return (
        <div className="page artist-page-bg" style={{ paddingBottom: '80px', overflow: 'hidden', position: 'relative' }}>
            <div className="floating-shades shade-1"></div>
            <div className="floating-shades shade-2" style={{ width: '500px', height: '500px' }}></div>

            {/* Hero Section */}
            <div className="colorful-header" style={{ marginBottom: '80px' }}>
                <h1 style={{ fontSize: '4.5rem', marginBottom: '20px', fontWeight: 'bold' }}>Our Canvas</h1>
                <p style={{ maxWidth: '800px', margin: '0 auto', fontSize: '1.4rem', opacity: '0.9', lineHeight: '1.6' }}>
                    Where every stroke tells a story and every masterpiece finds its home.
                    Bridging the gap between brilliant artists and passionate collectors.
                </p>
            </div>

            <div className="container">
                {/* Mission & Vision */}
                <div className="grid grid-cols-2" style={{ gap: '80px', marginBottom: '120px', alignItems: 'center' }}>
                    <div style={{ position: 'relative' }}>
                        <div style={{
                            position: 'absolute',
                            top: '-20px',
                            left: '-20px',
                            right: '20px',
                            bottom: '20px',
                            background: 'var(--secondary-color)',
                            zIndex: -1,
                            borderRadius: '20px',
                            opacity: 0.1
                        }}></div>
                        <img
                            src="https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?q=80&w=2545&auto=format&fit=crop"
                            alt="Art Studio"
                            style={{ width: '100%', borderRadius: '20px', boxShadow: 'var(--shadow-lg)', border: '1px solid rgba(0,0,0,0.05)' }}
                        />
                    </div>
                    <div>
                        <h2 className="artistic-heading" style={{ fontSize: '3rem', marginBottom: '30px' }}>Mission & Vision</h2>
                        <p style={{ fontSize: '1.2rem', lineHeight: '1.8', marginBottom: '25px', color: '#444' }}>
                            Founded in the vibrant heart of India, ArtGallery emerged as a sanctuary for creativity.
                            We believe that art isn't just decoration—it's the soul of a space.
                        </p>
                        <p style={{ fontSize: '1.2rem', lineHeight: '1.8', color: '#444' }}>
                            Our vision is to build a vibrant ecosystem where independent artists receive the recognition
                            and reward they deserve, making premium art an intimate part of every collector's life.
                        </p>
                    </div>
                </div>

                {/* Values with more color */}
                <div style={{ marginBottom: '100px' }}>
                    <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                        <h2 className="artistic-heading" style={{ fontSize: '2.5rem' }}>The ArtGallery Promise</h2>
                    </div>
                    <div className="grid grid-cols-3" style={{ gap: '30px' }}>
                        {[
                            { title: 'Authenticity', icon: '🎨', desc: 'Every piece is a unique, hand-signed original verified for quality.', color: '#fff5f5' },
                            { title: 'Community', icon: '🤝', desc: 'Direct contribution to the artist\'s growth with transparent earnings.', color: '#f0f7ff' },
                            { title: 'Security', icon: '🚚', desc: 'Museum-grade packaging and insured delivery to your personal gallery.', color: '#f5fff5' }
                        ].map((item, i) => (
                            <div key={i} className="card glass-card" style={{ padding: '50px 40px', textAlign: 'center', borderBottom: `5px solid ${i === 0 ? '#c0392b' : i === 1 ? '#2980b9' : '#27ae60'}` }}>
                                <div style={{ fontSize: '4rem', marginBottom: '25px' }}>{item.icon}</div>
                                <h3 style={{ marginBottom: '15px', color: 'var(--primary-color)' }}>{item.title}</h3>
                                <p style={{ color: '#666', fontSize: '1.05rem', lineHeight: '1.6' }}>{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default About;
