import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { FaTruck, FaCheckCircle, FaClipboardList, FaShippingFast, FaBoxOpen, FaMapMarkerAlt, FaInfoCircle } from 'react-icons/fa';
import PopUp from '../components/PopUp';

const DeliveryDashboard = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('my-tasks'); // 'my-tasks' or 'available'
    const [myTasks, setMyTasks] = useState([]);
    const [availableTasks, setAvailableTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [alert, setAlert] = useState({ open: false, message: '', type: 'success' });
    const { updateUser } = useAuth();

    // Profile State
    const [profileData, setProfileData] = useState({
        name: user?.name || '',
        phone: user?.phone || '',
        bio: user?.bio || '',
        image_file: null
    });

    const handleProfileChange = (e) => {
        setProfileData({ ...profileData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        setProfileData({ ...profileData, image_file: e.target.files[0] });
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('user_id', user.user_id);
        formData.append('name', profileData.name);
        formData.append('phone', profileData.phone);
        formData.append('bio', profileData.bio);
        if (profileData.image_file) {
            formData.append('image_file', profileData.image_file);
        }

        try {
            const res = await api.put('/auth/update-profile', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            updateUser(res.data.user);
            showAlert('Logistics credentials updated successfully!');
        } catch (err) {
            showAlert('Update failed: ' + (err.response?.data?.error || 'Unknown error'), 'error');
        }
    };

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const showAlert = (message, type = 'success') => {
        setAlert({ open: true, message, type });
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            if (activeTab === 'my-tasks') {
                const res = await api.get(`/delivery/my-tasks/${user.user_id}`);
                setMyTasks(res.data);
            } else {
                const res = await api.get('/delivery/unassigned');
                setAvailableTasks(res.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (deliveryId, status, courierDetailsInput = null) => {
        try {
            await api.post('/delivery/update-status', {
                delivery_id: deliveryId,
                status,
                courier_details: courierDetailsInput
            });
            showAlert('Logistics status updated successfully!');
            fetchData();
        } catch (err) {
            showAlert('Update failed. Please try again.', 'error');
        }
    };

    const acceptDelivery = async (deliveryId) => {
        try {
            await api.post('/delivery/accept', { delivery_id: deliveryId, partner_id: user.user_id });
            showAlert('Route Accepted! This masterpiece is now under your care.');
            fetchData();
        } catch (err) {
            showAlert(err.response?.data?.error || 'Failed to accept delivery', 'error');
        }
    };

    return (
        <div className="page container" style={{ padding: '60px 20px' }}>
            <PopUp
                message={alert.message}
                type={alert.type}
                isOpen={alert.open}
                onClose={() => setAlert({ ...alert, open: false })}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                <h2 className="section-title" style={{ margin: 0 }}>Logistics Hub</h2>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 'bold' }}>{user.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--primary-color)' }}>On-Duty Delivery Partner</div>
                </div>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '20px', marginBottom: '30px', borderBottom: '2px solid #eee' }}>
                <button
                    onClick={() => setActiveTab('my-tasks')}
                    style={{
                        padding: '10px 20px',
                        background: 'transparent',
                        border: 'none',
                        borderBottom: activeTab === 'my-tasks' ? '3px solid var(--primary-color)' : '3px solid transparent',
                        fontWeight: 'bold',
                        color: activeTab === 'my-tasks' ? 'var(--primary-color)' : '#666',
                        cursor: 'pointer',
                        fontSize: '1rem'
                    }}
                >
                    My Tasks
                </button>
                <button
                    onClick={() => setActiveTab('available')}
                    style={{
                        padding: '10px 20px',
                        background: 'transparent',
                        border: 'none',
                        borderBottom: activeTab === 'available' ? '3px solid var(--primary-color)' : '3px solid transparent',
                        fontWeight: 'bold',
                        color: activeTab === 'available' ? 'var(--primary-color)' : '#666',
                        cursor: 'pointer',
                        fontSize: '1rem'
                    }}
                >
                    Available Deliveries
                </button>
                <button
                    onClick={() => setActiveTab('profile')}
                    style={{
                        padding: '10px 20px',
                        background: 'transparent',
                        border: 'none',
                        borderBottom: activeTab === 'profile' ? '3px solid var(--primary-color)' : '3px solid transparent',
                        fontWeight: 'bold',
                        color: activeTab === 'profile' ? 'var(--primary-color)' : '#666',
                        cursor: 'pointer',
                        fontSize: '1rem'
                    }}
                >
                    Profile Settings
                </button>
            </div>

            {loading ? <div style={{ textAlign: 'center', padding: '40px' }}>Loading...</div> : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                    {/* My Tasks View */}
                    {activeTab === 'my-tasks' && (
                        <>
                            {myTasks.length === 0 ? (
                                <div className="card" style={{ textAlign: 'center', padding: '50px', color: '#999' }}>
                                    <FaClipboardList style={{ fontSize: '3rem', marginBottom: '20px', opacity: 0.5 }} />
                                    <p>No active tasks. Check "Available Deliveries" to find work!</p>
                                </div>
                            ) : (
                                myTasks.map(task => (
                                    <DeliveryTaskItem
                                        key={task.delivery_id}
                                        task={task}
                                        onUpdateStatus={updateStatus}
                                    />
                                ))
                            )}
                        </>
                    )}

                    {/* Available Deliveries View */}
                    {activeTab === 'available' && (
                        <>
                            {availableTasks.length === 0 ? (
                                <div className="card" style={{ textAlign: 'center', padding: '50px', color: '#999' }}>
                                    <FaInfoCircle style={{ fontSize: '3rem', marginBottom: '20px', opacity: 0.5 }} />
                                    <p>No new delivery requests at the moment.</p>
                                </div>
                            ) : (
                                availableTasks.map(task => (
                                    <div key={task.delivery_id} className="card" style={{ padding: '25px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                                            <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                                                <div style={{ background: '#e3f2fd', padding: '15px', borderRadius: '12px' }}>
                                                    <FaBoxOpen style={{ fontSize: '1.5rem', color: '#1565c0' }} />
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>New Request #{task.delivery_id}</div>
                                                    <div style={{ color: '#666', fontSize: '0.9rem' }}>Customer: {task.customer_name}</div>
                                                    <div style={{ fontSize: '0.85rem', color: '#27ae60', fontWeight: 'bold' }}>Earnings: ₹{Number(task.estimated_commission).toFixed(2)}</div>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => acceptDelivery(task.delivery_id)}
                                                className="btn btn-primary"
                                                style={{ padding: '10px 25px', borderRadius: '50px' }}
                                            >
                                                Accept Request
                                            </button>
                                        </div>

                                        <div style={{ background: '#f9f9f9', padding: '15px', borderRadius: '8px' }}>
                                            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '15px', marginBottom: '15px' }}>
                                                <div>
                                                    <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#e67e22', marginBottom: '5px' }}>📍 Pickup From Artist:</div>
                                                    <div style={{ fontSize: '0.9rem', color: '#555' }}>
                                                        {task.artist_name && <strong>{task.artist_name}<br /></strong>}
                                                        {task.pickup_address || 'Address hidden until accepted'}{task.pickup_city ? `, ${task.pickup_city}` : ''}
                                                    </div>
                                                </div>
                                                <div>
                                                    <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#2980b9', marginBottom: '5px' }}>🏠 Deliver To Customer:</div>
                                                    <div style={{ fontSize: '0.9rem', color: '#555' }}>{task.delivery_address || 'Address hidden until accepted'}</div>
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                                                <FaBoxOpen style={{ color: '#666', marginTop: '3px' }} />
                                                <div>
                                                    <div style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>Items:</div>
                                                    <div style={{ fontSize: '0.9rem', color: '#555' }}>{task.items}</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </>
                    )}

                    {/* Profile Settings View */}
                    {activeTab === 'profile' && (
                        <div className="card" style={{ padding: '40px', maxWidth: '600px', margin: '0 auto' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
                                <div style={{ background: '#f1f5f9', padding: '12px', borderRadius: '12px' }}>
                                    <FaInfoCircle style={{ fontSize: '1.2rem', color: '#64748b' }} />
                                </div>
                                <h3 style={{ margin: 0, fontSize: '1.4rem' }}>Update Delivery Profile</h3>
                            </div>

                            <form onSubmit={handleProfileUpdate}>
                                <div className="input-group">
                                    <label>Professional Name</label>
                                    <input
                                        type="text" name="name"
                                        value={profileData.name} onChange={handleProfileChange} required
                                    />
                                </div>
                                <div className="input-group">
                                    <label>Contact Number (For Logistics)</label>
                                    <input
                                        type="text" name="phone"
                                        value={profileData.phone} onChange={handleProfileChange}
                                    />
                                </div>
                                <div className="input-group">
                                    <label>Vehicle/Service Details (Bio)</label>
                                    <textarea
                                        name="bio" value={profileData.bio}
                                        onChange={handleProfileChange} rows="3"
                                        placeholder="Enter details about your delivery service..."
                                    ></textarea>
                                </div>
                                <div className="input-group">
                                    <label>Profile Picture (Official Upload)</label>
                                    <input type="file" accept="image/*" onChange={handleFileChange} />
                                </div>
                                <div className="input-group">
                                    <label>Registered Email</label>
                                    <input type="email" value={user.email} disabled style={{ background: '#f8f9fa' }} />
                                </div>
                                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '15px', marginTop: '10px' }}>
                                    Save Changes
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

// Helper Functions
const getStatusColor = (status) => {
    switch (status) {
        case 'processing': return '#f39c12';
        case 'shipping': return '#e91e63';
        case 'shipped': return '#3498db';
        case 'out_for_delivery': return '#00bcd4';
        case 'delivered': return '#2ecc71';
        default: return '#999';
    }
};

const getStatusLabel = (status) => {
    switch (status) {
        case 'processing': return 'Awaiting Pickup';
        case 'shipping': return 'Picked Up / In Transit';
        case 'shipped': return 'Shipped (In Network)';
        case 'out_for_delivery': return 'Out for Delivery';
        case 'delivered': return 'Delivered';
        default: return status || 'Processing';
    }
};

const getNextStatus = (currentStatus) => {
    const statusOrder = ['processing', 'shipping', 'shipped', 'out_for_delivery', 'delivered'];
    const currentIndex = statusOrder.indexOf(currentStatus);
    if (currentIndex < statusOrder.length - 1) {
        return statusOrder[currentIndex + 1];
    }
    return null;
};

const getNextStatusButton = (status) => {
    switch (status) {
        case 'processing': return { label: 'Picked Up From Artist', icon: <FaBoxOpen /> };
        case 'shipping': return { label: 'Mark Shipped', icon: <FaShippingFast /> };
        case 'shipped': return { label: 'Out for Delivery', icon: <FaTruck /> };
        case 'out_for_delivery': return { label: 'Mark Delivered', icon: <FaCheckCircle /> };
        default: return null;
    }
};

// Child Component for Task Item
const DeliveryTaskItem = ({ task, onUpdateStatus }) => {
    const nextStatus = getNextStatus(task.status);
    const nextButton = getNextStatusButton(task.status);
    const isShippingStep = nextStatus === 'shipped';
    const [shippingId, setShippingId] = useState('');
    const [showInput, setShowInput] = useState(false);

    const handleAction = () => {
        if (isShippingStep) {
            setShowInput(!showInput);
        } else {
            onUpdateStatus(task.delivery_id, nextStatus);
        }
    };

    const handleSubmitShipping = () => {
        if (!shippingId.trim()) return alert("Please enter a valid Shipping ID");
        onUpdateStatus(task.delivery_id, nextStatus, shippingId);
        setShowInput(false);
    };

    return (
        <div className="card" style={{ padding: '25px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                    <div style={{ background: '#f0f0f0', padding: '15px', borderRadius: '12px' }}>
                        <FaTruck style={{ fontSize: '1.5rem', color: 'var(--secondary-color)' }} />
                    </div>
                    <div>
                        <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>Order #{task.delivery_id}</div>
                        <div style={{ color: '#666', fontSize: '0.9rem' }}>Customer: {task.customer_name} ({task.customer_phone})</div>
                        <div style={{ fontSize: '0.85rem', color: '#27ae60', fontWeight: 'bold', marginTop: '5px' }}>Earnings: ₹{Number(task.commission).toFixed(2)}</div>
                    </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.8rem', color: '#999', textTransform: 'uppercase' }}>Status</div>
                    <div style={{ fontWeight: 'bold', color: getStatusColor(task.status) }}>
                        {getStatusLabel(task.status)}
                    </div>
                </div>
            </div>

            <div style={{ background: '#f9f9f9', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '15px', marginBottom: '15px' }}>
                    <div>
                        <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#e67e22', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '5px' }}>
                            <FaMapMarkerAlt /> Pickup From Artist:
                        </div>
                        <div style={{ fontSize: '0.9rem', color: '#555' }}>
                            {task.artist_name && <strong>{task.artist_name}<br /></strong>}
                            {task.pickup_address || 'Address not provided'}{task.pickup_city ? `, ${task.pickup_city}` : ''}{task.pickup_state ? `, ${task.pickup_state}` : ''}{task.pickup_pincode ? ` - ${task.pickup_pincode}` : ''}
                        </div>
                    </div>
                    <div>
                        <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#2980b9', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '5px' }}>
                            <FaMapMarkerAlt /> Deliver To Customer:
                        </div>
                        <div style={{ fontSize: '0.9rem', color: '#555' }}>{task.delivery_address || 'Address not provided'}</div>
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                    <FaBoxOpen style={{ color: '#666', marginTop: '3px' }} />
                    <div>
                        <div style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>Items:</div>
                        <div style={{ fontSize: '0.9rem', color: '#555' }}>{task.items}</div>
                    </div>
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
                {/* Shipping ID Input */}
                {showInput && isShippingStep && (
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                        <input
                            type="text"
                            placeholder="Enter Shipping ID / Carrier"
                            value={shippingId}
                            onChange={(e) => setShippingId(e.target.value)}
                            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
                        />
                        <button
                            onClick={handleSubmitShipping}
                            className="btn btn-primary"
                            style={{ padding: '8px 15px', borderRadius: '4px', fontSize: '0.9rem' }}
                        >
                            Confirm
                        </button>
                    </div>
                )}

                {nextStatus && nextButton && !showInput && (
                    <button
                        onClick={handleAction}
                        className="btn btn-primary"
                        style={{
                            padding: '10px 20px',
                            borderRadius: '50px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        {nextButton.icon} {nextButton.label}
                    </button>
                )}

                {task.status === 'delivered' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#2ecc71', fontWeight: 'bold' }}>
                        <FaCheckCircle /> Completed
                    </div>
                )}
            </div>
        </div>
    );
};

export default DeliveryDashboard;
