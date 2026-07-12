import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Star, CheckCircle, XCircle, MessageCircle, Loader2 } from 'lucide-react';
import axios from 'axios';
import { getToken } from '../../utils/auth';

const RideRequests = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);

    const load = useCallback(async () => {
        try {
            const token = getToken();
            if (!token) return;
            const { data } = await axios.get('http://localhost:5000/api/bookings/driver', {
                params: { status: 'pending' },
                headers: { Authorization: `Bearer ${token}` }
            });
            setRequests(data.bookings || []);
        } catch (e) {
            console.error(e);
            setRequests([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const handleAccept = async (bookingId) => {
        setProcessingId(bookingId);
        try {
            const token = getToken();
            await axios.patch(
                `http://localhost:5000/api/bookings/${bookingId}/accept`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setRequests((prev) => prev.filter((r) => r._id !== bookingId));
            window.dispatchEvent(new CustomEvent('waymate-driver-requests-updated'));
        } catch (e) {
            alert(e.response?.data?.error || 'Could not accept request');
        } finally {
            setProcessingId(null);
        }
    };

    const handleReject = async (bookingId) => {
        setProcessingId(bookingId);
        try {
            const token = getToken();
            await axios.patch(
                `http://localhost:5000/api/bookings/${bookingId}/reject`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setRequests((prev) => prev.filter((r) => r._id !== bookingId));
            window.dispatchEvent(new CustomEvent('waymate-driver-requests-updated'));
        } catch (e) {
            alert(e.response?.data?.error || 'Could not reject request');
        } finally {
            setProcessingId(null);
        }
    };

    const formatTime = (d) => {
        if (!d) return '';
        const date = new Date(d);
        const now = new Date();
        const diffM = Math.floor((now - date) / 60000);
        if (diffM < 1) return 'just now';
        if (diffM < 60) return `${diffM} min ago`;
        const diffH = Math.floor(diffM / 60);
        if (diffH < 24) return `${diffH} hr ago`;
        return date.toLocaleDateString();
    };

    return (
        <div className="max-w-6xl mx-auto">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <h1 className="text-3xl font-heading font-bold text-primary mb-2">Ride requests</h1>
                <p className="text-gray-600">
                    {loading
                        ? 'Loading…'
                        : `${requests.length} pending request${requests.length !== 1 ? 's' : ''}`}
                </p>
            </motion.div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <Loader2 className="animate-spin text-primary w-10 h-10" />
                </div>
            ) : (
                <div className="space-y-4">
                    {requests.map((request, index) => {
                        const ride = request.rideId;
                        const rider = request.riderId;
                        const initials = (rider?.name || 'R')
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .substring(0, 2)
                            .toUpperCase();

                        return (
                            <motion.div
                                key={request._id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                whileHover={{ scale: 1.005 }}
                                className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
                            >
                                <div className="flex flex-col md:flex-row gap-6">
                                    <div className="flex items-start gap-4 flex-1">
                                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-xl flex-shrink-0">
                                            {initials}
                                        </div>

                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <h3 className="font-bold text-lg text-gray-800">{rider?.name || 'Rider'}</h3>
                                                <div className="flex items-center gap-1 bg-yellow-100 px-2 py-0.5 rounded-full">
                                                    <Star size={14} className="text-yellow-600 fill-yellow-600" />
                                                    <span className="text-sm font-medium text-yellow-700">4.8</span>
                                                </div>
                                            </div>

                                            <p className="text-sm text-gray-500 mb-3">
                                                ₹{request.amount} · {request.seatsBooked} seat
                                                {request.seatsBooked !== 1 ? 's' : ''}
                                            </p>

                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2 text-sm">
                                                    <MapPin size={16} className="text-primary" />
                                                    <span className="text-gray-700">
                                                        <strong>Trip:</strong> {ride?.from} → {ride?.to}
                                                    </span>
                                                </div>
                                                <div className="text-sm text-gray-500">
                                                    {ride?.date && new Date(ride.date).toLocaleDateString()}{' '}
                                                    {ride?.time && `• ${ride.time}`}
                                                </div>
                                            </div>

                                            <div className="mt-3 text-xs text-gray-400">
                                                Requested {formatTime(request.bookingDate)}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex md:flex-col gap-3">
                                        <button
                                            type="button"
                                            disabled={processingId === request._id}
                                            onClick={() => handleAccept(request._id)}
                                            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-all shadow-lg disabled:opacity-60"
                                        >
                                            {processingId === request._id ? (
                                                <Loader2 className="animate-spin" size={20} />
                                            ) : (
                                                <CheckCircle size={20} />
                                            )}
                                            <span className="font-medium">Accept</span>
                                        </button>

                                        <button
                                            type="button"
                                            disabled={processingId === request._id}
                                            onClick={() => handleReject(request._id)}
                                            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-all shadow-lg disabled:opacity-60"
                                        >
                                            <XCircle size={20} />
                                            <span className="font-medium">Reject</span>
                                        </button>

                                        <button
                                            type="button"
                                            className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all"
                                            title="Chat coming soon"
                                        >
                                            <MessageCircle size={20} />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}

            {!loading && requests.length === 0 && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-16 bg-white rounded-2xl shadow-lg"
                >
                    <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <span className="text-5xl">📭</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-700 mb-3">All clear!</h3>
                    <p className="text-gray-500 mb-6">You don&apos;t have any pending ride requests</p>
                    <p className="text-sm text-gray-400">When riders book your posted rides, they will appear here</p>
                </motion.div>
            )}
        </div>
    );
};

export default RideRequests;
