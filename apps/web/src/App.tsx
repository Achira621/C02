import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import { LandingPage } from './pages/Landing';
import { Dashboard } from './pages/Dashboard';
import { Marketplace } from './pages/Marketplace';
import { AuthPage } from './pages/Auth';
import { ValidatorDashboard } from './pages/ValidatorDashboard';
import { CreditDetail } from './pages/CreditDetail';
import { RetireCredits } from './pages/RetireCredits';
import { Subscriptions } from './pages/Subscriptions';
import { Profile } from './pages/Profile';
import { api } from './services/api';
import { User } from './types';
import { Toaster } from 'react-hot-toast';

const AppContent: React.FC = () => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        checkAuth();
    }, []);

    // Scroll to top on route change
    useEffect(() => {
        const scrollContainer = document.getElementById('scroll-container');
        if (scrollContainer) {
            scrollContainer.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, [location.pathname]);

    // Update document title based on route
    useEffect(() => {
        const routeTitles: Record<string, string> = {
            '/': 'CO2 Marketplace - Carbon Credit Trading Platform',
            '/auth': 'Login - CO2 Marketplace',
            '/dashboard': 'Dashboard - CO2 Marketplace',
            '/marketplace': 'Marketplace - CO2 Marketplace',
            '/retire': 'Retire Credits - CO2 Marketplace',
            '/subscriptions': 'Subscriptions - CO2 Marketplace',
            '/profile': 'Profile - CO2 Marketplace'
        };

        const path = location.pathname;
        if (path.startsWith('/marketplace/')) {
            document.title = 'Credit Details - CO2 Marketplace';
        } else {
            document.title = routeTitles[path] || 'CO2 Marketplace';
        }
    }, [location.pathname]);

    const checkAuth = async () => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const userData = await api.getMe();
                setUser(userData);
            } catch (err) {
                console.error("Auth check failed", err);
                localStorage.removeItem('token');
            }
        }
        setLoading(false);
    };

    const handleLogin = (token: string, userData: User) => {
        localStorage.setItem('token', token);
        setUser(userData);
        navigate('/dashboard');
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        setUser(null);
        navigate('/');
    };

    if (loading) return <div className="h-screen w-screen bg-black flex items-center justify-center text-white font-mono">INITIALIZING...</div>;

    return (
        <Layout user={user} onLogout={handleLogout}>
            <Routes>
                <Route path="/" element={<LandingPage onGetStarted={() => navigate('/auth')} />} />
                <Route path="/auth" element={!user ? <AuthPage onLogin={handleLogin} /> : <Navigate to="/dashboard" />} />

                {/* Role-based dashboards */}
                <Route path="/dashboard" element={
                    user ? (
                        user.role === 'validator' ? <ValidatorDashboard user={user} /> : <Dashboard user={user} />
                    ) : <Navigate to="/auth" />
                } />

                <Route path="/marketplace" element={user ? <Marketplace /> : <Navigate to="/auth" />} />
                <Route path="/marketplace/:id" element={user ? <CreditDetail user={user} /> : <Navigate to="/auth" />} />
                <Route path="/retire" element={user ? <RetireCredits /> : <Navigate to="/auth" />} />
                <Route path="/subscriptions" element={user ? <Subscriptions user={user} /> : <Navigate to="/auth" />} />
                <Route path="/profile" element={user ? <Profile user={user} onLogout={handleLogout} /> : <Navigate to="/auth" />} />

                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </Layout>
    );
};

const App: React.FC = () => {
    return (
        <BrowserRouter>
            <Toaster position="bottom-right" toastOptions={{
                style: {
                    background: '#0ea5e9', // Blueish
                    color: '#fff',
                    fontFamily: 'monospace'
                },
                success: {
                    style: {
                        background: '#22c55e',
                    },
                },
                error: {
                    style: {
                        background: '#ef4444',
                    },
                },
            }} />
            <AppContent />
        </BrowserRouter>
    );
};

export default App;
