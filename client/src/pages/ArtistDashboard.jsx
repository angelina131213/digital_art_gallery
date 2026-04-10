import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import PopUp from '../components/PopUp';



const ArtistDashboard = () => {
    const { user, updateUser } = useAuth();
    const [categories, setCategories] = useState([]);
    const [myPaintings, setMyPaintings] = useState([]);
    const [materialsList, setMaterialsList] = useState([]);
    const [stats, setStats] = useState({ total_revenue: 0, sold_count: 0 });
    const [alert, setAlert] = useState({ open: false, message: '', type: 'success' });

    const showAlert = (message, type = 'success') => {
        setAlert({ open: true, message, type });
    };

    // Modals State
    const [editingPainting, setEditingPainting] = useState(null);
    const [editSizes, setEditSizes] = useState([]);
    const [editMaterials, setEditMaterials] = useState('');

    const [viewingFeedback, setViewingFeedback] = useState(null);
    const [currentFeedbacks, setCurrentFeedbacks] = useState([]);

    const [uploadData, setUploadData] = useState({
        title: '',
        description: '',
        category_id: '',
        subcategory_id: '',
        custom_category_name: '',
        materials: '',
        image_file: null // Store the file object
    });



    // Dynamic sizes state
    const [sizes, setSizes] = useState([{ label: 'Standard', price: '', stock: 1 }]);

    const handleSizeChange = (index, field, value) => {
        const newSizes = [...sizes];
        newSizes[index][field] = value;
        setSizes(newSizes);
    };

    const addSizeRow = () => {
        setSizes([...sizes, { label: '', price: '', stock: 1 }]);
    };

    const removeSizeRow = (index) => {
        const newSizes = sizes.filter((_, i) => i !== index);
        setSizes(newSizes);
    };

    // Profile Form State
    const [profileData, setProfileData] = useState({
        name: user?.name || '',
        phone: user?.phone || '',
        bio: user?.bio || '',
        address: user?.address || '',
        city: user?.city || '',
        state: user?.state || '',
        pincode: user?.pincode || '',
        image_file: null // Store the file object
    });

    useEffect(() => {
        api.get('/paintings/categories').then(res => setCategories(res.data));
        api.get('/paintings/materials').then(res => setMaterialsList(res.data.map(m => m.material_name))).catch(() => { });
        fetchMyPaintings();
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const res = await api.get(`/artists/stats/${user.user_id}`);
            setStats(res.data);
        } catch (err) {
            console.error("Failed to fetch stats:", err);
        }
    };

    const fetchMyPaintings = async () => {
        try {
            const res = await api.get(`/paintings/artist/${user.user_id}`);
            setMyPaintings(res.data);
        } catch (err) {
            console.error("Failed to fetch paintings:", err);
        }
    };

    const handleUploadChange = (e) => {
        setUploadData({ ...uploadData, [e.target.name]: e.target.value });
    };

    const handleUploadFileChange = (e) => {
        setUploadData({ ...uploadData, image_file: e.target.files[0] });
    };

    const handleProfileChange = (e) => {
        setProfileData({ ...profileData, [e.target.name]: e.target.value });
    };

    const handleProfileFileChange = (e) => {
        setProfileData({ ...profileData, image_file: e.target.files[0] });
    };

    const handleUploadSubmit = async (e) => {
        e.preventDefault();

        if (sizes.length === 0 || !sizes[0].price) {
            showAlert("Please provide at least one size/frame with a price.");
            return;
        }

        const formData = new FormData();
        formData.append('artist_id', user.user_id);
        formData.append('title', uploadData.title);
        formData.append('description', uploadData.description);
        formData.append('price', sizes[0].price); // Base price
        formData.append('category_id', uploadData.category_id);
        formData.append('materials', uploadData.materials);
        formData.append('sizes', JSON.stringify(sizes));

        if (uploadData.subcategory_id) {
            formData.append('subcategory_id', uploadData.subcategory_id);
        }
        if (uploadData.custom_category_name) {
            formData.append('custom_category_name', uploadData.custom_category_name);
        }

        if (uploadData.image_file) {
            formData.append('image_file', uploadData.image_file);
        } else {
            showAlert("Please select an image file to upload.");
            return;
        }

        try {
            await api.post('/paintings/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            showAlert('Painting uploaded successfully! Waiting for Admin approval.');
            fetchMyPaintings(); // Refresh the list
            setUploadData({
                title: '',
                description: '',
                category_id: '',
                subcategory_id: '',
                custom_category_name: '',
                materials: '',
                image_file: null
            });
            setSizes([{ label: 'Standard', price: '', stock: 1 }]);
            // Reset file input
            e.target.reset();
        } catch (err) {
            showAlert('Upload failed: ' + (err.response?.data?.error || 'Unknown error'));
        }
    };

    const handleDeletePainting = async (paintingId) => {
        if (window.confirm("Are you sure you want to delete this painting?")) {
            try {
                await api.delete(`/paintings/${paintingId}`);
                showAlert('Painting deleted successfully!');
                fetchMyPaintings();
            } catch (err) {
                showAlert('Delete failed: ' + (err.response?.data?.error || 'Unknown error'));
            }
        }
    };

    const openEditModal = async (paintingId) => {
        try {
            const res = await api.get(`/paintings/${paintingId}`);
            setEditingPainting(res.data);
            if (res.data.sizes && res.data.sizes.length > 0) {
                setEditSizes(res.data.sizes.map(s => ({
                    label: s.size_label,
                    price: s.price,
                    stock: s.stock
                })));
            } else {
                setEditSizes([{ label: 'Standard', price: res.data.price, stock: 1 }]);
            }
            setEditMaterials(res.data.materials || '');

        } catch (err) {
            showAlert('Failed to load painting details.');
        }
    };

    const handleEditSizeChange = (index, field, value) => {
        const newSizes = [...editSizes];
        newSizes[index][field] = value;
        setEditSizes(newSizes);
    };

    const handleEditSubmit = async () => {
        if (editSizes.length === 0 || !editSizes[0].price) {
            showAlert("Please provide at least one size/frame with a price.");
            return;
        }
        try {
            await api.put(`/paintings/${editingPainting.painting_id}`, {
                price: editSizes[0].price,
                sizes: editSizes,
                materials: editMaterials,
            });
            showAlert('Painting updated successfully!');
            setEditingPainting(null);
            fetchMyPaintings();
        } catch (err) {
            showAlert('Update failed: ' + (err.response?.data?.error || 'Unknown error'));
        }
    };

    const openFeedbackModal = async (paintingId) => {
        try {
            const res = await api.get(`/feedback/painting/${paintingId}`);
            setCurrentFeedbacks(res.data);
            setViewingFeedback(paintingId);
        } catch (err) {
            showAlert('Failed to load feedback.');
        }
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append('user_id', user.user_id);
        formData.append('name', profileData.name);
        formData.append('phone', profileData.phone);
        formData.append('bio', profileData.bio);
        formData.append('address', profileData.address);
        formData.append('city', profileData.city);
        formData.append('state', profileData.state);
        formData.append('pincode', profileData.pincode);

        if (profileData.image_file) {
            formData.append('image_file', profileData.image_file);
        }

        try {
            const res = await api.put('/auth/update-profile', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            updateUser(res.data.user);
            setProfileData({
                name: res.data.user.name || '',
                phone: res.data.user.phone || '',
                bio: res.data.user.bio || '',
                address: res.data.user.address || '',
                city: res.data.user.city || '',
                state: res.data.user.state || '',
                pincode: res.data.user.pincode || '',
                image_file: null
            });
            showAlert('Profile updated successfully!');
        } catch (err) {
            alert('Update failed: ' + (err.response?.data?.error || 'Unknown error'));
        }
    };

    // Logical check for "Other" category to show custom name input
    const selectedCategoryName = categories.find(c => c.category_id == uploadData.category_id)?.category_name;
    const isCustomInputNeeded = selectedCategoryName === 'Other';

    return (
        <div className="page container" style={{ padding: '40px 20px', background: '#fafaf9' }}>
            <PopUp
                message={alert.message}
                type={alert.type}
                isOpen={alert.open}
                onClose={() => setAlert({ ...alert, open: false })}
            />
            {/* Artist Header */}
            <div style={{
                background: 'linear-gradient(135deg, #44403c 0%, #1c1917 100%)',
                padding: '50px',
                borderRadius: '30px',
                color: 'white',
                marginBottom: '40px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                boxShadow: '0 10px 30px -10px rgba(0,0,0,0.3)',
                position: 'relative',
                overflow: 'hidden'
            }}>
                <div style={{
                    position: 'absolute',
                    top: '-50px',
                    right: '-50px',
                    width: '300px',
                    height: '300px',
                    background: 'rgba(255,255,255,0.03)',
                    borderRadius: '50%',
                    pointerEvents: 'none'
                }}></div>
                <div style={{ zIndex: 1 }}>
                    <div style={{
                        display: 'inline-block',
                        background: 'rgba(255,255,255,0.1)',
                        padding: '4px 12px',
                        borderRadius: '50px',
                        fontSize: '0.75rem',
                        fontWeight: 'bold',
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        marginBottom: '15px',
                        border: '1px solid rgba(255,255,255,0.2)'
                    }}>
                        Artist Studio
                    </div>
                    <h2 style={{ fontSize: '3rem', marginBottom: '10px', fontWeight: '900', letterSpacing: '-1px' }}>
                        Creative <span style={{ color: 'var(--primary-color)' }}>Hub</span>
                    </h2>
                    <p style={{ opacity: 0.7, fontSize: '1.1rem', fontStyle: 'italic', maxWidth: '400px' }}>
                        {user.bio ? `"${user.bio}"` : 'Welcome to your creative space.'} — {user.name}
                    </p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px', zIndex: 1 }}>
                    {user.profile_image ? (
                        <div style={{ position: 'relative' }}>
                            <img
                                src={user.profile_image}
                                alt="Profile"
                                style={{
                                    width: '120px',
                                    height: '120px',
                                    borderRadius: '30px',
                                    border: '4px solid rgba(255,255,255,0.15)',
                                    objectFit: 'cover',
                                    transform: 'rotate(-3deg)',
                                    boxShadow: '0 10px 20px rgba(0,0,0,0.2)'
                                }}
                            />
                        </div>
                    ) : (
                        <div style={{
                            width: '100px',
                            height: '100px',
                            borderRadius: '50%',
                            background: 'rgba(255,255,255,0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '3rem'
                        }}>🎨</div>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-2" style={{ gap: '40px', alignItems: 'start' }}>

                {/* Left Col: Upload & Stats */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                    {/* Stats */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
                        <div style={{
                            background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                            padding: '25px',
                            borderRadius: '20px',
                            color: '#92400e',
                            boxShadow: '0 4px 15px rgba(217, 119, 6, 0.1)',
                            border: '1px solid #fcd34d'
                        }}>
                            <div style={{ fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase', opacity: 0.8, marginBottom: '5px' }}>Total Sales</div>
                            <div style={{ fontSize: '1.8rem', fontWeight: '900', letterSpacing: '-1px' }}>₹{stats.total_revenue || 0}</div>
                        </div>
                        <div style={{
                            background: 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)',
                            padding: '25px',
                            borderRadius: '20px',
                            color: '#166534',
                            boxShadow: '0 4px 15px rgba(22, 101, 52, 0.1)',
                            border: '1px solid #86efac'
                        }}>
                            <div style={{ fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase', opacity: 0.8, marginBottom: '5px' }}>Net Earnings</div>
                            <div style={{ fontSize: '1.8rem', fontWeight: '900', letterSpacing: '-1px' }}>₹{stats.net_earnings || 0}</div>
                            <div style={{ fontSize: '0.7rem', opacity: 0.8 }}>(After 10% Platform Fee)</div>
                        </div>
                        <div style={{
                            background: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%)',
                            padding: '25px',
                            borderRadius: '20px',
                            color: '#075985',
                            boxShadow: '0 4px 15px rgba(2, 132, 199, 0.1)',
                            border: '1px solid #7dd3fc'
                        }}>
                            <div style={{ fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase', opacity: 0.8, marginBottom: '5px' }}>Sales Count</div>
                            <div style={{ fontSize: '1.8rem', fontWeight: '900', letterSpacing: '-1px' }}>{stats.sold_count || 0}</div>
                        </div>
                    </div>

                    <div className="card" style={{ padding: '40px' }}>
                        <h3 style={{ marginBottom: '25px', color: 'var(--secondary-color)' }}>Upload New Artwork</h3>
                        <form onSubmit={handleUploadSubmit}>
                            <div className="input-group">
                                <label>Artwork Title</label>
                                <input type="text" name="title" value={uploadData.title} onChange={handleUploadChange} required placeholder="e.g. Sunset Dreams" />
                            </div>

                            <div className="input-group">
                                <label>Description & Story</label>
                                <textarea name="description" value={uploadData.description} onChange={handleUploadChange} required rows="4" placeholder="Tell the story behind this piece..." style={{ resize: 'vertical' }}></textarea>
                            </div>

                            <div className="grid grid-cols-1" style={{ gap: '20px', marginBottom: '20px' }}>
                                <div className="input-group">
                                    <label>Category</label>
                                    <select
                                        name="category_id"
                                        value={uploadData.category_id}
                                        onChange={(e) => {
                                            handleUploadChange(e);
                                            // Reset subcategory when category changes
                                            setUploadData(prev => ({ ...prev, subcategory_id: '' }));
                                        }}
                                        required
                                    >
                                        <option value="">Select Category</option>
                                        {categories.map(cat => (
                                            <option key={cat.category_id} value={cat.category_id}>
                                                {cat.category_name}
                                                {cat.category_name === 'Customize' && ' - For commissioned work'}
                                                {cat.category_name === 'Other' && ' - For unique custom styles'}
                                            </option>
                                        ))}
                                    </select>
                                    <small style={{ color: '#666', fontSize: '0.8rem', marginTop: '5px', display: 'block' }}>
                                        💡 Use "Customize" for commission work, "Other" to create your own style category
                                    </small>
                                </div>
                            </div>

                            <div className="input-group">
                                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span>Frame Sizes, Pricing & Stock</span>
                                    <button type="button" onClick={addSizeRow} className="btn-outline" style={{ padding: '4px 10px', fontSize: '0.8rem' }}>+ Add Size</button>
                                </label>
                                {sizes.map((size, index) => (
                                    <div key={index} style={{ display: 'flex', gap: '10px', marginBottom: '10px', alignItems: 'center' }}>
                                        <input
                                            type="text"
                                            placeholder="e.g. 12x16 Frame"
                                            value={size.label}
                                            onChange={(e) => handleSizeChange(index, 'label', e.target.value)}
                                            style={{ flex: 2 }}
                                            required
                                        />
                                        <input
                                            type="number"
                                            placeholder="₹ Price"
                                            value={size.price}
                                            onChange={(e) => handleSizeChange(index, 'price', e.target.value)}
                                            min="0"
                                            style={{ flex: 1.5 }}
                                            required
                                        />
                                        <input
                                            type="number"
                                            placeholder="Stock"
                                            value={size.stock}
                                            onChange={(e) => handleSizeChange(index, 'stock', e.target.value)}
                                            min="1"
                                            style={{ flex: 1 }}
                                            title="Number of pieces available"
                                            required
                                        />
                                        {sizes.length > 1 && (
                                            <button type="button" onClick={() => removeSizeRow(index)} style={{ background: 'transparent', border: 'none', color: '#c62828', cursor: 'pointer', padding: '10px' }}>
                                                ✕
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>

                            <div className="input-group">
                                <label>Primary Medium / Materials</label>
                                <select name="materials" value={uploadData.materials} onChange={handleUploadChange} required>
                                    <option value="">Select Materials</option>
                                    {materialsList.map(m => <option key={m} value={m}>{m}</option>)}
                                </select>
                                <small style={{ color: '#666', fontSize: '0.8rem', marginTop: '5px', display: 'block' }}>
                                    The choice of materials significantly impacts the base value.
                                </small>
                            </div>

                            {/* Subcategory Dropdown */}
                            {uploadData.category_id && categories.find(c => c.category_id == uploadData.category_id)?.subcategories.length > 0 && (
                                <div className="input-group" style={{ animation: 'fadeIn 0.3s' }}>
                                    <label>Subcategory (Style) - Optional</label>
                                    <select name="subcategory_id" value={uploadData.subcategory_id} onChange={handleUploadChange}>
                                        <option value="">Select Subcategory (Optional)</option>
                                        {categories.find(c => c.category_id == uploadData.category_id).subcategories.map(sub => (
                                            <option key={sub.subcategory_id} value={sub.subcategory_id}>{sub.subcategory_name}</option>
                                        ))}
                                    </select>
                                    <small style={{ color: '#666', fontSize: '0.8rem', marginTop: '5px', display: 'block' }}>
                                        Choose a specific style within this category
                                    </small>
                                </div>
                            )}

                            {isCustomInputNeeded && (
                                <div className="input-group" style={{ animation: 'fadeIn 0.3s', background: '#fffaeb', padding: '20px', borderRadius: '8px', border: '1px solid #ffd966' }}>
                                    <label style={{ color: '#cc5500', fontWeight: 'bold' }}>
                                        ✨ Create Your Custom {selectedCategoryName === 'Customize' ? 'Commission' : 'Style'} Name
                                    </label>
                                    <input
                                        type="text"
                                        name="custom_category_name"
                                        value={uploadData.custom_category_name}
                                        onChange={handleUploadChange}
                                        required
                                        placeholder={selectedCategoryName === 'Customize'
                                            ? "e.g. Pet Portraits, Wedding Art, Custom Logos"
                                            : "e.g. Neo-Expressionism, Digital Fusion, Abstract Realism"}
                                        style={{ borderColor: '#ffd966' }}
                                    />
                                    <small style={{ color: '#666', fontSize: '0.85rem', marginTop: '8px', display: 'block' }}>
                                        🎨 This will create a new subcategory that customers can discover!<br />
                                        {selectedCategoryName === 'Customize'
                                            ? 'Examples: "Corporate Branding", "Family Portraits", "Landscape Commissions"'
                                            : 'Examples: "Cyber Art", "Spiritual Mandalas", "Urban Graffiti"'}
                                    </small>
                                </div>
                            )}

                            <div className="input-group">
                                <label>Artwork Image (Upload File)</label>
                                <input type="file" accept="image/*" onChange={handleUploadFileChange} required />
                                <small style={{ color: 'gray', marginTop: '5px', display: 'block' }}>Upload a photo of your masterpiece.</small>
                            </div>

                            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px', padding: '15px' }}>
                                Publish Artwork
                            </button>
                        </form>
                    </div>
                </div>

                {/* Right Col: Profile Settings */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>

                    <div className="card" style={{ padding: '30px', borderTop: '4px solid var(--primary-color)' }}>
                        <h3 style={{ marginBottom: '20px' }}>Artist Profile Settings</h3>
                        <form onSubmit={handleProfileUpdate}>
                            <div className="input-group">
                                <label>Artist Name</label>
                                <input type="text" name="name" value={profileData.name} onChange={handleProfileChange} required />
                            </div>
                            <div className="input-group">
                                <label>Phone</label>
                                <input type="text" name="phone" value={profileData.phone} onChange={handleProfileChange} />
                            </div>
                            <div className="input-group">
                                <label>Bio</label>
                                <textarea name="bio" value={profileData.bio} onChange={handleProfileChange} rows="3"></textarea>
                            </div>
                            <div className="input-group">
                                <label>Update Profile Picture (Upload File)</label>
                                <input type="file" accept="image/*" onChange={handleProfileFileChange} />
                            </div>

                            {/* Pickup Address Section */}
                            <div style={{ marginTop: '15px', padding: '15px', background: '#fef3c7', borderRadius: '12px', border: '1px solid #fde68a' }}>
                                <h4 style={{ margin: '0 0 10px 0', color: '#92400e', fontSize: '0.9rem' }}>📍 Pickup Address (Courier Pickup Location)</h4>
                                <p style={{ fontSize: '0.75rem', color: '#a16207', marginBottom: '10px' }}>This is where couriers will collect paintings for delivery to customers.</p>
                                <div className="input-group" style={{ marginBottom: '10px' }}>
                                    <label style={{ fontSize: '0.85rem', color: '#78350f' }}>Full Address</label>
                                    <input type="text" name="address" value={profileData.address} onChange={handleProfileChange} placeholder="House/Flat No, Street, Landmark" style={{ border: '1px solid #fcd34d' }} />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                                    <div className="input-group">
                                        <label style={{ fontSize: '0.85rem', color: '#78350f' }}>City</label>
                                        <input type="text" name="city" value={profileData.city} onChange={handleProfileChange} placeholder="Mumbai" style={{ border: '1px solid #fcd34d' }} />
                                    </div>
                                    <div className="input-group">
                                        <label style={{ fontSize: '0.85rem', color: '#78350f' }}>State</label>
                                        <input type="text" name="state" value={profileData.state} onChange={handleProfileChange} placeholder="Maharashtra" style={{ border: '1px solid #fcd34d' }} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label style={{ fontSize: '0.85rem', color: '#78350f' }}>Pincode</label>
                                    <input type="text" name="pincode" value={profileData.pincode} onChange={handleProfileChange} placeholder="400001" maxLength="6" style={{ border: '1px solid #fcd34d' }} />
                                </div>
                            </div>

                            <button type="submit" className="btn btn-outline" style={{ width: '100%', marginTop: '15px' }}>
                                Update Profile
                            </button>
                        </form>
                    </div>

                    <div className="card" style={{ padding: '30px', flex: 1, maxHeight: '600px', overflowY: 'auto' }}>
                        <h3 style={{ marginBottom: '20px' }}>Recent Uploads</h3>
                        {myPaintings.length === 0 ? (
                            <p style={{ color: '#999', fontStyle: 'italic' }}>You haven't uploaded any artworks yet.</p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                {myPaintings.map(p => (
                                    <div key={p.painting_id} style={{ display: 'flex', gap: '15px', padding: '15px', background: '#f8f9fa', borderRadius: '8px', border: '1px solid #eee' }}>
                                        <img src={p.image_url} alt={p.title} style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '4px' }} />
                                        <div style={{ flex: 1 }}>
                                            <h4 style={{ margin: '0 0 5px 0' }}>
                                                <Link to={`/painting/${p.painting_id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                                                    {p.title}
                                                </Link>
                                            </h4>
                                            <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '8px' }}>{p.category_name} • ₹{p.price}</div>

                                            {/* Status Badge */}
                                            <span style={{
                                                padding: '4px 10px',
                                                borderRadius: '20px',
                                                fontSize: '0.75rem',
                                                fontWeight: 'bold',
                                                textTransform: 'uppercase',
                                                background: p.status === 'approved' ? '#e8f5e9' : p.status === 'rejected' ? '#ffebee' : p.status === 'sold' ? '#e3f2fd' : '#fff3e0',
                                                color: p.status === 'approved' ? '#2e7d32' : p.status === 'rejected' ? '#c62828' : p.status === 'sold' ? '#1565c0' : '#ef6c00',
                                                marginRight: '10px'
                                            }}>
                                                {p.status}
                                            </span>

                                            {p.status === 'pending' && p.admin_suggested_price && (
                                                <div style={{ marginTop: '10px', padding: '10px', background: '#fffbeb', borderRadius: '5px', border: '1px dashed #f59e0b' }}>
                                                    <strong style={{ color: '#d97706', fontSize: '0.8rem' }}>⚠️ Admin Suggested Action:</strong>
                                                    <p style={{ margin: '5px 0 0 0', fontSize: '0.85rem' }}>
                                                        Suggested Price: <b>₹{p.admin_suggested_price}</b><br />
                                                        Reason: {p.admin_feedback}
                                                    </p>
                                                    <p style={{ margin: '5px 0 0 0', fontSize: '0.75rem', color: 'gray' }}>
                                                        Use <b>"Edit Price/Sizes"</b> below to apply adjustments.
                                                    </p>
                                                </div>
                                            )}

                                            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                                {p.status !== 'sold' && (
                                                    <button
                                                        onClick={() => openEditModal(p.painting_id)}
                                                        style={{ background: 'transparent', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: '0.85rem', textDecoration: 'underline' }}>
                                                        Edit Price/Sizes
                                                    </button>
                                                )}

                                                <button
                                                    onClick={() => openFeedbackModal(p.painting_id)}
                                                    style={{ background: 'transparent', border: 'none', color: '#1565c0', cursor: 'pointer', fontSize: '0.85rem', textDecoration: 'underline' }}>
                                                    View Feedback
                                                </button>

                                                <button
                                                    onClick={() => handleDeletePainting(p.painting_id)}
                                                    style={{ background: 'transparent', border: 'none', color: '#c62828', cursor: 'pointer', fontSize: '0.85rem', textDecoration: 'underline' }}>
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                </div>
            </div>

            {/* Edit Modal */}
            {
                editingPainting && (
                    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                        <div style={{ background: 'white', padding: '30px', width: '500px', borderRadius: '12px', maxHeight: '90vh', overflowY: 'auto' }}>
                            <h3>Edit Price & Sizes for "{editingPainting.title}"</h3>

                            <div className="input-group" style={{ marginTop: '20px' }}>
                                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span>Frame Sizes, Pricing & Stock</span>
                                    <button type="button" onClick={() => setEditSizes([...editSizes, { label: '', price: '', stock: 1 }])} className="btn-outline" style={{ padding: '4px 10px', fontSize: '0.8rem' }}>+ Add Size</button>
                                </label>
                                {editSizes.map((size, index) => (
                                    <div key={index} style={{ display: 'flex', gap: '10px', marginBottom: '10px', alignItems: 'center' }}>
                                        <input
                                            type="text"
                                            placeholder="e.g. 12x16 Frame"
                                            value={size.label}
                                            onChange={(e) => handleEditSizeChange(index, 'label', e.target.value)}
                                            style={{ flex: 2 }}
                                        />
                                        <input
                                            type="number"
                                            placeholder="₹ Price"
                                            value={size.price}
                                            onChange={(e) => handleEditSizeChange(index, 'price', e.target.value)}
                                            style={{ flex: 1.5 }}
                                        />
                                        <input
                                            type="number"
                                            placeholder="Stock"
                                            value={size.stock}
                                            onChange={(e) => handleEditSizeChange(index, 'stock', e.target.value)}
                                            style={{ flex: 1 }}
                                        />
                                        {editSizes.length > 1 && (
                                            <button type="button" onClick={() => setEditSizes(editSizes.filter((_, i) => i !== index))} style={{ background: 'transparent', border: 'none', color: '#c62828', cursor: 'pointer' }}>✕</button>
                                        )}
                                    </div>
                                ))}
                            </div>

                            <div className="input-group" style={{ marginTop: '20px' }}>
                                <label>Materials Used</label>
                                <select value={editMaterials} onChange={(e) => setEditMaterials(e.target.value)}>
                                    <option value="">Select Materials</option>
                                    {materialsList.map(m => <option key={m} value={m}>{m}</option>)}
                                </select>
                            </div>

                            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                                <button onClick={handleEditSubmit} className="btn btn-primary" style={{ flex: 1 }}>Save Changes</button>
                                <button onClick={() => setEditingPainting(null)} className="btn btn-outline" style={{ flex: 1 }}>Cancel</button>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Feedback Modal */}
            {
                viewingFeedback && (
                    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                        <div style={{ background: 'white', padding: '30px', width: '500px', borderRadius: '12px', maxHeight: '90vh', overflowY: 'auto' }}>
                            <h3 style={{ marginBottom: '20px' }}>Customer Feedback</h3>

                            {currentFeedbacks.length === 0 ? (
                                <p style={{ color: 'gray' }}>No feedback yet for this painting.</p>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                    {currentFeedbacks.map((fb, idx) => (
                                        <div key={idx} style={{ background: '#f8f9fa', padding: '15px', borderRadius: '8px', border: '1px solid #eee' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                                <strong>{fb.user_name}</strong>
                                                <span style={{ color: '#f5b041' }}>{'★'.repeat(fb.rating)}{'☆'.repeat(5 - fb.rating)}</span>
                                            </div>
                                            <p style={{ margin: 0, color: '#555' }}>"{fb.comment}"</p>
                                            <small style={{ color: '#aaa', marginTop: '10px', display: 'block' }}>
                                                {new Date(fb.created_at).toLocaleDateString()}
                                            </small>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <button onClick={() => setViewingFeedback(null)} className="btn btn-outline" style={{ width: '100%', marginTop: '20px' }}>Close</button>
                        </div>
                    </div>
                )
            }

        </div >
    );
};

export default ArtistDashboard;
