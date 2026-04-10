import React, { useState, useEffect } from 'react';
import api from '../api';
import { FaUserPlus, FaUsers, FaTasks, FaTruck, FaCalendarAlt, FaEdit, FaCheck, FaTimes, FaTrash } from 'react-icons/fa';
import PopUp from '../components/PopUp';

const AdminDelivery = () => {
    const [partners, setPartners] = useState([]);
    const [unassigned, setUnassigned] = useState([]);
    const [allDeliveries, setAllDeliveries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedDelivery, setSelectedDelivery] = useState(null);
    const [selectedPartner, setSelectedPartner] = useState('');
    const [estimatedDate, setEstimatedDate] = useState('');
    const [activeTab, setActiveTab] = useState('unassigned');
    const [editingDelivery, setEditingDelivery] = useState(null);
    const [editingPartner, setEditingPartner] = useState(null);
    const [editPartnerData, setEditPartnerData] = useState({ name: '', phone: '', status: '' });
    const [alert, setAlert] = useState({ open: false, message: '', type: 'success' });

    const showAlert = (message, type = 'success') => {
        setAlert({ open: true, message, type });
    };

    // Add Partner Form State
    const [showAddPartner, setShowAddPartner] = useState(false);
    const [newPartner, setNewPartner] = useState({
        name: '',
        email: '',
        password: '',
        phone: ''
    });
    const [partnerFormLoading, setPartnerFormLoading] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [pRes, uRes, aRes] = await Promise.all([
                api.get('/delivery/partners'),
                api.get('/delivery/unassigned'),
                api.get('/delivery/all')
            ]);
            setPartners(pRes.data);
            setUnassigned(uRes.data);
            setAllDeliveries(aRes.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAssign = async () => {
        if (!selectedDelivery || !selectedPartner) {
            showAlert('Please select both a delivery and a partner');
            return;
        }
        if (!estimatedDate) {
            showAlert('Please set an estimated delivery date');
            return;
        }
        try {
            await api.post('/delivery/assign', {
                delivery_id: selectedDelivery.delivery_id,
                partner_id: selectedPartner,
                estimated_date: estimatedDate
            });
            showAlert('Assigned Successfully!');
            setSelectedDelivery(null);
            setSelectedPartner('');
            setEstimatedDate('');
            fetchData();
        } catch (err) {
            showAlert('Assignment failed: ' + (err.response?.data?.error || 'Unknown error'));
        }
    };

    const handleUpdateDelivery = async (deliveryId, updates) => {
        try {
            await api.put('/delivery/update', {
                delivery_id: deliveryId,
                ...updates
            });
            showAlert('Delivery updated successfully!');
            setEditingDelivery(null);
            fetchData();
        } catch (err) {
            showAlert('Update failed: ' + (err.response?.data?.error || 'Unknown error'));
        }
    };

    const handleAddPartner = async (e) => {
        e.preventDefault();

        if (!newPartner.name || !newPartner.email || !newPartner.password) {
            showAlert('Please fill in all required fields');
            return;
        }

        setPartnerFormLoading(true);
        try {
            const res = await api.post('/delivery/partners', newPartner);
            showAlert('Delivery partner added successfully!');
            setNewPartner({ name: '', email: '', password: '', phone: '' });
            setShowAddPartner(false);
            fetchData(); // Refresh partner list
        } catch (err) {
            showAlert('Failed to add partner: ' + (err.response?.data?.error || 'Unknown error'));
        } finally {
            setPartnerFormLoading(false);
        }
    };

    const handleDeletePartner = async (partnerId, partnerName) => {
        if (!window.confirm(`Are you sure you want to delete "${partnerName}"? This cannot be undone.`)) {
            return;
        }

        try {
            await api.delete(`/delivery/partners/${partnerId}`);
            showAlert('Partner deleted successfully!');
            fetchData();
        } catch (err) {
            showAlert('Failed to delete: ' + (err.response?.data?.error || 'Unknown error'));
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'processing': return { bg: '#fff3e0', color: '#ef6c00' };
            case 'shipping': return { bg: '#fce4ec', color: '#c2185b' };
            case 'shipped': return { bg: '#e3f2fd', color: '#1565c0' };
            case 'out_for_delivery': return { bg: '#e1f5fe', color: '#0288d1' };
            case 'delivered': return { bg: '#e8f5e9', color: '#2e7d32' };
            default: return { bg: '#f5f5f5', color: '#666' };
        }
    };

    const handleEditPartner = (partner) => {
        setEditingPartner(partner.user_id);
        setEditPartnerData({
            name: partner.name,
            phone: partner.phone || '',
            status: partner.status || 'active'
        });
    };

    const handleUpdatePartner = async (partnerId) => {
        try {
            await api.put(`/delivery/partners/${partnerId}`, editPartnerData);
            showAlert('Partner updated successfully!');
            setEditingPartner(null);
            fetchData();
        } catch (err) {
            alert('Failed to update: ' + (err.response?.data?.error || 'Unknown error'));
        }
    };

    const getMinDate = () => {
        const today = new Date();
        return today.toISOString().split('T')[0];
    };

    return (
        <div className="page container" style={{ padding: '60px 20px' }}>
            <PopUp
                message={alert.message}
                type={alert.type}
                isOpen={alert.open}
                onClose={() => setAlert({ ...alert, open: false })}
            />
            <h2 className="section-title">Delivery Management</h2>

            {/* Tab Navigation */}
            <div style={{ display: 'flex', gap: '20px', marginBottom: '30px', borderBottom: '2px solid #eee', paddingBottom: '15px' }}>
                <button
                    onClick={() => setActiveTab('unassigned')}
                    style={{
                        padding: '10px 25px',
                        background: activeTab === 'unassigned' ? 'var(--primary-color)' : 'transparent',
                        color: activeTab === 'unassigned' ? 'white' : 'var(--primary-color)',
                        border: activeTab === 'unassigned' ? 'none' : '1px solid var(--primary-color)',
                        borderRadius: '25px',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}
                >
                    <FaTasks /> Pending ({unassigned.length})
                </button>
                <button
                    onClick={() => setActiveTab('all')}
                    style={{
                        padding: '10px 25px',
                        background: activeTab === 'all' ? 'var(--primary-color)' : 'transparent',
                        color: activeTab === 'all' ? 'white' : 'var(--primary-color)',
                        border: activeTab === 'all' ? 'none' : '1px solid var(--primary-color)',
                        borderRadius: '25px',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}
                >
                    <FaTruck /> All Deliveries ({allDeliveries.length})
                </button>
            </div>

            <div className="grid grid-cols-2" style={{ gap: '40px', alignItems: 'start' }}>

                {/* Module 1: Partner Management */}
                <div className="card" style={{ padding: '30px' }}>
                    <h3 style={{ marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <FaUsers /> Delivery Partners ({partners.length})
                    </h3>

                    {partners.length === 0 ? (
                        <p style={{ color: '#999', fontStyle: 'italic', marginBottom: '20px' }}>No delivery partners registered yet.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '20px' }}>
                            {partners.map(p => (
                                <div key={p.user_id} style={{
                                    padding: '15px',
                                    background: '#f8f9fa',
                                    borderRadius: '8px'
                                }}>
                                    {editingPartner === p.user_id ? (
                                        /* Edit Partner Form */
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                            <div>
                                                <label style={{ fontSize: '0.8rem', fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Name</label>
                                                <input
                                                    type="text"
                                                    value={editPartnerData.name}
                                                    onChange={(e) => setEditPartnerData({ ...editPartnerData, name: e.target.value })}
                                                    style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
                                                />
                                            </div>
                                            <div>
                                                <label style={{ fontSize: '0.8rem', fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Phone</label>
                                                <input
                                                    type="tel"
                                                    value={editPartnerData.phone}
                                                    onChange={(e) => setEditPartnerData({ ...editPartnerData, phone: e.target.value })}
                                                    style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
                                                />
                                            </div>
                                            <div>
                                                <label style={{ fontSize: '0.8rem', fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Status</label>
                                                <select
                                                    value={editPartnerData.status}
                                                    onChange={(e) => setEditPartnerData({ ...editPartnerData, status: e.target.value })}
                                                    style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
                                                >
                                                    <option value="active">Active</option>
                                                    <option value="suspended">Suspended</option>
                                                </select>
                                            </div>
                                            <div style={{ display: 'flex', gap: '10px' }}>
                                                <button
                                                    onClick={() => handleUpdatePartner(p.user_id)}
                                                    className="btn btn-primary"
                                                    style={{ flex: 1, padding: '8px' }}
                                                >
                                                    <FaCheck style={{ marginRight: '5px' }} /> Save
                                                </button>
                                                <button
                                                    onClick={() => setEditingPartner(null)}
                                                    className="btn btn-outline"
                                                    style={{ padding: '8px 15px' }}
                                                >
                                                    <FaTimes />
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        /* Display Partner */
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div>
                                                <div style={{ fontWeight: 'bold', marginBottom: '3px' }}>{p.name}</div>
                                                <div style={{ fontSize: '0.8rem', color: '#666' }}>{p.email}</div>
                                                <div style={{ fontSize: '0.8rem', color: '#888' }}>{p.phone || 'No phone'}</div>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <span style={{
                                                    background: p.status === 'active' ? '#e1f5fe' : '#ffebee',
                                                    color: p.status === 'active' ? '#039be5' : '#c62828',
                                                    padding: '4px 12px',
                                                    borderRadius: '20px',
                                                    fontSize: '0.75rem',
                                                    fontWeight: 'bold',
                                                    textTransform: 'uppercase'
                                                }}>
                                                    {p.status || 'Active'}
                                                </span>
                                                <button
                                                    onClick={() => handleEditPartner(p)}
                                                    style={{
                                                        background: 'none',
                                                        border: 'none',
                                                        color: 'var(--primary-color)',
                                                        cursor: 'pointer',
                                                        padding: '5px'
                                                    }}
                                                    title="Edit Partner"
                                                >
                                                    <FaEdit />
                                                </button>
                                                <button
                                                    onClick={() => handleDeletePartner(p.user_id, p.name)}
                                                    style={{
                                                        background: 'none',
                                                        border: 'none',
                                                        color: '#c62828',
                                                        cursor: 'pointer',
                                                        padding: '5px'
                                                    }}
                                                    title="Delete Partner"
                                                >
                                                    <FaTrash />
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Add Partner Form */}
                    {showAddPartner ? (
                        <div style={{
                            background: '#f0f7ff',
                            padding: '20px',
                            borderRadius: '8px',
                            border: '1px solid #b3d4fc',
                            animation: 'fadeIn 0.3s'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                                <h4 style={{ margin: 0, color: 'var(--primary-color)' }}>
                                    <FaUserPlus style={{ marginRight: '8px' }} />
                                    Add New Partner
                                </h4>
                                <button
                                    onClick={() => setShowAddPartner(false)}
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: '#666' }}
                                >
                                    <FaTimes />
                                </button>
                            </div>

                            <form onSubmit={handleAddPartner}>
                                <div style={{ marginBottom: '12px' }}>
                                    <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem', fontWeight: 'bold' }}>
                                        Full Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={newPartner.name}
                                        onChange={(e) => setNewPartner({ ...newPartner, name: e.target.value })}
                                        placeholder="Enter full name"
                                        required
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            borderRadius: '6px',
                                            border: '1px solid #ddd',
                                            fontSize: '0.95rem'
                                        }}
                                    />
                                </div>

                                <div style={{ marginBottom: '12px' }}>
                                    <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem', fontWeight: 'bold' }}>
                                        Email Address *
                                    </label>
                                    <input
                                        type="email"
                                        value={newPartner.email}
                                        onChange={(e) => setNewPartner({ ...newPartner, email: e.target.value })}
                                        placeholder="partner@email.com"
                                        required
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            borderRadius: '6px',
                                            border: '1px solid #ddd',
                                            fontSize: '0.95rem'
                                        }}
                                    />
                                </div>

                                <div style={{ marginBottom: '12px' }}>
                                    <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem', fontWeight: 'bold' }}>
                                        Password *
                                    </label>
                                    <input
                                        type="password"
                                        value={newPartner.password}
                                        onChange={(e) => setNewPartner({ ...newPartner, password: e.target.value })}
                                        placeholder="Create a password"
                                        required
                                        minLength={6}
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            borderRadius: '6px',
                                            border: '1px solid #ddd',
                                            fontSize: '0.95rem'
                                        }}
                                    />
                                </div>

                                <div style={{ marginBottom: '15px' }}>
                                    <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem', fontWeight: 'bold' }}>
                                        Phone Number
                                    </label>
                                    <input
                                        type="tel"
                                        value={newPartner.phone}
                                        onChange={(e) => setNewPartner({ ...newPartner, phone: e.target.value })}
                                        placeholder="Phone number (optional)"
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            borderRadius: '6px',
                                            border: '1px solid #ddd',
                                            fontSize: '0.95rem'
                                        }}
                                    />
                                </div>

                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={partnerFormLoading}
                                        style={{ flex: 1, padding: '12px' }}
                                    >
                                        {partnerFormLoading ? 'Adding...' : 'Add Partner'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowAddPartner(false);
                                            setNewPartner({ name: '', email: '', password: '', phone: '' });
                                        }}
                                        className="btn btn-outline"
                                        style={{ padding: '12px 20px' }}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    ) : (
                        <button
                            onClick={() => setShowAddPartner(true)}
                            className="btn btn-primary"
                            style={{ width: '100%', padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                        >
                            <FaUserPlus /> Add New Partner
                        </button>
                    )}
                </div>

                {/* Module 2: Assignment / All Deliveries */}
                <div className="card" style={{ padding: '30px' }}>

                    {activeTab === 'unassigned' ? (
                        <>
                            <h3 style={{ marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <FaTasks /> Assign Deliveries
                            </h3>

                            {unassigned.length === 0 ? (
                                <p style={{ color: '#999', fontStyle: 'italic' }}>No pending assignments. All deliveries have been assigned!</p>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                    {unassigned.map(d => (
                                        <div
                                            key={d.delivery_id}
                                            style={{
                                                padding: '15px',
                                                cursor: 'pointer',
                                                border: selectedDelivery?.delivery_id === d.delivery_id ? '2px solid var(--primary-color)' : '1px solid #eee',
                                                background: selectedDelivery?.delivery_id === d.delivery_id ? '#fff9f9' : 'white',
                                                borderRadius: '8px',
                                                transition: 'all 0.2s ease'
                                            }}
                                            onClick={() => setSelectedDelivery(d)}
                                        >
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                                <span style={{ fontWeight: 'bold' }}>Order #{d.delivery_id}</span>
                                                <span style={{ color: 'var(--primary-color)', fontWeight: 'bold' }}>₹{d.amount}</span>
                                            </div>
                                            <div style={{ fontSize: '0.85rem', color: '#666' }}>To: {d.customer_name} ({d.customer_phone})</div>
                                            <div style={{ fontSize: '0.8rem', color: '#27ae60', fontWeight: 'bold', marginTop: '5px' }}>Partner Payout: ₹{Number(d.estimated_commission).toFixed(2)}</div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {selectedDelivery && (
                                <div style={{ marginTop: '30px', padding: '20px', background: '#f8f9fa', borderRadius: '8px', animation: 'fadeIn 0.3s' }}>
                                    <h4 style={{ marginBottom: '20px', borderBottom: '1px solid #eee', paddingBottom: '15px' }}>
                                        Assign Order #{selectedDelivery.delivery_id}
                                    </h4>

                                    {partners.length === 0 ? (
                                        <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                                            <p>No delivery partners available.</p>
                                            <p style={{ fontSize: '0.9rem' }}>Please add a partner first using the form on the left.</p>
                                        </div>
                                    ) : (
                                        <>
                                            <div style={{ marginBottom: '15px' }}>
                                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '0.9rem' }}>
                                                    <FaUsers style={{ marginRight: '8px' }} />
                                                    Select Delivery Partner *
                                                </label>
                                                <select
                                                    value={selectedPartner}
                                                    onChange={(e) => setSelectedPartner(e.target.value)}
                                                    style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #ddd' }}
                                                >
                                                    <option value="">Choose a partner...</option>
                                                    {partners.map(p => (
                                                        <option key={p.user_id} value={p.user_id}>{p.name} ({p.phone || p.email})</option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div style={{ marginBottom: '20px' }}>
                                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '0.9rem' }}>
                                                    <FaCalendarAlt style={{ marginRight: '8px' }} />
                                                    Estimated Delivery Date *
                                                </label>
                                                <input
                                                    type="date"
                                                    value={estimatedDate}
                                                    min={getMinDate()}
                                                    onChange={(e) => setEstimatedDate(e.target.value)}
                                                    style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #ddd' }}
                                                />
                                            </div>

                                            <button
                                                onClick={handleAssign}
                                                className="btn btn-primary"
                                                style={{ width: '100%', padding: '15px', fontSize: '1rem' }}
                                                disabled={!selectedPartner || !estimatedDate}
                                            >
                                                <FaCheck style={{ marginRight: '8px' }} />
                                                Assign Delivery
                                            </button>
                                        </>
                                    )}
                                </div>
                            )}
                        </>
                    ) : (
                        <>
                            <h3 style={{ marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <FaTruck /> All Deliveries
                            </h3>

                            {allDeliveries.length === 0 ? (
                                <p style={{ color: '#999', fontStyle: 'italic' }}>No deliveries found.</p>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxHeight: '500px', overflowY: 'auto' }}>
                                    {allDeliveries.map(d => (
                                        <div
                                            key={d.delivery_id}
                                            style={{
                                                padding: '20px',
                                                background: '#f8f9fa',
                                                borderRadius: '8px',
                                                border: '1px solid #eee'
                                            }}
                                        >
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                                                <div>
                                                    <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>Order #{d.delivery_id}</span>
                                                    <span style={{
                                                        marginLeft: '10px',
                                                        padding: '4px 12px',
                                                        borderRadius: '20px',
                                                        fontSize: '0.75rem',
                                                        fontWeight: 'bold',
                                                        textTransform: 'uppercase',
                                                        background: getStatusColor(d.status).bg,
                                                        color: getStatusColor(d.status).color
                                                    }}>
                                                        {d.status}
                                                    </span>
                                                </div>
                                                <span style={{ color: 'var(--primary-color)', fontWeight: 'bold', fontSize: '1.1rem' }}>₹{d.amount}</span>
                                            </div>

                                            <div style={{ fontSize: '0.9rem', color: '#666', marginBottom: '10px' }}>
                                                <strong>Customer:</strong> {d.customer_name} ({d.customer_phone})
                                            </div>
                                            <div style={{ fontSize: '0.85rem', color: '#27ae60', fontWeight: 'bold', marginBottom: '10px' }}>
                                                Partner Commission: ₹{Number(d.delivery_commission).toFixed(2)}
                                            </div>

                                            <div style={{ display: 'flex', gap: '20px', fontSize: '0.85rem', color: '#666', flexWrap: 'wrap' }}>
                                                <div>
                                                    <strong>Partner:</strong> {d.partner_name || <span style={{ color: '#999', fontStyle: 'italic' }}>Not assigned</span>}
                                                </div>
                                                <div>
                                                    <strong>Est. Date:</strong> {d.estimated_date ? new Date(d.estimated_date).toLocaleDateString() : <span style={{ color: '#999', fontStyle: 'italic' }}>Not set</span>}
                                                </div>
                                            </div>

                                            {editingDelivery === d.delivery_id ? (
                                                <div style={{ marginTop: '15px', padding: '15px', background: 'white', borderRadius: '6px', border: '1px solid #ddd' }}>
                                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                                                        <div>
                                                            <label style={{ fontSize: '0.8rem', fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Partner</label>
                                                            <select
                                                                id={`partner-${d.delivery_id}`}
                                                                defaultValue={d.partner_id || ''}
                                                                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
                                                            >
                                                                <option value="">Select Partner</option>
                                                                {partners.map(p => (
                                                                    <option key={p.user_id} value={p.user_id}>{p.name}</option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                        <div>
                                                            <label style={{ fontSize: '0.8rem', fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Est. Date</label>
                                                            <input
                                                                type="date"
                                                                id={`date-${d.delivery_id}`}
                                                                defaultValue={d.estimated_date ? d.estimated_date.split('T')[0] : ''}
                                                                min={getMinDate()}
                                                                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
                                                            />
                                                        </div>
                                                    </div>
                                                    <div style={{ marginBottom: '10px' }}>
                                                        <label style={{ fontSize: '0.8rem', fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Status</label>
                                                        <select
                                                            id={`status-${d.delivery_id}`}
                                                            defaultValue={d.status}
                                                            style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
                                                        >
                                                            <option value="processing">Processing</option>
                                                            <option value="shipping">Shipping</option>
                                                            <option value="shipped">Shipped</option>
                                                            <option value="out_for_delivery">Out for Delivery</option>
                                                            <option value="delivered">Delivered</option>
                                                        </select>
                                                    </div>
                                                    <div style={{ display: 'flex', gap: '10px' }}>
                                                        <button
                                                            onClick={() => {
                                                                const partnerId = document.getElementById(`partner-${d.delivery_id}`).value;
                                                                const estDate = document.getElementById(`date-${d.delivery_id}`).value;
                                                                const status = document.getElementById(`status-${d.delivery_id}`).value;
                                                                handleUpdateDelivery(d.delivery_id, {
                                                                    partner_id: partnerId || null,
                                                                    estimated_date: estDate || null,
                                                                    status: status
                                                                });
                                                            }}
                                                            className="btn btn-primary"
                                                            style={{ flex: 1, padding: '10px' }}
                                                        >
                                                            Save Changes
                                                        </button>
                                                        <button
                                                            onClick={() => setEditingDelivery(null)}
                                                            className="btn btn-outline"
                                                            style={{ padding: '10px 20px' }}
                                                        >
                                                            Cancel
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={() => setEditingDelivery(d.delivery_id)}
                                                    className="btn btn-text"
                                                    style={{ marginTop: '10px', color: 'var(--primary-color)', padding: '8px 0', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}
                                                >
                                                    <FaEdit /> Edit Delivery
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </div>

            </div>

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                input:focus, select:focus {
                    outline: none;
                    border-color: var(--primary-color) !important;
                    box-shadow: 0 0 0 3px rgba(0,0,0,0.05);
                }
            `}</style>
        </div>
    );
};

export default AdminDelivery;
