import React, { useEffect } from 'react';
import { FaCheckCircle, FaExclamationCircle, FaInfoCircle, FaTimes } from 'react-icons/fa';

const PopUp = ({ message, type = 'success', isOpen, onClose }) => {
    useEffect(() => {
        if (isOpen) {
            const timer = setTimeout(() => {
                onClose();
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const getTheme = () => {
        switch (type) {
            case 'success':
                return {
                    color: '#10b981',
                    icon: <FaCheckCircle style={{ fontSize: '1.8rem' }} />,
                    label: 'Success'
                };
            case 'error':
                return {
                    color: '#ef4444',
                    icon: <FaExclamationCircle style={{ fontSize: '1.8rem' }} />,
                    label: 'Error'
                };
            case 'info':
                return {
                    color: '#3b82f6',
                    icon: <FaInfoCircle style={{ fontSize: '1.8rem' }} />,
                    label: 'Notice'
                };
            default:
                return {
                    color: '#1e293b',
                    icon: <FaCheckCircle style={{ fontSize: '1.8rem' }} />,
                    label: 'Update'
                };
        }
    };

    const theme = getTheme();

    return (
        <div style={{
            position: 'fixed',
            top: '30px',
            right: '30px',
            zIndex: 9999,
            animation: 'slideIn 0.3s ease-out',
        }}>
            <div style={{
                background: 'white',
                minWidth: '320px',
                padding: '20px',
                borderRadius: '20px',
                boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)',
                display: 'flex',
                alignItems: 'center',
                gap: '15px',
                borderLeft: `6px solid ${theme.color}`,
                cursor: 'pointer',
                position: 'relative'
            }} onClick={onClose}>
                <div style={{ color: theme.color }}>
                    {theme.icon}
                </div>
                <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '800', fontSize: '0.9rem', color: theme.color, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
                        {theme.label}
                    </div>
                    <div style={{ color: '#475569', fontSize: '0.95rem', fontWeight: '500' }}>
                        {message}
                    </div>
                </div>
                <button
                    onClick={onClose}
                    style={{ background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer', fontSize: '1.1rem' }}
                >
                    <FaTimes />
                </button>
            </div>
            <style>
                {`
                    @keyframes slideIn {
                        from { transform: translateX(100%); opacity: 0; }
                        to { transform: translateX(0); opacity: 1; }
                    }
                `}
            </style>
        </div>
    );
};

export default PopUp;
