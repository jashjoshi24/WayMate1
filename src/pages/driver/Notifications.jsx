import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Bell, Inbox, IndianRupee, Info, X, Loader2, PlayCircle } from 'lucide-react';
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

function iconMeta(type) {
    switch (type) {
        case 'ride_request':
            return { Icon: Inbox, color: 'blue' };
        case 'ride_completed_driver':
            return { Icon: IndianRupee, color: 'green' };
        case 'ride_started':
            return { Icon: PlayCircle, color: 'purple' };
        default:
            return { Icon: Info, color: 'blue' };
    }
}

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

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

    const markAsRead = async (id) => {
        try {
            const token = getToken();
            await axios.patch(`${API}/notifications/${id}/read`, {}, { headers: { Authorization: `Bearer ${token}` } });
            setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)));
            window.dispatchEvent(new CustomEvent('waymate-notifications-updated'));
        } catch (e) {
            console.error(e);
        }
    };

    const markAllAsRead = async () => {
        try {
            const token = getToken();
            await axios.patch(`${API}/notifications/read-all`, {}, { headers: { Authorization: `Bearer ${token}` } });
            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
            window.dispatchEvent(new CustomEvent('waymate-notifications-updated'));
        } catch (e) {
            console.error(e);
        }
    };

    const deleteNotification = async (id) => {
        try {
            const token = getToken();
            await axios.delete(`${API}/notifications/${id}`, { headers: { Authorization: `Bearer ${token}` } });
            setNotifications((prev) => prev.filter((n) => n._id !== id));
            window.dispatchEvent(new CustomEvent('waymate-notifications-updated'));
        } catch (e) {
            console.error(e);
        }
    };

    const getFilteredNotifications = () => {
        if (filter === 'unread') return notifications.filter((n) => !n.read);
        if (filter === 'read') return notifications.filter((n) => n.read);
        return notifications;
    };

    const unreadCount = notifications.filter((n) => !n.read).length;

    const getColorClasses = (color) => {
        const colors = {
            blue: 'bg-blue-100 text-blue-600',
            green: 'bg-green-100 text-green-600',
            yellow: 'bg-yellow-100 text-yellow-600',
            purple: 'bg-purple-100 text-purple-600',
            red: 'bg-red-100 text-red-600'
        };
        return colors[color] || colors.blue;
    };

    const filtered = getFilteredNotifications();

    return (
        <div className="max-w-4xl mx-auto">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-heading font-bold text-primary mb-2">Notifications</h1>
                        <p className="text-gray-600">
                            {loading ? 'Loading…' : `${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}`}
                        </p>
                    </div>

                    {unreadCount > 0 && (
                        <button
                            type="button"
                            onClick={markAllAsRead}
                            className="px-4 py-2 text-sm text-primary hover:bg-primary/10 rounded-lg transition-all font-medium"
                        >
                            Mark all as read
                        </button>
                    )}
                </div>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-2xl shadow-lg p-2 mb-6"
            >
                <div className="flex gap-2">
                    {['all', 'unread', 'read'].map((f) => (
                        <button
                            key={f}
                            type="button"
                            onClick={() => setFilter(f)}
                            className={`flex-1 px-4 py-2 rounded-xl font-medium text-sm transition-all capitalize ${
                                filter === f
                                    ? 'bg-primary text-white shadow-md'
                                    : 'text-gray-600 hover:bg-gray-100'
                            }`}
                        >
                            {f}
                            {f === 'unread' && unreadCount > 0 && (
                                <span className="ml-2 px-2 py-0.5 bg-white/20 rounded-full text-xs">{unreadCount}</span>
                            )}
                        </button>
                    ))}
                </div>
            </motion.div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <Loader2 className="animate-spin text-primary w-10 h-10" />
                </div>
            ) : (
                <div className="space-y-3">
                    {filtered.map((notification, index) => {
                        const { Icon, color } = iconMeta(notification.type);
                        return (
                            <motion.div
                                key={notification._id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.05 + index * 0.03 }}
                                whileHover={{ scale: 1.005 }}
                                onClick={() => !notification.read && markAsRead(notification._id)}
                                className={`bg-white rounded-2xl p-5 shadow-md hover:shadow-lg transition-all cursor-pointer border-l-4 ${
                                    notification.read ? 'border-gray-200' : 'border-primary'
                                }`}
                            >
                                <div className="flex items-start gap-4">
                                    <div className={`p-3 rounded-xl flex-shrink-0 ${getColorClasses(color)}`}>
                                        <Icon size={20} />
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2 mb-1">
                                            <h3
                                                className={`font-bold ${
                                                    notification.read ? 'text-gray-700' : 'text-gray-900'
                                                }`}
                                            >
                                                {notification.title}
                                            </h3>
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    deleteNotification(notification._id);
                                                }}
                                                className="p-1 hover:bg-gray-100 rounded-lg transition-all flex-shrink-0"
                                            >
                                                <X size={16} className="text-gray-400" />
                                            </button>
                                        </div>

                                        <p
                                            className={`text-sm mb-2 ${
                                                notification.read ? 'text-gray-500' : 'text-gray-700'
                                            }`}
                                        >
                                            {notification.message}
                                        </p>

                                        <div className="flex items-center gap-3">
                                            <p className="text-xs text-gray-400">{formatTime(notification.createdAt)}</p>
                                            {!notification.read && (
                                                <span className="w-2 h-2 bg-primary rounded-full"></span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}

            {!loading && filtered.length === 0 && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-16 bg-white rounded-2xl shadow-lg"
                >
                    <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Bell size={48} className="text-gray-400" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-700 mb-3">No notifications</h3>
                    <p className="text-gray-500">
                        {filter === 'unread'
                            ? 'All caught up! No unread notifications.'
                            : 'Ride requests and trip updates will appear here with rider names.'}
                    </p>
                </motion.div>
            )}
        </div>
    );
};

export default Notifications;
