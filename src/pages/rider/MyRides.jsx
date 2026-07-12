import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, CheckCircle, ChevronRight, MapPin, Navigation } from 'lucide-react';
import axios from 'axios';
import { getToken } from '../../utils/auth';

const MyRides = () => {
    const [activeTab, setActiveTab] = useState('upcoming');
    const [bookings, setBookings] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    React.useEffect(() => {
        const fetchBookings = async () => {
            try {
                const token = getToken();
                if (!token) return;
                const response = await axios.get('http://localhost:5000/api/bookings/rider', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setBookings(response.data.bookings);
            } catch (error) {
                console.error('Fetch bookings error:', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchBookings();
    }, []);

    const todayStart = (() => {
        const t = new Date();
        t.setHours(0, 0, 0, 0);
        return t;
    })();

    const ongoingRides = bookings.filter((b) => {
        if (!b.rideId || b.status === 'cancelled') return false;
        return b.rideId.status === 'active' && ['pending', 'confirmed'].includes(b.status);
    });

    const upcomingRides = bookings.filter((b) => {
        if (!b.rideId || b.status === 'cancelled') return false;
        if (b.rideId.status === 'active') return false;
        const rideDate = new Date(b.rideId.date);
        rideDate.setHours(0, 0, 0, 0);
        return (
            rideDate >= todayStart &&
            b.status !== 'completed' &&
            ['pending', 'confirmed'].includes(b.status)
        );
    });

    const pastRides = bookings.filter((b) => {
        if (!b.rideId) return false;
        if (b.rideId.status === 'active') return false;
        const rideDate = new Date(b.rideId.date);
        rideDate.setHours(0, 0, 0, 0);
        return (
            rideDate < todayStart ||
            b.status === 'completed' ||
            b.status === 'cancelled'
        );
    });

    const displayRides =
        activeTab === 'upcoming' ? upcomingRides : activeTab === 'ongoing' ? ongoingRides : pastRides;

    const tabLabel =
        activeTab === 'upcoming' ? 'upcoming' : activeTab === 'ongoing' ? 'ongoing' : 'past';

    return (
        <div className="max-w-4xl mx-auto py-6 px-4">
            <motion.h1
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl font-bold text-gray-900 mb-8"
            >
                My Rides
            </motion.h1>

            <div className="flex flex-wrap border-b border-gray-200 mb-6 gap-1">
                {[
                    { id: 'upcoming', label: 'Upcoming' },
                    { id: 'ongoing', label: 'Ongoing' },
                    { id: 'past', label: 'Past' }
                ].map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        className={`py-3 px-5 font-medium text-sm transition-colors border-b-2 ${
                            activeTab === tab.id
                                ? 'border-primary text-primary'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                        onClick={() => setActiveTab(tab.id)}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="space-y-4">
                {isLoading ? (
                    <p className="text-center text-gray-600 py-8">Loading…</p>
                ) : displayRides.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                            <MapPin size={24} />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No {tabLabel} rides</h3>
                        <p className="text-gray-500">
                            {activeTab === 'ongoing'
                                ? 'When your driver starts the ride, it will show here with live tracking.'
                                : 'When you book rides, they will appear here.'}
                        </p>
                    </div>
                ) : (
                    displayRides.map((booking, idx) => {
                        const rideMongoId = booking.rideId?._id || booking.rideId;
                        const isLive =
                            rideMongoId &&
                            booking.status === 'confirmed' &&
                            booking.rideId?.status === 'active';

                        return (
                            <motion.div
                                key={booking._id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className="bg-white border border-gray-200 rounded-xl p-5 hover:border-secondary transition-colors"
                            >
                                <div className="flex flex-col md:flex-row justify-between gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                                            <span
                                                className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
                                                    booking.rideId?.status === 'active'
                                                        ? 'bg-green-100 text-green-800'
                                                        : booking.status === 'pending'
                                                          ? 'bg-amber-100 text-amber-800'
                                                          : booking.status === 'confirmed'
                                                            ? 'bg-green-100 text-green-700'
                                                            : booking.status === 'completed'
                                                              ? 'bg-gray-100 text-gray-700'
                                                              : 'bg-red-100 text-red-700'
                                                }`}
                                            >
                                                <CheckCircle size={14} />
                                                {booking.rideId?.status === 'active'
                                                    ? 'Ongoing'
                                                    : booking.status === 'pending'
                                                      ? 'Awaiting driver'
                                                      : booking.status === 'confirmed'
                                                        ? 'Confirmed'
                                                        : booking.status === 'completed'
                                                          ? 'Completed'
                                                          : booking.status}
                                            </span>
                                            {isLive && (
                                                <Link
                                                    to={`/rider/track/${rideMongoId}`}
                                                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                                                >
                                                    <Navigation size={16} />
                                                    Live tracking map
                                                </Link>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-4">
                                            <div className="flex flex-col items-center">
                                                <div className="w-3 h-3 rounded-full border-2 border-primary bg-white z-10"></div>
                                                <div className="w-0.5 h-6 bg-gray-200 my-1"></div>
                                                <div className="w-3 h-3 rounded-full border-2 border-secondary bg-white z-10"></div>
                                            </div>
                                            <div>
                                                <p className="font-semibold text-gray-900 mb-2">{booking.rideId?.from}</p>
                                                <p className="font-semibold text-gray-900 mt-2">{booking.rideId?.to}</p>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-gray-600">
                                            <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-lg">
                                                <Calendar size={16} className="text-primary" />
                                                {booking.rideId?.date &&
                                                    new Date(booking.rideId.date).toLocaleDateString()}{' '}
                                                {booking.rideId?.time && `• ${booking.rideId.time}`}
                                            </div>
                                            <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-lg">
                                                <div className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center text-[10px] font-bold text-gray-600">
                                                    {booking.rideId?.driverId?.name?.charAt(0) || 'D'}
                                                </div>
                                                {booking.rideId?.driverId?.name || 'Driver'}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="hidden md:flex flex-col items-end justify-between border-l border-gray-100 pl-6 min-w-[120px]">
                                        <div className="text-right">
                                            <p className="text-2xl font-bold text-primary">₹{booking.amount}</p>
                                            <p className="text-sm text-gray-500">Fare</p>
                                        </div>
                                        <span className="text-primary font-medium flex items-center gap-1 text-sm">
                                            Details <ChevronRight size={16} />
                                        </span>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default MyRides;
