import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import RideCard from '../../components/driver/RideCard';
import { getToken } from '../../utils/auth';

function startOfDay(d) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x.getTime();
}

const MyRides = () => {
    const [activeTab, setActiveTab] = useState('upcoming');
    const [rides, setRides] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        try {
            const token = getToken();
            if (!token) return;
            const [ridesRes, bookRes] = await Promise.all([
                axios.get('http://localhost:5000/api/rides/driver', {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                axios.get('http://localhost:5000/api/bookings/driver', {
                    headers: { Authorization: `Bearer ${token}` }
                })
            ]);
            setRides(ridesRes.data.rides || []);
            setBookings(bookRes.data.bookings || []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const todayStart = startOfDay(new Date());

    const passengerCount = (rideId) => {
        const id = String(rideId);
        return bookings
            .filter((b) => {
                const rid = b.rideId?._id || b.rideId;
                return rid && String(rid) === id && b.status !== 'cancelled';
            })
            .reduce((sum, b) => sum + (b.seatsBooked || 0), 0);
    };

    const toCardRide = (ride) => {
        const pax = passengerCount(ride._id);
        const total = pax + (ride.seatsAvailable || 0);
        const earnings =
            ride.status === 'completed'
                ? bookings
                      .filter(
                          (b) =>
                              String(b.rideId?._id || b.rideId) === String(ride._id) &&
                              b.status === 'completed'
                      )
                      .reduce((s, b) => s + b.amount, 0)
                : null;

        return {
            ...ride,
            id: ride._id,
            date: ride.date
                ? `${new Date(ride.date).toLocaleDateString()}${ride.time ? ` • ${ride.time}` : ''}`
                : '',
            passengers: pax,
            totalSeats: total || pax || 1,
            earnings: earnings || undefined,
            status: ride.status === 'active' ? 'active' : ride.status
        };
    };

    const upcomingRides = rides.filter(
        (r) => r.status === 'scheduled' && startOfDay(r.date) >= todayStart
    );
    const ongoingRides = rides.filter((r) => r.status === 'active');
    const historyRides = rides.filter(
        (r) =>
            r.status === 'completed' ||
            r.status === 'cancelled' ||
            (r.status === 'scheduled' && startOfDay(r.date) < todayStart)
    );

    const tabs = [
        { id: 'upcoming', label: 'Upcoming', count: upcomingRides.length },
        { id: 'ongoing', label: 'Ongoing', count: ongoingRides.length },
        { id: 'history', label: 'History', count: historyRides.length }
    ];

    const getRidesForTab = () => {
        switch (activeTab) {
            case 'upcoming':
                return upcomingRides;
            case 'ongoing':
                return ongoingRides;
            case 'history':
                return historyRides;
            default:
                return [];
        }
    };

    const startRide = async (rideId) => {
        try {
            const token = getToken();
            await axios.patch(
                `http://localhost:5000/api/rides/${rideId}/start`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            await load();
        } catch (e) {
            alert(e.response?.data?.error || 'Could not start ride');
        }
    };

    const completeRide = async (rideId) => {
        try {
            const token = getToken();
            await axios.patch(
                `http://localhost:5000/api/rides/${rideId}/complete`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            await load();
        } catch (e) {
            alert(e.response?.data?.error || 'Could not complete ride');
        }
    };

    const getActionsForRide = (ride) => {
        if (ride.status === 'scheduled') {
            return [
                {
                    label: 'Start ride',
                    variant: 'primary',
                    onClick: () => startRide(ride._id)
                }
            ];
        }
        if (ride.status === 'active') {
            return [
                {
                    label: 'Complete ride',
                    variant: 'primary',
                    onClick: () => completeRide(ride._id)
                }
            ];
        }
        return [];
    };

    return (
        <div className="max-w-6xl mx-auto">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <h1 className="text-3xl font-heading font-bold text-primary mb-2">My Rides</h1>
                <p className="text-gray-600">Manage all your rides in one place</p>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-2xl shadow-lg mb-6 p-2"
            >
                <div className="flex gap-2">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex-1 px-6 py-3 rounded-xl font-medium transition-all ${
                                activeTab === tab.id
                                    ? 'bg-primary text-white shadow-lg'
                                    : 'text-gray-600 hover:bg-gray-100'
                            }`}
                        >
                            {tab.label}
                            <span
                                className={`ml-2 text-sm px-2 py-0.5 rounded-full ${
                                    activeTab === tab.id ? 'bg-white/20' : 'bg-gray-200'
                                }`}
                            >
                                {tab.count}
                            </span>
                        </button>
                    ))}
                </div>
            </motion.div>

            {loading ? (
                <p className="text-center text-gray-500 py-12">Loading rides…</p>
            ) : (
                <div className="space-y-4">
                    {getRidesForTab().map((ride, index) => (
                        <RideCard
                            key={ride._id}
                            ride={toCardRide(ride)}
                            delay={0.2 + index * 0.1}
                            actions={getActionsForRide(ride)}
                        />
                    ))}
                </div>
            )}

            {!loading && getRidesForTab().length === 0 && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-12"
                >
                    <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-4xl">🚗</span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-700 mb-2">No rides found</h3>
                    <p className="text-gray-500">You don&apos;t have any {activeTab} rides</p>
                </motion.div>
            )}
        </div>
    );
};

export default MyRides;
