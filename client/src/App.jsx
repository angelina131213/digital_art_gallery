import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Gallery from './pages/Gallery';
import PaintingDetail from './pages/PaintingDetail';
import Cart from './pages/Cart';
import ArtistDashboard from './pages/ArtistDashboard';
import AdminDashboard from './pages/AdminDashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import OrderHistory from './pages/OrderHistory';
import Checkout from './pages/Checkout';
import DeliveryDashboard from './pages/DeliveryDashboard';
import AdminDelivery from './pages/AdminDelivery';
import AdminAnalytics from './pages/AdminAnalytics';
import AdminPayments from './pages/AdminPayments';
import AdminSettings from './pages/AdminSettings';
import AdminUsers from './pages/AdminUsers';
import ArtistOrders from './pages/ArtistOrders';
import AdminOrders from './pages/AdminOrders';

import About from './pages/About';
import ModernArt from './pages/ModernArt';
import ScrollToTop from './components/ScrollToTop'; // We will create this small utility

import Artists from './pages/Artists';
import ArtistProfile from './pages/ArtistProfile'; // Import new page

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, loading } = useAuth();

    if (loading) return <div>Loading...</div>;
    if (!user) return <Navigate to="/login" />;
    if (allowedRoles && !allowedRoles.includes(user.user_type) && user.user_type !== 'admin') {
        return <Navigate to="/" />;
    }

    return children;
};

function AppRoutes() {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Navbar />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/gallery" element={<Gallery />} />
                <Route path="/painting/:id" element={<PaintingDetail />} />
                <Route path="/about" element={<About />} />
                <Route path="/modern-art" element={<ModernArt />} />
                <Route path="/artists" element={<Artists />} />
                <Route path="/artist/:id" element={<ArtistProfile />} />

                {/* Protected Routes */}
                <Route path="/cart" element={
                    <ProtectedRoute allowedRoles={['customer']}>
                        <Cart />
                    </ProtectedRoute>
                } />

                {/* Customer Dashboard / Profile */}
                <Route path="/customer/dashboard" element={
                    <ProtectedRoute allowedRoles={['customer']}>
                        <CustomerDashboard />
                    </ProtectedRoute>
                } />

                <Route path="/customer/history" element={
                    <ProtectedRoute allowedRoles={['customer']}>
                        <OrderHistory />
                    </ProtectedRoute>
                } />

                <Route path="/checkout" element={
                    <ProtectedRoute allowedRoles={['customer']}>
                        <Checkout />
                    </ProtectedRoute>
                } />

                <Route path="/artist/dashboard" element={
                    <ProtectedRoute allowedRoles={['artist']}>
                        <ArtistDashboard />
                    </ProtectedRoute>
                } />

                <Route path="/admin/dashboard" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                        <AdminDashboard />
                    </ProtectedRoute>
                } />

                <Route path="/delivery/dashboard" element={
                    <ProtectedRoute allowedRoles={['delivery']}>
                        <DeliveryDashboard />
                    </ProtectedRoute>
                } />

                <Route path="/admin/delivery" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                        <AdminDelivery />
                    </ProtectedRoute>
                } />

                <Route path="/admin/analytics" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                        <AdminAnalytics />
                    </ProtectedRoute>
                } />

                <Route path="/admin/payments" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                        <AdminPayments />
                    </ProtectedRoute>
                } />

                <Route path="/admin/settings" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                        <AdminSettings />
                    </ProtectedRoute>
                } />

                <Route path="/admin/users" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                        <AdminUsers />
                    </ProtectedRoute>
                } />

                <Route path="/artist/orders" element={
                    <ProtectedRoute allowedRoles={['artist']}>
                        <ArtistOrders />
                    </ProtectedRoute>
                } />

                <Route path="/admin/orders" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                        <AdminOrders />
                    </ProtectedRoute>
                } />
            </Routes>
            <Footer />
        </div>
    );
}

function App() {
    return (
        <AuthProvider>
            <Router>
                <ScrollToTop />
                <AppRoutes />
            </Router>
        </AuthProvider>
    );
}

export default App;
