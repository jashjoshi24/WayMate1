import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Search,
    ArrowRight,
    MapPin,
    CreditCard,
    ShieldAlert,
    Clock,
    Navigation
} from 'lucide-react';
import axios from 'axios';
import { getToken } from '../../utils/auth';

const RiderDashboard = () => {
    const navigate = useNavigate();
    const [bookings, setBookings] = React.useState([]);
    const [isLoading, setIsLoading] = React.useState(true);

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
                console.error("Fetch bookings error:", error);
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

    const ongoingRides = bookings.filter(
        (b) =>
            b.rideId &&
            b.rideId.status === 'active' &&
            b.status !== 'cancelled' &&
            ['pending', 'confirmed'].includes(b.status)
    );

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

    const recentRides = bookings
        .filter((b) => {
            if (!b.rideId || b.status === 'cancelled') return false;
            const rideDate = new Date(b.rideId.date);
            rideDate.setHours(0, 0, 0, 0);
            return rideDate < todayStart || b.status === 'completed';
        })
        .slice(0, 5);

    const counted = bookings.filter((b) => b.status !== 'cancelled');
    const totalSpent = counted.reduce((sum, b) => sum + b.amount, 0);
    const totalRides = counted.length;

    return (
        <div className="max-w-6xl mx-auto py-6 px-4">
            <motion.h1
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl font-bold text-gray-900 mb-8"
            >
                Rider Dashboard
            </motion.h1>

            {/* Quick Action - Find a Ride */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-gradient-to-r from-primary to-primary/90 rounded-lg p-6 mb-6 cursor-pointer hover:shadow-lg transition-all group"
                onClick={() => navigate('/rider/find-ride')}
            >
                <div className="flex items-center justify-between text-white">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-white/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Search size={24} />
                        </div>
                        <div>
                            <h3 className="text-xl font-semibold mb-1">Find a Ride</h3>
                            <p className="text-sm text-white/90">Search for available rides to your destination.</p>
                        </div>
                    </div>
                    <button className="px-6 py-2.5 bg-white text-primary rounded-md hover:bg-gray-100 transition-colors font-medium flex items-center gap-2">
                        Search Now <ArrowRight size={18} />
                    </button>
                </div>
            </motion.div>

            {/* Stats Overview */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6"
            >
                <div className="bg-white rounded-lg border border-gray-200 p-6 flex items-center gap-4 hover:border-secondary/50 transition-colors">
                    <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
                        <MapPin size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Total Rides Taken</p>
                        <p className="text-2xl font-bold text-gray-900">{totalRides}</p>
                    </div>
                </div>
                <div className="bg-white rounded-lg border border-gray-200 p-6 flex items-center gap-4 hover:border-secondary/50 transition-colors">
                    <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
                        <CreditCard size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Amount Spent</p>
                        <p className="text-2xl font-bold text-gray-900">₹{totalSpent.toLocaleString('en-IN')}</p>
                    </div>
                </div>
                <div className="bg-white rounded-lg border border-red-200 p-6 flex items-center gap-4 hover:border-red-500/50 transition-colors cursor-pointer group" onClick={() => navigate('/rider/sos')}>
                    <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-red-500 group-hover:scale-110 transition-transform">
                        <ShieldAlert size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-red-600">Emergency SOS</p>
                        <p className="text-xs text-red-500">Tap for quick assistance</p>
                    </div>
                </div>
            </motion.div>

            {/* Ongoing ride(s) — live tracking */}
            {ongoingRides.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 rounded-lg border border-green-200 bg-green-50 p-6"
                >
                    <h2 className="text-lg font-semibold text-green-900 mb-3 flex items-center gap-2">
                        <Navigation size={22} className="text-green-700" />
                        Ongoing ride
                    </h2>
                    <div className="space-y-3">
                        {ongoingRides.map((booking) => {
                            const rid = booking.rideId?._id || booking.rideId;
                            return (
                                <div
                                    key={booking._id}
                                    className="flex flex-wrap items-center justify-between gap-3 bg-white/80 rounded-lg border border-green-100 px-4 py-3"
                                >
                                    <div>
                                        <p className="font-semibold text-gray-900">
                                            {booking.rideId?.from} → {booking.rideId?.to}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            Driver: {booking.rideId?.driverId?.name || '—'}
                                        </p>
                                    </div>
                                    {rid && booking.status === 'confirmed' && (
                                        <button
                                            type="button"
                                            onClick={() => navigate(`/rider/track/${rid}`)}
                                            className="px-4 py-2 bg-green-700 text-white rounded-md text-sm font-medium hover:bg-green-800"
                                        >
                                            Open live map
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                    <button
                        type="button"
                        onClick={() => navigate('/rider/my-rides')}
                        className="mt-4 text-sm text-green-800 font-medium hover:underline"
                    >
                        View all in My Rides → Ongoing
                    </button>
                </motion.div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Upcoming Rides */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-white rounded-lg border border-gray-200"
                >
                    <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-primary/5 to-transparent flex justify-between items-center">
                        <h2 className="text-xl font-semibold text-gray-900">Upcoming rides</h2>
                    </div>
                    <div className="p-6">
                        {upcomingRides.length === 0 ? (
                            <div className="text-center py-6">
                                <p className="text-gray-600 mb-4">No upcoming rides booked.</p>
                                <button
                                    onClick={() => navigate('/rider/find-ride')}
                                    className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors font-medium text-sm"
                                >
                                    Find a Ride
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {upcomingRides.map((booking) => (
                                    <div key={booking._id} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                                        <div className="flex justify-between items-start mb-3 gap-2 flex-wrap">
                                            <div>
                                                <p className="font-semibold text-gray-900 text-lg">
                                                    {booking.rideId?.from} → {booking.rideId?.to}
                                                </p>
                                                <p className="text-sm text-primary font-medium">
                                                    {booking.rideId?.date && new Date(booking.rideId.date).toLocaleDateString()}
                                                    {booking.rideId?.time && ` • ${booking.rideId.time}`}
                                                </p>
                                                {booking.status === 'pending' && (
                                                    <p className="text-xs text-amber-700 mt-1 font-medium">
                                                        Awaiting driver confirmation
                                                    </p>
                                                )}
                                            </div>
                                            <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-semibold">
                                                ₹{booking.amount}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-end border-t border-gray-200 pt-3 mt-2">
                                            <div>
                                                <p className="text-xs text-gray-500 mb-1">Driver: {booking.rideId?.driverId?.name || '—'}</p>
                                            </div>
                                            <button type="button" onClick={() => navigate('/rider/my-rides')} className="text-primary text-sm font-medium hover:underline">
                                                View Details
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </motion.div>

                {/* Recent Rides */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-white rounded-lg border border-gray-200"
                >
                    <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-primary/5 to-transparent flex justify-between items-center">
                        <h2 className="text-xl font-semibold text-gray-900">Recent Rides</h2>
                        <button onClick={() => navigate('/rider/my-rides')} className="text-sm text-primary hover:underline font-medium">
                            View All
                        </button>
                    </div>
                    <div className="p-6">
                        {recentRides.length === 0 ? (
                            <div className="text-center py-6">
                                <p className="text-gray-600">No recent rides found.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {recentRides.map((booking) => (
                                    <div key={booking._id} className="flex justify-between items-center border-b border-gray-100 last:border-0 pb-3 last:pb-0">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                                                <Clock size={18} />
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-900 text-sm">
                                                    {booking.rideId?.from} to {booking.rideId?.to}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {booking.rideId?.date && new Date(booking.rideId.date).toLocaleDateString()} • {booking.rideId?.driverId?.name || 'Driver'}
                                                </p>
                                            </div>
                                        </div>
                                        <span className="font-semibold text-gray-700">₹{booking.amount}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default RiderDashboard;
