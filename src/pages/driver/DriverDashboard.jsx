import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PlusCircle, ArrowRight, Leaf, Clock, Car, Inbox } from 'lucide-react';
import axios from 'axios';
import { getToken } from '../../utils/auth';

function startOfDay(d) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x.getTime();
}

const DriverDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = React.useState({
        totalRides: 0,
        completedRides: 0,
        totalEarnings: 0,
        totalRiders: 0,
        rating: 4.8
    });
    const [allRides, setAllRides] = React.useState([]);
    const [pendingBookings, setPendingBookings] = React.useState([]);
    const [isLoading, setIsLoading] = React.useState(true);

    const load = React.useCallback(async () => {
        try {
            const token = getToken();
            if (!token) return;

            const [statsRes, ridesRes, pendingRes] = await Promise.all([
                axios.get('http://localhost:5000/api/driver/stats', {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                axios.get('http://localhost:5000/api/rides/driver', {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                axios.get('http://localhost:5000/api/bookings/driver', {
                    params: { status: 'pending' },
                    headers: { Authorization: `Bearer ${token}` }
                })
            ]);

            setStats(statsRes.data);
            setAllRides(ridesRes.data.rides || []);
            setPendingBookings(pendingRes.data.bookings || []);
        } catch (error) {
            console.error('Dashboard fetch error:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    React.useEffect(() => {
        load();
    }, [load]);

    const todayStart = startOfDay(new Date());

    const upcomingRides = allRides.filter(
        (ride) =>
            ride.status === 'scheduled' &&
            startOfDay(ride.date) >= todayStart
    );

    const ongoingRide = allRides.find((r) => r.status === 'active');

    const co2SavedKg = (stats.completedRides * 10.5).toFixed(1);
    const greenPoints = Math.round(stats.completedRides * 15);

    return (
        <div className="max-w-6xl mx-auto py-6 px-4">
            <motion.h1
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl font-bold text-gray-900 mb-8"
            >
                Driver Dashboard
            </motion.h1>

            {/* Quick Action - Post a Ride */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-gradient-to-r from-primary to-primary/90 rounded-lg p-6 mb-6 cursor-pointer hover:shadow-lg transition-all group"
                onClick={() => navigate('/driver/offer-ride')}
            >
                <div className="flex items-center justify-between text-white">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-white/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <PlusCircle size={24} />
                        </div>
                        <div>
                            <h3 className="text-xl font-semibold mb-1">Post a Ride</h3>
                            <p className="text-sm text-white/90">Going somewhere? Share your ride.</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        className="px-6 py-2.5 bg-white text-primary rounded-md hover:bg-gray-100 transition-colors font-medium flex items-center gap-2"
                    >
                        Create Ride <ArrowRight size={18} />
                    </button>
                </div>
            </motion.div>

            {/* Ride requests shortcut */}
            <motion.button
                type="button"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12 }}
                onClick={() => navigate('/driver/ride-requests')}
                className="w-full mb-6 flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50/80 px-5 py-4 text-left hover:bg-amber-50 transition-colors"
            >
                <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-lg bg-amber-100 flex items-center justify-center text-amber-800">
                        <Inbox size={22} />
                    </div>
                    <div>
                        <p className="font-semibold text-gray-900">Ride requests</p>
                        <p className="text-sm text-gray-600">
                            {pendingBookings.length === 0
                                ? 'No pending requests'
                                : `${pendingBookings.length} rider${pendingBookings.length === 1 ? '' : 's'} waiting for your response`}
                        </p>
                    </div>
                </div>
                <span className="text-primary font-medium text-sm flex items-center gap-1">
                    Open <ArrowRight size={16} />
                </span>
            </motion.button>

            {/* GreenMiles Impact Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-gradient-to-br from-accent/20 to-secondary/20 rounded-lg border border-accent/30 p-6 mb-6"
            >
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-accent/40 flex items-center justify-center">
                        <Leaf className="text-primary" size={20} />
                    </div>
                    <h2 className="text-xl font-semibold text-gray-900">GreenMiles Impact</h2>
                </div>
                <p className="text-sm text-gray-600 mb-4">Your contribution to a greener planet</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-white/60 rounded-lg p-4 border border-accent/20">
                        <p className="text-sm text-gray-600 mb-1">CO₂ SAVED</p>
                        <p className="text-3xl font-bold text-primary">
                            {co2SavedKg} <span className="text-lg">kg</span>
                        </p>
                    </div>
                    <div className="bg-white/60 rounded-lg p-4 border border-accent/20">
                        <p className="text-sm text-gray-600 mb-1">GREEN POINTS</p>
                        <p className="text-3xl font-bold text-primary">{greenPoints}</p>
                    </div>
                </div>
                <p className="text-xs text-gray-500 mt-4 text-center">Ride more to grow your forest! 🌱</p>
            </motion.div>

            {/* Ongoing ride */}
            {ongoingRide && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6"
                >
                    <h2 className="text-lg font-semibold text-green-900 mb-2">Ongoing ride</h2>
                    <p className="text-green-800 font-medium">
                        {ongoingRide.from} → {ongoingRide.to}
                    </p>
                    <p className="text-sm text-green-700 mt-1">
                        {ongoingRide.date ? new Date(ongoingRide.date).toLocaleDateString() : ''}{' '}
                        {ongoingRide.time ? `• ${ongoingRide.time}` : ''}
                    </p>
                    <button
                        type="button"
                        onClick={() => navigate('/driver/my-rides')}
                        className="mt-4 px-4 py-2 bg-green-700 text-white rounded-md text-sm font-medium hover:bg-green-800"
                    >
                        Manage in My Rides
                    </button>
                </motion.div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer hover:border-secondary/50"
                    onClick={() => navigate('/driver/my-rides')}
                >
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center">
                            <Clock className="text-secondary" size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold text-gray-900">My Rides</h2>
                            <p className="text-sm text-gray-600">Upcoming, ongoing & history</p>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer hover:border-secondary/50"
                    onClick={() => navigate('/driver/my-vehicle')}
                >
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center">
                            <Car className="text-secondary" size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold text-gray-900">My Vehicles</h2>
                            <p className="text-sm text-gray-600">Manage your fleet</p>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Ride Requests Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-white rounded-lg border border-gray-200 mb-6"
            >
                <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-primary/5 to-transparent flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-gray-900">Ride requests</h2>
                    <button
                        type="button"
                        onClick={() => navigate('/driver/ride-requests')}
                        className="text-sm text-primary font-medium hover:underline"
                    >
                        View all
                    </button>
                </div>
                <div className="p-6">
                    {pendingBookings.length === 0 ? (
                        <p className="text-center text-gray-600 py-4">No pending ride requests.</p>
                    ) : (
                        <div className="space-y-3">
                            {pendingBookings.slice(0, 4).map((b) => (
                                <div
                                    key={b._id}
                                    className="flex flex-wrap items-center justify-between gap-2 border border-gray-100 rounded-lg p-4 bg-gray-50"
                                >
                                    <div>
                                        <p className="font-medium text-gray-900">
                                            {b.riderId?.name || 'Rider'} · ₹{b.amount}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            {b.rideId?.from} → {b.rideId?.to}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => navigate('/driver/ride-requests')}
                                        className="text-sm px-3 py-1.5 bg-primary text-white rounded-md"
                                    >
                                        Review
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </motion.div>

            {/* Upcoming Rides Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="bg-white rounded-lg border border-gray-200"
            >
                <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-primary/5 to-transparent flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-gray-900">Upcoming rides</h2>
                    <button
                        type="button"
                        onClick={() => navigate('/driver/my-rides')}
                        className="text-sm text-primary font-medium hover:underline"
                    >
                        Open My Rides
                    </button>
                </div>
                <div className="p-6">
                    {isLoading ? (
                        <p className="text-center text-gray-500 py-8">Loading…</p>
                    ) : upcomingRides.length === 0 ? (
                        <div className="text-center py-8">
                            <p className="text-gray-600 mb-4">No upcoming rides scheduled.</p>
                            <button
                                type="button"
                                onClick={() => navigate('/driver/offer-ride')}
                                className="px-6 py-2.5 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors font-medium"
                            >
                                Post a ride
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {upcomingRides.map((ride) => (
                                <div
                                    key={ride._id}
                                    className="border border-gray-200 rounded-lg p-4 text-left hover:border-secondary hover:bg-secondary/5 transition-all"
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <p className="font-semibold text-gray-900">
                                                {ride.from} → {ride.to}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                {ride.date ? new Date(ride.date).toLocaleDateString() : ''}{' '}
                                                {ride.time ? `• ${ride.time}` : ''}
                                            </p>
                                        </div>
                                        <span className="text-primary font-semibold">₹{ride.price}</span>
                                    </div>
                                    <p className="text-sm text-gray-600">Seats left: {ride.seatsAvailable}</p>
                                </div>
                            ))}
                            <button
                                type="button"
                                onClick={() => navigate('/driver/offer-ride')}
                                className="w-full px-6 py-2.5 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors font-medium mt-2"
                            >
                                Post another ride
                            </button>
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

export default DriverDashboard;
