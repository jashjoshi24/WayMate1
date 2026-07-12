import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, MapPin, Navigation, RefreshCw } from 'lucide-react';
import axios from 'axios';
import { getToken } from '../../utils/auth';
import LiveRideMap from '../../components/maps/LiveRideMap';

const API = 'http://localhost:5000/api';

export default function TrackRide() {
    const { rideId } = useParams();
    const navigate = useNavigate();
    const [ride, setRide] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [riderPos, setRiderPos] = useState(null);

    const fetchTracking = async () => {
        try {
            const token = getToken();
            if (!token) {
                setError('Please log in to view live tracking.');
                return;
            }
            const { data } = await axios.get(`${API}/rides/${rideId}/tracking`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setRide(data.ride);
            setError('');
        } catch (err) {
            setError(err.response?.data?.error || 'Could not load tracking.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTracking();
        const id = setInterval(fetchTracking, 5000);
        return () => clearInterval(id);
    }, [rideId]);

    useEffect(() => {
        if (!navigator.geolocation) return undefined;
        const wid = navigator.geolocation.watchPosition(
            (pos) => {
                setRiderPos({
                    lat: pos.coords.latitude,
                    lng: pos.coords.longitude
                });
            },
            () => {},
            { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 }
        );
        return () => navigator.geolocation.clearWatch(wid);
    }, []);

    const loc = ride?.lastLocation;
    const hasDriver = loc?.lat != null && loc?.lng != null;
    const updated =
        loc?.updatedAt && new Date(loc.updatedAt).toLocaleString();

    return (
        <div className="max-w-4xl mx-auto py-6 px-4">
            <button
                type="button"
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors font-medium"
            >
                <ArrowLeft size={18} /> Back
            </button>

            <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-wrap items-start justify-between gap-4 mb-6"
            >
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                        <Navigation className="text-primary" size={28} />
                        Live tracking
                    </h1>
                    <p className="text-gray-600 mt-1">
                        Driver position updates every few seconds while they share location from the driver app.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => {
                        setLoading(true);
                        fetchTracking();
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                    <RefreshCw size={16} /> Refresh
                </button>
            </motion.div>

            {error && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                    {error}
                </div>
            )}

            {loading && !ride && (
                <p className="text-gray-600 py-8 text-center">Loading map…</p>
            )}

            {ride && (
                <>
                    <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4 flex flex-wrap gap-4 text-sm">
                        <div className="flex items-center gap-2">
                            <MapPin className="text-primary shrink-0" size={18} />
                            <span>
                                <strong>{ride.from}</strong> → <strong>{ride.to}</strong>
                            </span>
                        </div>
                        <span className="text-gray-500">
                            Driver: <strong className="text-gray-800">{ride.driverName}</strong>
                        </span>
                        <span className="text-gray-500 capitalize">Status: {ride.status}</span>
                        {updated && ride.status === 'active' && (
                            <span className="text-gray-400 text-xs ml-auto">Last GPS: {updated}</span>
                        )}
                    </div>

                    {ride.status !== 'active' && (
                        <div className="mb-3 rounded-lg bg-blue-50 border border-blue-200 px-4 py-3 text-sm text-blue-900">
                            <strong>Live tracking starts when the driver starts the ride.</strong> Ask them to open the
                            Driver portal and tap <strong>Start ride</strong> under My Rides. GPS is only shared while
                            the ride is <strong>ongoing</strong>.
                        </div>
                    )}

                    {ride.status === 'active' && !hasDriver && (
                        <div className="mb-3 rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900">
                            Waiting for driver GPS… They must allow location access in the browser on the Driver
                            portal while the ride is ongoing.
                        </div>
                    )}

                    <LiveRideMap
                        driverLat={loc?.lat}
                        driverLng={loc?.lng}
                        riderLat={riderPos?.lat}
                        riderLng={riderPos?.lng}
                        height={420}
                        className="rounded-xl shadow-sm"
                    />
                </>
            )}
        </div>
    );
}
