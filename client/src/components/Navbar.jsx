import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaShoppingCart, FaHistory, FaSignOutAlt, FaUserCircle } from 'react-icons/fa';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isCustomer = user?.user_type === 'customer';
    const isArtist = user?.user_type === 'artist';
    const isAdmin = user?.user_type === 'admin';
    const isDelivery = user?.user_type === 'delivery';

    // Role-specific visibility
    const showGallery = true;
    const showArtists = true;

    return (
        <nav style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            padding: '1rem 2rem',
            boxShadow: '0 2px 20px rgba(0,0,0,0.05)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            position: 'sticky',
            top: 0,
            zIndex: 1000,
            borderBottom: '1px solid rgba(0,0,0,0.05)'
        }}>
            <div className="logo" style={{ fontSize: '1.5rem', fontWeight: 'bold', letterSpacing: '-0.5px' }}>
                <Link to="/" style={{ color: 'var(--primary-color)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '1.8rem' }}>🎨</span>
                    <span>Art<span style={{ color: 'var(--secondary-color)' }}>Gallery</span></span>
                </Link>
            </div>

            <ul style={{ display: 'flex', gap: '25px', alignItems: 'center', margin: 0, padding: 0, listStyle: 'none' }}>
                <li><NavLink to="/" className="nav-link">Home</NavLink></li>

                {showGallery && <li><NavLink to="/gallery" className="nav-link">Gallery</NavLink></li>}
                {showArtists && <li><NavLink to="/artists" className="nav-link">Artists</NavLink></li>}

                <li><NavLink to="/about" className="nav-link">About</NavLink></li>

                {user ? (
                    <>
                        {isCustomer && (
                            <>
                                <li>
                                    <Link to="/cart" className="nav-link" title="Cart">
                                        <FaShoppingCart style={{ verticalAlign: 'middle', marginRight: '5px' }} /> Cart
                                    </Link>
                                </li>
                                <li>
                                    <Link to="/customer/history" className="nav-link" title="Order History">
                                        <FaHistory style={{ verticalAlign: 'middle', marginRight: '5px' }} /> History
                                    </Link>
                                </li>
                                <li>
                                    <Link to="/customer/dashboard" className="nav-link" title="My Profile">
                                        <FaUserCircle style={{ verticalAlign: 'middle', marginRight: '5px' }} /> Profile
                                    </Link>
                                </li>
                            </>
                        )}

                        {/* Dashboard Link based on Role */}
                        {!isCustomer && (
                            <>
                                <li>
                                    <NavLink
                                        to={
                                            isAdmin ? '/admin/dashboard' :
                                                isArtist ? '/artist/dashboard' :
                                                    isDelivery ? '/delivery/dashboard' :
                                                        '/customer/dashboard'
                                        }
                                        className="nav-link"
                                        style={({ isActive }) => ({
                                            fontWeight: 'bold',
                                            borderBottom: isActive ? '3px solid var(--secondary-color)' : '2px solid transparent'
                                        })}
                                    >
                                        Dashboard
                                    </NavLink>
                                </li>
                                {isArtist && (
                                    <li>
                                        <NavLink to="/artist/orders" className="nav-link" style={({ isActive }) => ({ color: isActive ? 'var(--secondary-color)' : 'var(--primary-color)', fontWeight: 'bold' })}>
                                            My Orders
                                        </NavLink>
                                    </li>
                                )}
                            </>
                        )}

                        {isAdmin && (
                            <>
                                <li><NavLink to="/admin/users" className="nav-link" style={({ isActive }) => ({ color: isActive ? 'var(--secondary-color)' : 'var(--primary-color)', fontWeight: 'bold' })}>Users</NavLink></li>
                                <li><NavLink to="/admin/orders" className="nav-link" style={({ isActive }) => ({ color: isActive ? 'var(--secondary-color)' : 'var(--primary-color)', fontWeight: 'bold' })}>Orders</NavLink></li>
                                <li><NavLink to="/admin/delivery" className="nav-link" style={({ isActive }) => ({ color: isActive ? 'var(--secondary-color)' : 'var(--primary-color)', fontWeight: 'bold' })}>Delivery</NavLink></li>
                                <li><NavLink to="/admin/analytics" className="nav-link" style={({ isActive }) => ({ color: isActive ? 'var(--secondary-color)' : 'var(--primary-color)', fontWeight: 'bold' })}>Analytics</NavLink></li>
                                <li><NavLink to="/admin/payments" className="nav-link" style={({ isActive }) => ({ color: isActive ? 'var(--secondary-color)' : 'var(--primary-color)', fontWeight: 'bold' })}>Payments</NavLink></li>
                                <li><NavLink to="/admin/settings" className="nav-link" style={({ isActive }) => ({ color: isActive ? 'var(--secondary-color)' : 'var(--primary-color)', fontWeight: 'bold' })}>Settings</NavLink></li>
                            </>
                        )}

                        <li style={{ display: 'flex', alignItems: 'center', gap: '15px', marginLeft: '10px' }}>
                            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                {user.profile_image ? (
                                    <img
                                        src={user.profile_image}
                                        alt={user.name}
                                        style={{ width: '35px', height: '35px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #ddd' }}
                                    />
                                ) : (
                                    <FaUserCircle style={{ fontSize: '30px', color: '#ccc' }} />
                                )}
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                                    <span style={{ fontWeight: '600', color: 'var(--text-color)', fontSize: '0.9rem' }}>{user.name}</span>
                                    <span style={{
                                        fontSize: '0.65rem',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.5px',
                                        fontWeight: '800',
                                        background: isArtist ? '#fdf2f8' : isCustomer ? '#eff6ff' : isDelivery ? '#f0fdf4' : '#fef2f2',
                                        color: isArtist ? '#db2777' : isCustomer ? '#2563eb' : isDelivery ? '#166534' : '#dc2626',
                                        padding: '2px 8px',
                                        borderRadius: '10px',
                                        marginTop: '2px'
                                    }}>
                                        {user.user_type}
                                    </span>
                                </div>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="btn btn-outline"
                                style={{
                                    padding: '6px 18px',
                                    fontSize: '0.85rem',
                                    borderRadius: '50px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    borderWidth: '1px'
                                }}
                            >
                                <FaSignOutAlt /> Logout
                            </button>
                        </li>
                    </>
                ) : (
                    <div style={{ display: 'flex', gap: '15px', marginLeft: '10px' }}>
                        <li><Link to="/login" className="btn btn-outline" style={{ border: 'none' }}>Login</Link></li>
                        <li><Link to="/register" className="btn btn-primary" style={{ padding: '10px 25px', borderRadius: '50px' }}>Join Now</Link></li>
                    </div>
                )}
            </ul>
        </nav>
    );
};

export default Navbar;
