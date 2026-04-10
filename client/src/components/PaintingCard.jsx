import React from 'react';
import { Link } from 'react-router-dom';

const PaintingCard = ({ painting }) => {
    return (
        <div className="card painting-card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <div style={{ position: 'relative', height: '280px', overflow: 'hidden' }}>
                <img
                    src={painting.image_url}
                    alt={painting.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }}
                    className="card-img"
                />
                <div className="overlay" style={{
                    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.2)', opacity: 0, transition: 'opacity 0.3s ease'
                }}></div>
            </div>

            <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '5px', fontWeight: 'bold' }}>{painting.title}</h3>
                <p style={{ color: 'gray', fontSize: '0.9rem', marginBottom: '8px' }}>by {painting.artist_name}</p>
                {painting.materials && (
                    <div style={{ fontSize: '0.75rem', color: '#92400e', background: '#fef3c7', display: 'inline-block', padding: '2px 8px', borderRadius: '4px', marginBottom: '15px' }}>
                        {painting.materials}
                    </div>
                )}

                <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '1.3rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>₹{painting.price}</span>
                    <Link to={`/painting/${painting.painting_id}`} className="btn-text" style={{
                        color: 'var(--secondary-color)', fontWeight: 'bold', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '1px'
                    }}>
                        View Details &rarr;
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default PaintingCard;
