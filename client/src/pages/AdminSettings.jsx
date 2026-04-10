import React, { useState, useEffect } from 'react';
import api from '../api';
import { FaPlus, FaTrash, FaPalette, FaLayerGroup, FaPaintBrush, FaFilter } from 'react-icons/fa';

const AdminSettings = () => {
    const [categories, setCategories] = useState([]);
    const [materials, setMaterials] = useState([]);

    const [newCatName, setNewCatName] = useState('');
    const [newCatDesc, setNewCatDesc] = useState('');
    const [newMatName, setNewMatName] = useState('');
    const [newSubName, setNewSubName] = useState('');
    const [selectedCatForSub, setSelectedCatForSub] = useState('');

    const [expandedCat, setExpandedCat] = useState(null);
    const [subcategories, setSubcategories] = useState({});

    useEffect(() => { fetchCategories(); fetchMaterials(); }, []);

    const fetchCategories = async () => {
        try {
            const res = await api.get('/paintings/categories');
            setCategories(res.data);
            // Build subcategory map
            const subMap = {};
            res.data.forEach(c => { subMap[c.category_id] = c.subcategories || []; });
            setSubcategories(subMap);
        } catch (err) { console.error(err); }
    };

    const fetchMaterials = async () => {
        try {
            const res = await api.get('/admin/materials');
            setMaterials(res.data);
        } catch (err) { console.error(err); }
    };

    const addCategory = async () => {
        if (!newCatName.trim()) return;
        try {
            await api.post('/admin/categories', { category_name: newCatName, description: newCatDesc });
            setNewCatName(''); setNewCatDesc('');
            fetchCategories();
        } catch (err) { alert(err.response?.data?.error || 'Failed'); }
    };

    const deleteCategory = async (id) => {
        if (!window.confirm('Delete this category and all its subcategories?')) return;
        try {
            await api.delete(`/admin/categories/${id}`);
            fetchCategories();
        } catch (err) { alert(err.response?.data?.error || 'Failed – category may be in use'); }
    };

    const addSubcategory = async () => {
        if (!selectedCatForSub || !newSubName.trim()) return;
        try {
            await api.post('/admin/subcategories', { category_id: selectedCatForSub, subcategory_name: newSubName });
            setNewSubName('');
            fetchCategories();
        } catch (err) { alert(err.response?.data?.error || 'Failed'); }
    };

    const deleteSubcategory = async (id) => {
        if (!window.confirm('Delete this subcategory?')) return;
        try {
            await api.delete(`/admin/subcategories/${id}`);
            fetchCategories();
        } catch (err) { alert(err.response?.data?.error || 'Failed – subcategory may be in use'); }
    };

    const addMaterial = async () => {
        if (!newMatName.trim()) return;
        try {
            await api.post('/admin/materials', { material_name: newMatName });
            setNewMatName('');
            fetchMaterials();
        } catch (err) { alert(err.response?.data?.error || 'Failed'); }
    };

    const deleteMaterial = async (id) => {
        if (!window.confirm('Delete this material?')) return;
        try {
            await api.delete(`/admin/materials/${id}`);
            fetchMaterials();
        } catch (err) { alert(err.response?.data?.error || 'Failed'); }
    };


    const inputStyle = { padding: '10px 15px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '0.95rem', outline: 'none', flex: 1 };
    const addBtnStyle = { padding: '10px 20px', borderRadius: '8px', background: 'var(--primary-color)', color: '#fff', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 'bold', fontSize: '0.9rem', whiteSpace: 'nowrap' };
    const delBtnStyle = { background: 'none', border: 'none', color: '#e74c3c', cursor: 'pointer', padding: '5px' };

    return (
        <div className="page container" style={{ padding: '60px 20px', maxWidth: '1000px', margin: '0 auto' }}>
            <h2 className="section-title">Site Settings</h2>
            <p style={{ color: '#666', marginBottom: '40px' }}>Manage categories, subcategories, and materials available on the platform.</p>

            {/* ── Categories ── */}
            <div className="card" style={{ padding: '30px', marginBottom: '30px' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                    <FaPalette style={{ color: 'var(--primary-color)' }} /> Categories
                </h3>
                <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
                    <input style={inputStyle} placeholder="New category name" value={newCatName} onChange={e => setNewCatName(e.target.value)} />
                    <input style={{ ...inputStyle, maxWidth: '250px' }} placeholder="Description (optional)" value={newCatDesc} onChange={e => setNewCatDesc(e.target.value)} />
                    <button style={addBtnStyle} onClick={addCategory}><FaPlus /> Add</button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {categories.map(c => (
                        <div key={c.category_id}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 15px', background: expandedCat === c.category_id ? '#f0f4ff' : '#f8f9fa', borderRadius: '8px', cursor: 'pointer', transition: 'background 0.2s' }}
                                onClick={() => setExpandedCat(expandedCat === c.category_id ? null : c.category_id)}>
                                <div>
                                    <strong>{c.category_name}</strong>
                                    {c.description && <span style={{ color: '#999', marginLeft: '10px', fontSize: '0.85rem' }}>– {c.description}</span>}
                                    <span style={{ marginLeft: '10px', fontSize: '0.75rem', background: '#e3f2fd', color: '#1565c0', padding: '2px 8px', borderRadius: '10px' }}>
                                        {(subcategories[c.category_id] || []).length} subs
                                    </span>
                                </div>
                                <button style={delBtnStyle} onClick={(e) => { e.stopPropagation(); deleteCategory(c.category_id); }} title="Delete category"><FaTrash /></button>
                            </div>
                            {expandedCat === c.category_id && (
                                <div style={{ marginLeft: '25px', marginTop: '8px', padding: '15px', background: '#fafbfc', borderRadius: '8px', borderLeft: '3px solid var(--primary-color)' }}>
                                    <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#666', marginBottom: '10px' }}>Subcategories:</div>
                                    {(subcategories[c.category_id] || []).length === 0 ? (
                                        <p style={{ color: '#999', fontSize: '0.85rem' }}>No subcategories yet.</p>
                                    ) : (
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                                            {(subcategories[c.category_id] || []).map(s => (
                                                <span key={s.subcategory_id} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#fff', border: '1px solid #eee', padding: '6px 12px', borderRadius: '20px', fontSize: '0.85rem' }}>
                                                    {s.subcategory_name}
                                                    <button style={{ ...delBtnStyle, fontSize: '0.7rem' }} onClick={() => deleteSubcategory(s.subcategory_id)}><FaTrash /></button>
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* ── Add Subcategory ── */}
            <div className="card" style={{ padding: '30px', marginBottom: '30px' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                    <FaLayerGroup style={{ color: '#8e44ad' }} /> Add Subcategory
                </h3>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <select style={{ ...inputStyle, maxWidth: '250px', cursor: 'pointer' }} value={selectedCatForSub} onChange={e => setSelectedCatForSub(e.target.value)}>
                        <option value="">Select Category...</option>
                        {categories.map(c => <option key={c.category_id} value={c.category_id}>{c.category_name}</option>)}
                    </select>
                    <input style={inputStyle} placeholder="Subcategory name" value={newSubName} onChange={e => setNewSubName(e.target.value)} />
                    <button style={addBtnStyle} onClick={addSubcategory}><FaPlus /> Add</button>
                </div>
            </div>

            {/* ── Materials ── */}
            <div className="card" style={{ padding: '30px' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                    <FaPaintBrush style={{ color: '#e67e22' }} /> Materials
                </h3>
                <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                    <input style={inputStyle} placeholder="New material name (e.g. Spray Paint)" value={newMatName} onChange={e => setNewMatName(e.target.value)} />
                    <button style={addBtnStyle} onClick={addMaterial}><FaPlus /> Add</button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    {materials.map(m => (
                        <span key={m.material_id} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#fff8f0', border: '1px solid #fde8d0', padding: '8px 15px', borderRadius: '20px', fontSize: '0.9rem' }}>
                            🎨 {m.material_name}
                            <button style={{ ...delBtnStyle, fontSize: '0.75rem' }} onClick={() => deleteMaterial(m.material_id)}><FaTrash /></button>
                        </span>
                    ))}
                    {materials.length === 0 && <p style={{ color: '#999' }}>No materials configured yet.</p>}
                </div>
            </div>

        </div>
    );
};


export default AdminSettings;
