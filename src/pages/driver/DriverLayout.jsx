import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard,
    PlusCircle,
    Car,
    Inbox,
    Calendar,
    User,
    Bell,
    LogOut,
    Menu,
    X,
    ChevronDown
} from 'lucide-react';
import { getUser, logout, getToken } from '../../utils/auth';
import DriverLocationPublisher from '../../components/DriverLocationPublisher';

const DriverLayout = () => {
    const user = getUser();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [pendingRequests, setPendingRequests] = useState(0);
    const [notifUnread, setNotifUnread] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        const loadNotif = async () => {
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
        loadNotif();
        const onN = () => loadNotif();
        window.addEventListener('waymate-notifications-updated', onN);
        const tn = setInterval(loadNotif, 45000);
        return () => {
            clearInterval(tn);
            window.removeEventListener('waymate-notifications-updated', onN);
        };
    }, []);

    useEffect(() => {
        const loadPending = async () => {
            try {
                const token = getToken();
                if (!token) return;
                const { data } = await axios.get('http://localhost:5000/api/bookings/driver', {
                    params: { status: 'pending' },
                    headers: { Authorization: `Bearer ${token}` }
                });
                setPendingRequests(data.bookings?.length || 0);
            } catch {
                setPendingRequests(0);
            }
        };
        loadPending();
        const onUpdate = () => loadPending();
        window.addEventListener('waymate-driver-requests-updated', onUpdate);
        const t = setInterval(loadPending, 30000);
        return () => {
            clearInterval(t);
            window.removeEventListener('waymate-driver-requests-updated', onUpdate);
        };
    }, []);

    // Get initials from user name (e.g. "John Doe" -> "JD")
    const getInitials = (name) => {
        if (!name) return 'U';
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    };

    const menuItems = [
        { path: '/driver', label: 'Dashboard', icon: LayoutDashboard, exact: true },
        { path: '/driver/offer-ride', label: 'Offer Ride', icon: PlusCircle },
        { path: '/driver/my-rides', label: 'My Rides', icon: Calendar },
        { path: '/driver/ride-requests', label: 'Ride Requests', icon: Inbox },
        { path: '/driver/my-vehicle', label: 'My Vehicle', icon: Car },
        { path: '/driver/profile', label: 'Profile', icon: User },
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
            <DriverLocationPublisher />
            {/* Top Navigation Bar */}
            <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
                <div className="container mx-auto px-6">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo */}
                        <div className="flex items-center gap-8">
                            <h1 className="text-2xl font-heading font-bold italic">
                                <span className="text-primary">Way</span>
                                <span className="text-secondary">Mate</span>
                            </h1>
                            <span className="text-sm text-gray-500 hidden md:block">Driver Portal</span>
                        </div>

                        {/* Desktop Navigation */}
                        <div className="hidden lg:flex items-center gap-1">
                            {menuItems.map((item) => (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    end={item.exact}
                                    className={({ isActive }) =>
                                        `flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${isActive
                                            ? 'bg-primary text-white'
                                            : 'text-gray-600 hover:bg-gray-100 hover:text-primary'
                                        }`
                                    }
                                >
                                    <span className="relative inline-flex">
                                        <item.icon size={18} />
                                        {item.path === '/driver/ride-requests' && pendingRequests > 0 && (
                                            <span className="absolute -top-1 -right-2 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold">
                                                {pendingRequests > 9 ? '9+' : pendingRequests}
                                            </span>
                                        )}
                                    </span>
                                    <span className="font-medium text-sm">{item.label}</span>
                                </NavLink>
                            ))}
                        </div>

                        {/* Right Side - Notifications & User */}
                        <div className="flex items-center gap-4">
                            {/* Notifications */}
                            <NavLink
                                to="/driver/notifications"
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
                                        <p className="font-medium text-sm text-gray-800">{user?.name || 'Driver User'}</p>
                                        <p className="text-xs text-gray-500">Driver</p>
                                    </div>
                                    <ChevronDown size={16} className="text-gray-400" />
                                </button>

                                {/* Dropdown Menu */}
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

                            {/* Mobile Menu Button */}
                            <button
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
                            >
                                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                            </button>
                        </div>
                    </div>

                    {/* Mobile Navigation */}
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
                                                    ? 'bg-primary text-white'
                                                    : 'text-gray-600 hover:bg-gray-100'
                                                }`
                                            }
                                        >
                                            <span className="relative inline-flex">
                                                <item.icon size={20} />
                                                {item.path === '/driver/ride-requests' && pendingRequests > 0 && (
                                                    <span className="absolute -top-1 -right-2 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold">
                                                        {pendingRequests > 9 ? '9+' : pendingRequests}
                                                    </span>
                                                )}
                                            </span>
                                            <span className="font-medium">{item.label}</span>
                                        </NavLink>
                                    ))}

                                    <NavLink
                                        to="/driver/notifications"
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
                                                <p className="font-medium text-sm text-gray-800">{user?.name || 'Driver User'}</p>
                                                <p className="text-xs text-gray-500">Driver</p>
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

            {/* Main Content */}
            <main className="container mx-auto px-6 py-6">
                <Outlet />
            </main>
        </div>
    );
};

export default DriverLayout;
