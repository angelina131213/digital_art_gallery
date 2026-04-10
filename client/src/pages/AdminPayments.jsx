import React, { useState, useEffect } from 'react';
import api from '../api';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { FaMoneyBillWave, FaUser, FaPalette, FaHistory, FaCalendarAlt, FaSearch, FaFileExcel, FaFilePdf } from 'react-icons/fa';

const AdminPayments = () => {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    useEffect(() => {
        fetchPayments();
    }, []);

    const fetchPayments = async () => {
        setLoading(true);
        try {
            const res = await api.get('/admin/payments');
            setPayments(res.data);
        } catch (err) {
            console.error("Failed to fetch payments:", err);
        } finally {
            setLoading(false);
        }
    };

    const filteredPayments = payments.filter(p => {
        const matchesSearch = p.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.painting_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.artist_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.payment_id.toString().includes(searchTerm);

        let matchesDate = true;
        if (startDate || endDate) {
            const payDate = new Date(p.payment_date);
            // Reset times for accurate day-level comparison
            payDate.setHours(0, 0, 0, 0);

            if (startDate) {
                const sDate = new Date(startDate);
                sDate.setHours(0, 0, 0, 0);
                if (payDate < sDate) matchesDate = false;
            }
            if (endDate) {
                const eDate = new Date(endDate);
                eDate.setHours(0, 0, 0, 0);
                if (payDate > eDate) matchesDate = false;
            }
        }

        return matchesSearch && matchesDate;
    });

    const formatCurrency = (val) => `₹${Number(val).toLocaleString()}`;
    const formatDate = (dateString) => new Date(dateString).toLocaleDateString(undefined, {
        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    const exportToExcel = () => {
        const dataToExport = filteredPayments.map(p => ({
            'Order ID': p.payment_id,
            'Date': formatDate(p.payment_date),
            'Customer Name': p.customer_name,
            'Customer Email': p.customer_email,
            'Artwork Title': p.painting_title,
            'Artist Name': p.artist_name,
            'Total Amount': p.total_amount,
            'Admin Commission': p.admin_commission || 0,
            'Artist Earnings': p.artist_earnings || 0,
            'Delivery Commission': p.delivery_commission || 0,
            'Status': p.payment_status
        }));
        const worksheet = XLSX.utils.json_to_sheet(dataToExport);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Payments");
        XLSX.writeFile(workbook, "payments_registry.xlsx");
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.text("Payments Registry", 14, 15);

        const tableColumn = ["Order", "Date", "Customer", "Artwork", "Artist", "Amount"];
        const tableRows = [];

        filteredPayments.forEach(p => {
            const paymentData = [
                `#${p.payment_id}`,
                formatDate(p.payment_date),
                p.customer_name,
                p.painting_title,
                p.artist_name,
                p.total_amount
            ];
            tableRows.push(paymentData);
        });

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 20,
        });

        doc.save("payments_registry.pdf");
    };

    if (loading) {
        return (
            <div className="page container" style={{ textAlign: 'center', padding: '100px 0' }}>
                <div className="spinner"></div>
                <p style={{ marginTop: '20px', color: '#666' }}>Fetching transactions...</p>
            </div>
        );
    }

    return (
        <div className="page container" style={{ padding: '60px 20px' }}>
            {/* Header and Export Buttons */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', flexWrap: 'wrap', gap: '20px' }}>
                <div>
                    <h2 className="section-title" style={{ margin: 0 }}>Payment Registry</h2>
                    <p style={{ color: '#666', marginTop: '5px' }}>Comprehensive log of all financial transactions</p>
                </div>
                <div style={{ display: 'flex', gap: '15px' }}>
                    <button onClick={exportToExcel} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FaFileExcel color="#27ae60" /> Export Excel
                    </button>
                    <button onClick={exportToPDF} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FaFilePdf color="#c0392b" /> Export PDF
                    </button>
                </div>
            </div>

            {/* Filter Toolbar */}
            <div className="card" style={{ padding: '20px', marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', background: '#fff' }}>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#666' }}>DATE FILTER:</label>
                    <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        style={{ padding: '10px 15px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '0.9rem', outline: 'none' }}
                        title="Start Date"
                    />
                    <span style={{ color: '#999' }}>to</span>
                    <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        style={{ padding: '10px 15px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '0.9rem', outline: 'none' }}
                        title="End Date"
                    />
                    {(startDate || endDate) && (
                        <button onClick={() => { setStartDate(''); setEndDate(''); }} className="btn btn-outline" style={{ padding: '8px 12px', fontSize: '0.85rem', border: 'none', color: '#c0392b' }}>
                            Clear
                        </button>
                    )}
                </div>

                <div style={{ position: 'relative', flex: '1', minWidth: '300px', maxWidth: '400px' }}>
                    <FaSearch style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#999' }} />
                    <input
                        type="text"
                        placeholder="Search by customer, artist, or painting..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            padding: '12px 15px 12px 40px',
                            borderRadius: '30px',
                            border: '1px solid #ddd',
                            width: '100%',
                            fontSize: '0.95rem',
                            outline: 'none',
                            transition: 'border-color 0.3s'
                        }}
                    />
                </div>
            </div>

            <div className="card" style={{ padding: '0', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #eee' }}>
                                <th style={{ padding: '20px' }}>Order & Date</th>
                                <th style={{ padding: '20px' }}>Customer</th>
                                <th style={{ padding: '20px' }}>Artwork</th>
                                <th style={{ padding: '20px' }}>Artist</th>
                                <th style={{ padding: '20px' }}>Amount</th>
                                <th style={{ padding: '20px' }}>Commissions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPayments.length > 0 ? (
                                filteredPayments.map((p, idx) => (
                                    <tr key={`${p.payment_id}-${p.painting_id}`} style={{ borderBottom: '1px solid #eee', transition: 'background 0.2s' }}>
                                        <td style={{ padding: '20px' }}>
                                            <div style={{ fontWeight: 'bold', color: 'var(--primary-color)' }}>#{p.payment_id}</div>
                                            <div style={{ fontSize: '0.8rem', color: '#999', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                <FaCalendarAlt size={10} /> {formatDate(p.payment_date)}
                                            </div>
                                        </td>
                                        <td style={{ padding: '20px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <div style={{ background: '#e3f2fd', color: '#1565c0', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>
                                                    <FaUser />
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: 'bold' }}>{p.customer_name}</div>
                                                    <div style={{ fontSize: '0.8rem', color: '#666' }}>{p.customer_email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ padding: '20px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <img
                                                    src={p.image_url}
                                                    alt={p.painting_title}
                                                    style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover' }}
                                                />
                                                <div style={{ fontWeight: 'bold' }}>{p.painting_title}</div>
                                            </div>
                                        </td>
                                        <td style={{ padding: '20px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <div style={{ color: '#666' }}><FaPalette size={14} /></div>
                                                <div style={{ fontWeight: '500' }}>{p.artist_name}</div>
                                            </div>
                                        </td>
                                        <td style={{ padding: '20px' }}>
                                            <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#27ae60' }}>{formatCurrency(p.total_amount)}</div>
                                            <div style={{ fontSize: '0.75rem', color: '#999' }}>Total Paid</div>
                                        </td>
                                        <td style={{ padding: '20px' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.85rem' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px' }}>
                                                    <span style={{ color: '#666' }}>Admin:</span>
                                                    <span style={{ fontWeight: 'bold', color: 'var(--primary-color)' }}>{formatCurrency(p.admin_commission || 0)}</span>
                                                </div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px' }}>
                                                    <span style={{ color: '#666' }}>Artist:</span>
                                                    <span style={{ fontWeight: 'bold' }}>{formatCurrency(p.artist_earnings || 0)}</span>
                                                </div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px' }}>
                                                    <span style={{ color: '#666' }}>Delivery:</span>
                                                    <span style={{ fontWeight: 'bold', color: '#f39c12' }}>{formatCurrency(p.delivery_commission || 0)}</span>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: '#999' }}>
                                        <FaHistory size={40} style={{ marginBottom: '15px' }} />
                                        <p>No transactions match your search.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminPayments;
