import React, { useState, useEffect } from "react";
import axios from "axios";
import "./CategorySidebar.css";
import { FaSearch, FaChevronDown, FaCircle } from "react-icons/fa"; // Assuming react-icons is installed

const CategorySidebar = ({ onSelectCategory, onSelectSubcategory, activeCategory, activeSubcategory, isMobileOpen, onCloseMobile }) => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [expandedCategory, setExpandedCategory] = useState(null);

    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const response = await axios.get("http://127.0.0.1:5000/api/paintings/categories");
            setCategories(response.data.filter(cat => cat.category_name !== 'Customize'));
            setLoading(false);
        } catch (err) {
            setError("Failed to load categories");
            setLoading(false);
        }
    };

    const handleToggle = (categoryId) => {
        setExpandedCategory(expandedCategory === categoryId ? null : categoryId);
        if (onSelectCategory) {
            onSelectCategory(categoryId);
        }
    };

    const handleSubcategoryClick = (subId) => {

        if (onSelectSubcategory) {
            onSelectSubcategory(subId);
        }
        // Mobile close trigger
        if (onCloseMobile) {
            onCloseMobile();
        }
    };

    // Filter categories based on search
    const filteredCategories = categories.filter(cat => {
        const matchesCategory = cat.category_name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesSub = cat.subcategories.some(sub =>
            sub.subcategory_name.toLowerCase().includes(searchTerm.toLowerCase())
        );
        return matchesCategory || matchesSub;
    });

    // Auto-expand active category from props
    useEffect(() => {
        if (activeCategory) {
            setExpandedCategory(Number(activeCategory));
        }
    }, [activeCategory]);

    // Auto-expand if search matches subcategory
    useEffect(() => {
        if (searchTerm) {
            const matchedCat = filteredCategories.find(cat =>
                cat.subcategories.some(sub => sub.subcategory_name.toLowerCase().includes(searchTerm.toLowerCase()))
            );
            if (matchedCat) {
                setExpandedCategory(matchedCat.category_id);
            }
        }
    }, [searchTerm, filteredCategories]);

    return (
        <>
            {/* Mobile Backdrop */}
            <div
                className={`sidebar-backdrop ${isMobileOpen ? 'visible' : ''}`}
                onClick={onCloseMobile}
            ></div>

            <div className={`sidebar-container ${isMobileOpen ? 'mobile-open' : ''}`}>
                <div className="sidebar-header">
                    <h2 className="sidebar-title">Explore Styles</h2>
                </div>

                <div className="search-box">
                    <FaSearch className="search-icon" />
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search categories..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                {loading && <div className="sidebar-loading">Loading styles...</div>}
                {error && <div className="sidebar-error">{error}</div>}

                <ul className="categories-list">
                    {filteredCategories.map((category) => {
                        const isChildActive = category.subcategories.some(sub => sub.subcategory_id == activeSubcategory);
                        const isHeaderActive = (activeCategory == category.category_id && !activeSubcategory) || isChildActive;

                        return (
                            <li key={category.category_id} className="category-item">
                                <div
                                    className={`category-header ${isHeaderActive ? 'active' : ''}`}
                                    onClick={() => handleToggle(category.category_id)}
                                >
                                    <span className={`category-name ${isHeaderActive ? 'active' : ''}`}>{category.category_name}</span>
                                    <FaChevronDown
                                        className={`toggle-icon ${expandedCategory === category.category_id ? 'expanded' : ''}`}
                                    />
                                </div>

                                <ul
                                    className={`subcategories-list ${expandedCategory === category.category_id ? 'open' : ''}`}
                                >
                                    {category.subcategories.length > 0 ? (
                                        category.subcategories.map((sub) => (
                                            <li
                                                key={sub.subcategory_id}
                                                className={`subcategory-item ${activeSubcategory == sub.subcategory_id ? 'active' : ''}`}
                                                onClick={() => handleSubcategoryClick(sub.subcategory_id)}
                                            >
                                                <FaCircle className="subcategory-bullet" style={{ fontSize: '0.4rem' }} />
                                                {sub.subcategory_name}
                                            </li>
                                        ))
                                    ) : (
                                        <li className="subcategory-item inactive">No subcategories</li>
                                    )}
                                </ul>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </>
    );
};

export default CategorySidebar;
