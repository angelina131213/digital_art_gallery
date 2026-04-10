import React, { useState, useEffect } from 'react';
import api from '../api';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';
import { FaChartLine, FaShoppingBag, FaMoneyBillWave, FaCalendarAlt, FaTruck } from 'react-icons/fa';

const AdminAnalytics = () => {
    const [salesData, setSalesData] = useState([]);
    const [categoryData, setCategoryData] = useState([]);
    const [summary, setSummary] = useState({
        total_revenue: 0,
        total_orders: 0,
        avg_order_value: 0,
        total_admin_commission: 0,
        total_delivery_commission: 0
    });

    // Filters
    const [period, setPeriod] = useState('monthly');
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [selectedMonth, setSelectedMonth] = useState('all');

    const [startYear, setStartYear] = useState(new Date().getFullYear() - 4);
    const [endYear, setEndYear] = useState(new Date().getFullYear());

    const [loading, setLoading] = useState(true);

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

    useEffect(() => {
        fetchAllData();
    }, [period, selectedYear, selectedMonth, startYear, endYear]); // Refresh when filters change

    const fetchAllData = async () => {
        setLoading(true);
        try {
            let query = `?period=${period}`;
            if (period === 'monthly') {
                query += `&year=${selectedYear}`;
                if (selectedMonth !== 'all') {
                    query += `&month=${selectedMonth}`;
                }
            } else {
                query += `&start_year=${startYear}&end_year=${endYear}`;
            }

            const [salesRes, catRes, sumRes] = await Promise.all([
                api.get(`/admin/analytics/sales${query}`),
                api.get(`/admin/analytics/categories${query}`),
                api.get(`/admin/analytics/summary${query}`)
            ]);
            setSalesData(salesRes.data);
            setCategoryData(catRes.data);
            setSummary(sumRes.data);
        } catch (err) {
            console.error("Failed to fetch analytics:", err);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (val) => `₹${Number(val).toLocaleString()}`;

    // Generate Year Options
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 10 }, (_, i) => currentYear - i); // Last 10 years

    const months = [
        { value: 'all', label: 'All Months' },
        { value: 1, label: 'January' },
        { value: 2, label: 'February' },
        { value: 3, label: 'March' },
        { value: 4, label: 'April' },
        { value: 5, label: 'May' },
        { value: 6, label: 'June' },
        { value: 7, label: 'July' },
        { value: 8, label: 'August' },
        { value: 9, label: 'September' },
        { value: 10, label: 'October' },
        { value: 11, label: 'November' },
        { value: 12, label: 'December' }
    ];

    return (
        <div className="page container" style={{ padding: '60px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <div>
                    <h2 className="section-title" style={{ margin: 0 }}>Analytics Dashboard</h2>
                    <p style={{ color: '#666', marginTop: '5px' }}>Track sales performance and trends</p>
                </div>
            </div>

            {/* Filter Toolbar */}
            <div className="card" style={{ padding: '20px', marginBottom: '30px', display: 'flex', flexWrap: 'wrap', gap: '30px', alignItems: 'center', background: '#fff' }}>

                {/* Period Selector */}
                <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 'bold', color: '#666', marginBottom: '8px' }}>REPORT TYPE</label>
                    <div style={{ display: 'flex', background: '#f0f0f0', borderRadius: '6px', padding: '4px' }}>
                        <button
                            onClick={() => { setPeriod('monthly'); setSelectedMonth('all'); }}
                            style={{
                                padding: '8px 20px',
                                border: 'none',
                                borderRadius: '4px',
                                background: period === 'monthly' ? 'white' : 'transparent',
                                color: period === 'monthly' ? 'var(--primary-color)' : '#666',
                                fontWeight: period === 'monthly' ? 'bold' : 'normal',
                                boxShadow: period === 'monthly' ? '0 2px 5px rgba(0,0,0,0.1)' : 'none',
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                            }}
                        >
                            Monthly View
                        </button>
                        <button
                            onClick={() => setPeriod('annual')}
                            style={{
                                padding: '8px 20px',
                                border: 'none',
                                borderRadius: '4px',
                                background: period === 'annual' ? 'white' : 'transparent',
                                color: period === 'annual' ? 'var(--primary-color)' : '#666',
                                fontWeight: period === 'annual' ? 'bold' : 'normal',
                                boxShadow: period === 'annual' ? '0 2px 5px rgba(0,0,0,0.1)' : 'none',
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                            }}
                        >
                            Annual View
                        </button>
                    </div>
                </div>

                {/* Filters */}
                {period === 'monthly' ? (
                    <div style={{ display: 'flex', gap: '15px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 'bold', color: '#666', marginBottom: '8px' }}>SELECT YEAR</label>
                            <select
                                value={selectedYear}
                                onChange={(e) => setSelectedYear(e.target.value)}
                                style={{ padding: '10px 15px', borderRadius: '6px', border: '1px solid #ddd', minWidth: '120px', fontSize: '0.95rem' }}
                            >
                                {years.map(y => <option key={y} value={y}>{y}</option>)}
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 'bold', color: '#666', marginBottom: '8px' }}>SELECT MONTH</label>
                            <select
                                value={selectedMonth}
                                onChange={(e) => setSelectedMonth(e.target.value)}
                                style={{ padding: '10px 15px', borderRadius: '6px', border: '1px solid #ddd', minWidth: '150px', fontSize: '0.95rem' }}
                            >
                                {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                            </select>
                        </div>
                    </div>
                ) : (
                    <div style={{ display: 'flex', gap: '15px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 'bold', color: '#666', marginBottom: '8px' }}>FROM YEAR</label>
                            <select
                                value={startYear}
                                onChange={(e) => setStartYear(e.target.value)}
                                style={{ padding: '10px 15px', borderRadius: '6px', border: '1px solid #ddd', minWidth: '100px', fontSize: '0.95rem' }}
                            >
                                {years.map(y => <option key={y} value={y}>{y}</option>)}
                            </select>
                        </div>
                        <div style={{ paddingTop: '32px', color: '#999' }}>—</div>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 'bold', color: '#666', marginBottom: '8px' }}>TO YEAR</label>
                            <select
                                value={endYear}
                                onChange={(e) => setEndYear(Number(e.target.value))}
                                style={{ padding: '10px 15px', borderRadius: '6px', border: '1px solid #ddd', minWidth: '100px', fontSize: '0.95rem' }}
                            >
                                {years.map(y => <option key={y} value={y}>{y}</option>)}
                            </select>
                        </div>
                    </div>
                )}

                <div style={{ marginLeft: 'auto' }}>
                    <button className="btn btn-primary" onClick={fetchAllData} disabled={loading}>
                        {loading ? 'Refreshing...' : 'Apply Filters'}
                    </button>
                </div>
            </div>

            {/* Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                <div className="card" style={{ padding: '25px', display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <div style={{ background: '#e3f2fd', padding: '15px', borderRadius: '12px', color: '#1565c0' }}>
                        <FaMoneyBillWave size={24} />
                    </div>
                    <div>
                        <div style={{ fontSize: '0.8rem', color: '#666' }}>Total Sales</div>
                        <div style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>{formatCurrency(summary.total_revenue)}</div>
                    </div>
                </div>

                <div className="card" style={{ padding: '25px', display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <div style={{ background: '#fef3c7', padding: '15px', borderRadius: '12px', color: '#92400e' }}>
                        <FaMoneyBillWave size={24} />
                    </div>
                    <div>
                        <div style={{ fontSize: '0.8rem', color: '#666' }}>Admin Commission</div>
                        <div style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>{formatCurrency(summary.total_admin_commission)}</div>
                    </div>
                </div>

                <div className="card" style={{ padding: '25px', display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <div style={{ background: '#e0f2fe', padding: '15px', borderRadius: '12px', color: '#0369a1' }}>
                        <FaTruck size={24} />
                    </div>
                    <div>
                        <div style={{ fontSize: '0.8rem', color: '#666' }}>Logistics Payouts</div>
                        <div style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>{formatCurrency(summary.total_delivery_commission)}</div>
                    </div>
                </div>

                <div className="card" style={{ padding: '25px', display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <div style={{ background: '#e8f5e9', padding: '15px', borderRadius: '12px', color: '#2e7d32' }}>
                        <FaShoppingBag size={24} />
                    </div>
                    <div>
                        <div style={{ fontSize: '0.8rem', color: '#666' }}>Total Orders</div>
                        <div style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>{summary.total_orders}</div>
                    </div>
                </div>

                <div className="card" style={{ padding: '25px', display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <div style={{ background: '#fce4ec', padding: '15px', borderRadius: '12px', color: '#c2185b' }}>
                        <FaChartLine size={24} />
                    </div>
                    <div>
                        <div style={{ fontSize: '0.8rem', color: '#666' }}>Avg. Order Value</div>
                        <div style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>{formatCurrency(summary.avg_order_value)}</div>
                    </div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-2" style={{ gap: '30px', marginBottom: '40px' }}>
                {/* Bar Chart: Sales Trend */}
                <div className="card" style={{ padding: '30px' }}>
                    <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <FaChartLine /> Sales Trend
                        <span style={{ fontSize: '0.9rem', fontWeight: 'normal', color: '#666', marginLeft: '10px' }}>
                            ({period === 'monthly' ? (selectedMonth === 'all' ? `Monthly ${selectedYear}` : `Daily - ${months.find(m => m.value == selectedMonth)?.label} ${selectedYear}`) : `${startYear} - ${endYear}`})
                        </span>
                    </h3>
                    <div style={{ height: '300px', width: '100%' }}>
                        <ResponsiveContainer>
                            <BarChart data={salesData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" label={{ value: period === 'monthly' && selectedMonth !== 'all' ? 'Day' : (period === 'monthly' ? 'Month' : 'Year'), position: 'insideBottom', offset: -5 }} />
                                <YAxis />
                                <Tooltip formatter={(value) => formatCurrency(value)} />
                                <Bar dataKey="value" fill="var(--primary-color)" name="Revenue" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Pie Chart: Category Distribution */}
                <div className="card" style={{ padding: '30px' }}>
                    <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <FaShoppingBag /> Sales by Category
                    </h3>
                    {categoryData.length > 0 ? (
                        <div style={{ height: '300px', width: '100%', display: 'flex', justifyContent: 'center' }}>
                            <ResponsiveContainer>
                                <PieChart>
                                    <Pie
                                        data={categoryData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        outerRadius={100}
                                        fill="#8884d8"
                                        dataKey="value"
                                        nameKey="name"
                                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                    >
                                        {categoryData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(value, name, props) => [`${value} Sales`, props.payload.name]} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
                            No category data for this period
                        </div>
                    )}
                </div>
            </div>

            {/* Detailed Data Table */}
            <div className="card" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px' }}>Detailed Breakdown</h3>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.95rem' }}>
                        <thead>
                            <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #eee', textAlign: 'left' }}>
                                <th style={{ padding: '12px' }}>Period</th>
                                <th style={{ padding: '12px' }}>Total Revenue</th>
                                <th style={{ padding: '12px' }}>Orders</th>
                                <th style={{ padding: '12px' }}>Avg Value</th>
                            </tr>
                        </thead>
                        <tbody>
                            {salesData.length > 0 ? (
                                salesData.map((d, i) => (
                                    <tr key={i} style={{ borderBottom: '1px solid #eee' }}>
                                        <td style={{ padding: '12px', fontWeight: 'bold' }}>{d.name}</td>
                                        <td style={{ padding: '12px', color: 'var(--primary-color)' }}>{formatCurrency(d.value)}</td>
                                        <td style={{ padding: '12px' }}>{d.orders}</td>
                                        <td style={{ padding: '12px' }}>{d.orders > 0 ? formatCurrency(d.value / d.orders) : '₹0'}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" style={{ padding: '20px', textAlign: 'center', color: '#999' }}>No sales data available for this period.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminAnalytics;
