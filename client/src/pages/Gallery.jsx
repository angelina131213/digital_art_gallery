import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api';
import PaintingCard from '../components/PaintingCard';
import CategorySidebar from '../components/CategorySidebar';
import { FaFilter } from 'react-icons/fa';
import './Gallery.css'; // Import the new artistic styles

const Gallery = () => {
    const location = useLocation();

    const [selectedCategory, setSelectedCategory] = useState(() => {
        const queryParams = new URLSearchParams(location.search);
        return queryParams.get('category') || '';
    });

    const [selectedSubcategory, setSelectedSubcategory] = useState(() => {
        const queryParams = new URLSearchParams(location.search);
        return queryParams.get('subcategory') || '';
    });

    const [selectedArtist, setSelectedArtist] = useState(() => {
        const queryParams = new URLSearchParams(location.search);
        return queryParams.get('artist_id') || '';
    });

    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [selectedSize, setSelectedSize] = useState('');

    const [paintings, setPaintings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [priceRange, setPriceRange] = useState('any'); // 'any', range_id, 'custom'
    const [fetchedPriceRanges, setFetchedPriceRanges] = useState([]);
    const [customInputsVisible, setCustomInputsVisible] = useState(false);

    // Update state if URL changes (e.g. navigation) but component stays mounted
    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const cat = queryParams.get('category');
        const sub = queryParams.get('subcategory');
        const artId = queryParams.get('artist_id');

        if (cat !== selectedCategory) setSelectedCategory(cat || '');
        if (sub !== selectedSubcategory) setSelectedSubcategory(sub || '');
        if (artId !== selectedArtist) setSelectedArtist(artId || '');

        fetchRanges();
    }, [location.search]);

    const fetchRanges = async () => {
        try {
            const res = await api.get('/paintings/price-ranges');
            setFetchedPriceRanges(res.data);
        } catch (err) { console.error(err); }
    };

    useEffect(() => {
        let active = true;
        const controller = new AbortController();

        const fetchPaintings = async () => {
            setLoading(true);
            try {
                let url = '/paintings/';
                const params = new URLSearchParams();
                if (selectedCategory) params.append('category_id', selectedCategory);
                if (selectedSubcategory) params.append('subcategory_id', selectedSubcategory);
                if (selectedArtist) params.append('artist_id', selectedArtist);
                if (minPrice) params.append('min_price', minPrice);
                if (maxPrice) params.append('max_price', maxPrice);
                if (selectedSize) params.append('size', selectedSize);

                if (params.toString()) {
                    url += `?${params.toString()}`;
                }

                const res = await api.get(url, { signal: controller.signal });
                if (active) {
                    setPaintings(res.data);
                }
            } catch (err) {
                if (err.name !== 'CanceledError' && active) {
                    console.error(err);
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        fetchPaintings();

        return () => {
            active = false;
            controller.abort();
        };
    }, [selectedCategory, selectedSubcategory, selectedArtist, minPrice, maxPrice, selectedSize]);

    const handleCategorySelect = (catId) => {
        setSelectedCategory(catId);
        setSelectedSubcategory(""); // Reset subcategory when picking a main category
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleSubcategorySelect = (subId) => {
        setSelectedSubcategory(subId);
        // We don't necessarily need to set selectedCategory here if the backend 
        // can filter by just subcategory_id, which it does.
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const clearFilters = () => {
        setSelectedCategory('');
        setSelectedSubcategory('');
        setSelectedArtist('');
        setMinPrice('');
        setMaxPrice('');
        setSelectedSize('');
        setPriceRange('any');
        setCustomInputsVisible(false);
    };

    const handlePriceRangeChange = (e) => {
        const val = e.target.value;
        setPriceRange(val);

        if (val === 'any') {
            setMinPrice('');
            setMaxPrice('');
            setCustomInputsVisible(false);
        } else if (val === 'custom') {
            setCustomInputsVisible(true);
        } else {
            const range = fetchedPriceRanges.find(r => r.range_id == val);
            if (range) {
                setMinPrice(range.min_price);
                setMaxPrice(range.max_price);
            }
            setCustomInputsVisible(false);
        }
    };

    return (
        <div className="gallery-page">
            <div className="gallery-container">

                {/* Mobile Filter Toggle */}
                <div className="mobile-filter-bar" style={{ display: 'none', marginBottom: '20px' }}>
                    <button
                        className="filter-btn active mobile-toggle-btn"
                        onClick={() => setIsSidebarOpen(true)}
                        style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%', justifyContent: 'center' }}
                    >
                        <FaFilter /> Filter Artworks
                    </button>
                </div>

                <div className="gallery-layout">

                    {/* Sidebar Area */}
                    <aside className="gallery-sidebar-wrapper">
                        <CategorySidebar
                            onSelectCategory={handleCategorySelect}
                            onSelectSubcategory={handleSubcategorySelect}
                            activeCategory={selectedCategory}
                            activeSubcategory={selectedSubcategory}
                            isMobileOpen={isSidebarOpen}
                            onCloseMobile={() => setIsSidebarOpen(false)}
                        />
                    </aside>

                    {/* Main Content */}
                    <main className="gallery-main">
                        <div className="gallery-header">
                            <h2 className="gallery-title">Art Gallery</h2>
                            <p className="gallery-subtitle">
                                Immerse yourself in our curated collection. Explore unique styles, vibrant colors, and expressions of creativity.
                            </p>
                        </div>

                        <div className="filters-row" style={{ flexWrap: 'wrap', gap: '15px' }}>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <button
                                    className={`filter-btn ${(!selectedCategory && !selectedSubcategory && !minPrice && !maxPrice && !selectedSize) ? 'active' : ''}`}
                                    onClick={clearFilters}
                                    style={(!selectedCategory && !selectedSubcategory && !minPrice && !maxPrice && !selectedSize) ? {
                                        background: 'var(--primary-color)',
                                        color: 'white',
                                        boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                                        transform: 'scale(1.05)'
                                    } : {}}
                                >
                                    All Masterpieces
                                </button>
                            </div>

                            <div className="filter-group" style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'white', padding: '5px 15px', borderRadius: '50px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
                                <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#666' }}>Price Range:</span>
                                <select
                                    style={{ border: 'none', fontSize: '0.85rem', background: 'transparent', cursor: 'pointer' }}
                                    value={priceRange}
                                    onChange={handlePriceRangeChange}
                                >
                                    <option value="any">Any Price</option>
                                    {fetchedPriceRanges.map(r => (
                                        <option key={r.range_id} value={r.range_id}>{r.label}</option>
                                    ))}
                                    <option value="custom">Custom Range...</option>
                                </select>

                                {customInputsVisible && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginLeft: '10px', animation: 'fadeIn 0.3s' }}>
                                        <input
                                            type="number"
                                            placeholder="Min"
                                            style={{ width: '60px', border: 'none', borderBottom: '1px solid #ddd', fontSize: '0.85rem' }}
                                            value={minPrice}
                                            onChange={(e) => setMinPrice(e.target.value)}
                                        />
                                        <span>-</span>
                                        <input
                                            type="number"
                                            placeholder="Max"
                                            style={{ width: '60px', border: 'none', borderBottom: '1px solid #ddd', fontSize: '0.85rem' }}
                                            value={maxPrice}
                                            onChange={(e) => setMaxPrice(e.target.value)}
                                        />
                                    </div>
                                )}
                            </div>

                            <div className="filter-group" style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'white', padding: '5px 15px', borderRadius: '50px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
                                <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#666' }}>Size:</span>
                                <select
                                    style={{ border: 'none', fontSize: '0.85rem', background: 'transparent', cursor: 'pointer' }}
                                    value={selectedSize}
                                    onChange={(e) => setSelectedSize(e.target.value)}
                                >
                                    <option value="">Any Size</option>
                                    <option value="Standard">Standard</option>
                                    <option value="Small (8x10)">Small (8x10)</option>
                                    <option value="Medium (12x16)">Medium (12x16)</option>
                                    <option value="Large (18x24)">Large (18x24)</option>
                                    <option value="X-Large (24x36)">X-Large (24x36)</option>
                                </select>
                            </div>
                        </div>

                        {loading ? (
                            <div className="gallery-loading">
                                <div className="spinner"></div>
                                <p>Curating your experience...</p>
                            </div>
                        ) : paintings.length === 0 ? (
                            <div className="gallery-empty">
                                <h3>No paintings available</h3>
                                <p>No artworks match your selected price or size filters. Try expanding your search!</p>
                                <button
                                    onClick={clearFilters}
                                    className="filter-btn active"
                                    style={{ marginTop: '20px' }}
                                >
                                    View All Artworks
                                </button>
                            </div>
                        ) : (
                            <div className="gallery-grid">
                                {paintings.map(painting => (
                                    <PaintingCard key={painting.painting_id} painting={painting} />
                                ))}
                            </div>
                        )}
                    </main>
                </div>
            </div>

            {/* Inline Responsive Styles for Gallery Page specific layout */}
            <style>{`
                @media (max-width: 900px) {
                    .mobile-filter-bar {
                        display: block !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default Gallery;
