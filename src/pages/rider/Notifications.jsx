import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Bell,
    CheckCircle,
    Info,
    Clock,
    Check,
    X,
    Loader2,
    Ban,
    PlayCircle,
    Flag
} from 'lucide-react';
import axios from 'axios';
import { getToken } from '../../utils/auth';

const API = 'http://localhost:5000/api';

function formatTime(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    const diff = Date.now() - d.getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m} min ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h} hr ago`;
    return d.toLocaleString();
}

function iconForType(type) {
    switch (type) {
        case 'booking_confirmed':
            return { Icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-100' };
        case 'booking_declined':
            return { Icon: Ban, color: 'text-red-500', bg: 'bg-red-100' };
        case 'ride_started':
            return { Icon: PlayCircle, color: 'text-blue-500', bg: 'bg-blue-100' };
        case 'ride_completed':
            return { Icon: Flag, color: 'text-gray-600', bg: 'bg-gray-100' };
        default:
            return { Icon: Info, color: 'text-primary', bg: 'bg-primary/10' };
    }
}

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        try {
            const token = getToken();
            if (!token) return;
            const { data } = await axios.get(`${API}/notifications`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotifications(data.notifications || []);
        } catch {
            setNotifications([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const handleMarkAsRead = async (id) => {
        try {
            const token = getToken();
            await axios.patch(
                `${API}/notifications/${id}/read`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)));
            window.dispatchEvent(new CustomEvent('waymate-notifications-updated'));
        } catch (e) {
            console.error(e);
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            const token = getToken();
            await axios.patch(`${API}/notifications/read-all`, {}, { headers: { Authorization: `Bearer ${token}` } });
            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
            window.dispatchEvent(new CustomEvent('waymate-notifications-updated'));
        } catch (e) {
            console.error(e);
        }
    };

    const handleDismiss = async (id) => {
        try {
            const token = getToken();
            await axios.delete(`${API}/notifications/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotifications((prev) => prev.filter((n) => n._id !== id));
            window.dispatchEvent(new CustomEvent('waymate-notifications-updated'));
        } catch (e) {
            console.error(e);
        }
    };

    const unreadCount = notifications.filter((n) => !n.read).length;

    return (
        <div className="max-w-4xl mx-auto py-6 px-4">
            <div className="flex items-center justify-between mb-8">
                <motion.h1
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-3xl font-bold text-gray-900 flex items-center gap-3"
                >
                    Notifications
                    {unreadCount > 0 && (
                        <span className="bg-primary text-white text-sm font-semibold px-3 py-1 rounded-full">
                            {unreadCount} new
                        </span>
                    )}
                </motion.h1>

                {unreadCount > 0 && (
                    <button
                        type="button"
                        onClick={handleMarkAllAsRead}
                        className="text-sm font-medium text-primary hover:text-primary/80 transition-colors flex items-center gap-1 bg-primary/10 px-4 py-2 rounded-lg"
                    >
                        <Check size={16} /> Mark all as read
                    </button>
                )}
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <Loader2 className="animate-spin text-primary w-10 h-10" />
                </div>
            ) : (
                <div className="space-y-4">
                    {notifications.length === 0 ? (
                        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                                <Bell size={32} />
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">No notifications yet</h3>
                            <p className="text-gray-500">
                                Booking updates, ride start, and completion will appear here with real names and routes.
                            </p>
                        </div>
                    ) : (
                        <AnimatePresence>
                            {notifications.map((notification, idx) => {
                                const { Icon, color, bg } = iconForType(notification.type);
                                return (
                                    <motion.div
                                        key={notification._id}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        transition={{ delay: idx * 0.03 }}
                                        className={`relative bg-white border ${
                                            notification.read ? 'border-gray-200' : 'border-primary/30 shadow-sm'
                                        } rounded-xl p-5 transition-all group overflow-hidden`}
                                    >
                                        {!notification.read && (
                                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-l-xl"></div>
                                        )}
                                        <div className="flex gap-4">
                                            <div
                                                className={`mt-1 flex-shrink-0 w-12 h-12 rounded-full ${bg} flex items-center justify-center ${color}`}
                                            >
                                                <Icon size={24} />
                                            </div>
                                            <div className="flex-grow">
                                                <div className="flex justify-between items-start mb-1">
                                                    <h3
                                                        className={`font-semibold ${
                                                            notification.read ? 'text-gray-700' : 'text-gray-900'
                                                        }`}
                                                    >
                                                        {notification.title}
                                                    </h3>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs text-gray-500 flex items-center gap-1">
                                                            <Clock size={12} /> {formatTime(notification.createdAt)}
                                                        </span>
                                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            {!notification.read && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleMarkAsRead(notification._id)}
                                                                    className="text-gray-400 hover:text-primary transition-colors p-1"
                                                                    title="Mark as read"
                                                                >
                                                                    <Check size={16} />
                                                                </button>
                                                            )}
                                                            <button
                                                                type="button"
                                                                onClick={() => handleDismiss(notification._id)}
                                                                className="text-gray-400 hover:text-red-500 transition-colors p-1"
                                                                title="Dismiss"
                                                            >
                                                                <X size={16} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                                <p
                                                    className={`text-sm ${
                                                        notification.read ? 'text-gray-500' : 'text-gray-600'
                                                    }`}
                                                >
                                                    {notification.message}
                                                </p>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    )}
                </div>
            )}
        </div>
    );
};

export default Notifications;
