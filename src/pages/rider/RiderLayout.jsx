import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard,
    Search,
    Map,
    CreditCard,
    History,
    User,
    Bell,
    LogOut,
    Menu,
    X,
    ChevronDown,
    AlertTriangle
} from 'lucide-react';
import { getUser, logout, getToken } from '../../utils/auth';

const RiderLayout = () => {
    const user = getUser();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [notifUnread, setNotifUnread] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        const load = async () => {
            try {
                const token = getToken();
                if (!token) return;
                const { data } = await axios.get('http://localhost:5000/api/notifications/unread-count', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setNotifUnread(data.count || 0);
            } catch {
                setNotifUnread(0);
            }
        };
        load();
        const onUpd = () => load();
        window.addEventListener('waymate-notifications-updated', onUpd);
        const t = setInterval(load, 45000);
        return () => {
            clearInterval(t);
            window.removeEventListener('waymate-notifications-updated', onUpd);
        };
    }, []);

    const getInitials = (name) => {
        if (!name) return 'U';
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    };

    const menuItems = [
        { path: '/rider', label: 'Dashboard', icon: LayoutDashboard, exact: true },
        { path: '/rider/find-ride', label: 'Find Ride', icon: Search },
        { path: '/rider/my-rides', label: 'My Rides', icon: History },
        { path: '/rider/payments', label: 'Payments', icon: CreditCard },
        { path: '/rider/profile', label: 'Profile', icon: User },
        { path: '/rider/sos', label: 'SOS', icon: AlertTriangle },
    ];

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const handleRoleSwitch = () => {
        navigate('/role-select');
    };

    return (
        <div className="min-h-screen bg-background">
            <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
                <div className="container mx-auto px-6">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-8">
                            <h1 className="text-2xl font-heading font-bold italic">
                                <span className="text-primary">Way</span>
                                <span className="text-secondary">Mate</span>
                            </h1>
                            <span className="text-sm text-gray-500 hidden md:block">Rider Portal</span>
                        </div>

                        <div className="hidden lg:flex items-center gap-1">
                            {menuItems.map((item) => (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    end={item.exact}
                                    className={({ isActive }) =>
                                        `flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${isActive
                                            ? item.label === 'SOS' ? 'bg-red-500 text-white' : 'bg-primary text-white'
                                            : item.label === 'SOS' ? 'text-red-500 hover:bg-red-50' : 'text-gray-600 hover:bg-gray-100 hover:text-primary'
                                        }`
                                    }
                                >
                                    <item.icon size={18} />
                                    <span className="font-medium text-sm">{item.label}</span>
                                </NavLink>
                            ))}
                        </div>

                        <div className="flex items-center gap-4">
                            <NavLink
                                to="/rider/notifications"
                                className="relative p-2 hover:bg-gray-100 rounded-lg transition-all hidden lg:block"
                            >
                                <Bell size={20} className="text-gray-600" />
                                {notifUnread > 0 && (
                                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold">
                                        {notifUnread > 9 ? '9+' : notifUnread}
                                    </span>
                                )}
                            </NavLink>

                            <div className="hidden lg:block relative">
                                <button
                                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                                    className="flex items-center gap-3 px-3 py-2 hover:bg-gray-100 rounded-lg transition-all"
                                >
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-sm">
                                        {getInitials(user?.name)}
                                    </div>
                                    <div className="text-left hidden xl:block">
                                        <p className="font-medium text-sm text-gray-800">{user?.name || 'Rider User'}</p>
                                        <p className="text-xs text-gray-500">Rider</p>
                                    </div>
                                    <ChevronDown size={16} className="text-gray-400" />
                                </button>

                                <AnimatePresence>
                                    {userMenuOpen && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 py-2"
                                        >
                                            <button
                                                onClick={handleRoleSwitch}
                                                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-all"
                                            >
                                                Switch Role
                                            </button>
                                            <button
                                                onClick={handleLogout}
                                                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-all flex items-center gap-2"
                                            >
                                                <LogOut size={16} />
                                                Logout
                                            </button>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            <button
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
                            >
                                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                            </button>
                        </div>
                    </div>

                    <AnimatePresence>
                        {mobileMenuOpen && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="lg:hidden border-t border-gray-200 py-4"
                            >
                                <div className="space-y-1">
                                    {menuItems.map((item) => (
                                        <NavLink
                                            key={item.path}
                                            to={item.path}
                                            end={item.exact}
                                            onClick={() => setMobileMenuOpen(false)}
                                            className={({ isActive }) =>
                                                `flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${isActive
                                                    ? item.label === 'SOS' ? 'bg-red-500 text-white' : 'bg-primary text-white'
                                                    : item.label === 'SOS' ? 'text-red-500 hover:bg-red-50' : 'text-gray-600 hover:bg-gray-100'
                                                }`
                                            }
                                        >
                                            <item.icon size={20} />
                                            <span className="font-medium">{item.label}</span>
                                        </NavLink>
                                    ))}

                                    <NavLink
                                        to="/rider/notifications"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={({ isActive }) =>
                                            `flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${isActive
                                                ? 'bg-primary text-white'
                                                : 'text-gray-600 hover:bg-gray-100'
                                            }`
                                        }
                                    >
                                        <Bell size={20} />
                                        <span className="font-medium">Notifications</span>
                                        {notifUnread > 0 && (
                                            <span className="ml-auto min-w-[22px] h-[22px] px-1.5 flex items-center justify-center rounded-full bg-red-500 text-white text-xs font-bold">
                                                {notifUnread > 9 ? '9+' : notifUnread}
                                            </span>
                                        )}
                                    </NavLink>

                                    <div className="border-t border-gray-200 my-2 pt-2">
                                        <div className="flex items-center gap-3 px-4 py-2 mb-2">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold">
                                                {getInitials(user?.name)}
                                            </div>
                                            <div>
                                                <p className="font-medium text-sm text-gray-800">{user?.name || 'Rider User'}</p>
                                                <p className="text-xs text-gray-500">Rider</p>
                                            </div>
                                        </div>

                                        <button
                                            onClick={handleRoleSwitch}
                                            className="w-full text-left px-4 py-2 text-sm text-primary hover:bg-gray-100 rounded-lg transition-all"
                                        >
                                            Switch Role
                                        </button>

                                        <button
                                            onClick={handleLogout}
                                            className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-all flex items-center gap-2"
                                        >
                                            <LogOut size={16} />
                                            Logout
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </nav>

            <main className="container mx-auto px-6 py-6">
                <Outlet />
            </main>
        </div>
    );
};

export default RiderLayout;
