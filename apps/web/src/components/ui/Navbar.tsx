import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { User } from '../../types';
import {
    LayoutDashboard,
    Globe,
    Flame,
    CreditCard,
    UserCircle,
    CheckSquare,
    Menu,
    X
} from 'lucide-react';

interface NavbarProps {
    user: User | null;
    onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ user, onLogout }) => {
    const location = useLocation();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Don't show navbar on landing or auth pages
    if (!user || location.pathname === '/' || location.pathname === '/auth') {
        return null;
    }

    const isActive = (path: string) => {
        if (path === '/dashboard') {
            return location.pathname === '/dashboard';
        }
        return location.pathname.startsWith(path);
    };

    const NavLink: React.FC<{ to: string; children: React.ReactNode; icon?: React.ReactNode }> = ({ to, children, icon }) => {
        const active = isActive(to);

        return (
            <Link
                to={to}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-sm transition-all ${active
                        ? 'bg-white/10 text-white border border-nothing-red'
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                onClick={() => setMobileMenuOpen(false)}
            >
                {icon}
                <span>{children}</span>
            </Link>
        );
    };

    return (
        <nav className="fixed top-20 left-0 right-0 z-30 px-6">
            <div className="glass-panel border border-white/10 rounded-2xl px-6 py-3">
                <div className="flex items-center justify-between">
                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-2">
                        <NavLink to="/dashboard" icon={<LayoutDashboard className="w-4 h-4" />}>
                            Dashboard
                        </NavLink>
                        <NavLink to="/marketplace" icon={<Globe className="w-4 h-4" />}>
                            Marketplace
                        </NavLink>
                        {user.role === 'validator' && (
                            <NavLink to="/dashboard" icon={<CheckSquare className="w-4 h-4" />}>
                                Validator
                            </NavLink>
                        )}
                        <NavLink to="/retire" icon={<Flame className="w-4 h-4" />}>
                            Retire
                        </NavLink>
                        <NavLink to="/subscriptions" icon={<CreditCard className="w-4 h-4" />}>
                            Plans
                        </NavLink>
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="md:hidden p-2 text-gray-400 hover:text-white transition-colors"
                    >
                        {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>

                    {/* User Menu */}
                    <div className="hidden md:flex items-center gap-4">
                        <Link
                            to="/profile"
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-sm transition-all ${isActive('/profile')
                                    ? 'bg-white/10 text-white'
                                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            <UserCircle className="w-4 h-4" />
                            <span className="hidden lg:inline">{user.name}</span>
                        </Link>
                    </div>
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="md:hidden mt-4 pt-4 border-t border-white/10 space-y-2">
                        <NavLink to="/dashboard" icon={<LayoutDashboard className="w-4 h-4" />}>
                            Dashboard
                        </NavLink>
                        <NavLink to="/marketplace" icon={<Globe className="w-4 h-4" />}>
                            Marketplace
                        </NavLink>
                        {user.role === 'validator' && (
                            <NavLink to="/dashboard" icon={<CheckSquare className="w-4 h-4" />}>
                                Validator
                            </NavLink>
                        )}
                        <NavLink to="/retire" icon={<Flame className="w-4 h-4" />}>
                            Retire Credits
                        </NavLink>
                        <NavLink to="/subscriptions" icon={<CreditCard className="w-4 h-4" />}>
                            Subscriptions
                        </NavLink>
                        <NavLink to="/profile" icon={<UserCircle className="w-4 h-4" />}>
                            Profile
                        </NavLink>
                        <button
                            onClick={() => {
                                onLogout();
                                setMobileMenuOpen(false);
                            }}
                            className="w-full text-left px-4 py-2 rounded-lg font-mono text-sm text-gray-400 hover:text-nothing-red hover:bg-white/5 transition-all"
                        >
                            Logout
                        </button>
                    </div>
                )}
            </div>
        </nav>
    );
};
