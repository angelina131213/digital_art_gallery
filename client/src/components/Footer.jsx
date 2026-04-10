import React from 'react';

const Footer = () => {
    return (
        <footer style={{ background: '#2c2c2c', color: 'white', padding: '60px 0 20px', marginTop: 'auto' }}>
            <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '40px' }}>

                <div>
                    <h3 style={{ color: 'var(--secondary-color)', marginBottom: '20px' }}>ArtGallery</h3>
                    <p style={{ color: '#ccc', lineHeight: '1.6' }}>
                        The premier marketplace for original paintings and digital art directly from independent artists.
                    </p>
                </div>

                <div>
                    <h4 style={{ marginBottom: '20px' }}>Quick Links</h4>
                    <ul style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <li><a href="/" style={{ color: '#ccc' }}>Home</a></li>
                        <li><a href="/gallery" style={{ color: '#ccc' }}>Gallery</a></li>
                        <li><a href="/register" style={{ color: '#ccc' }}>Become an Artist</a></li>
                        <li><a href="/login" style={{ color: '#ccc' }}>Login</a></li>
                    </ul>
                </div>

                <div>
                    <h4 style={{ marginBottom: '20px' }}>Contact</h4>
                    <ul style={{ display: 'flex', flexDirection: 'column', gap: '10px', color: '#ccc' }}>
                        <li>📧 support@artgallery.com</li>
                        <li>📞 +91 9074775997</li>
                        <li>📍 123 Art Avenue, Kochi, India</li>
                    </ul>
                </div>

                <div>
                    <h4 style={{ marginBottom: '20px' }}>Follow Us</h4>
                    <div style={{ display: 'flex', gap: '15px' }}>
                        <span style={{ fontSize: '1.5rem', cursor: 'pointer' }}>📷</span>
                        <span style={{ fontSize: '1.5rem', cursor: 'pointer' }}>🐦</span>
                        <span style={{ fontSize: '1.5rem', cursor: 'pointer' }}>📘</span>
                    </div>
                </div>
            </div>

            <div style={{ textAlign: 'center', marginTop: '60px', paddingTop: '20px', borderTop: '1px solid #444', color: '#888' }}>
                <p>&copy; 2024 Online Painting Store. All rights reserved.</p>
            </div>
        </footer>
    );
};

export default Footer;
