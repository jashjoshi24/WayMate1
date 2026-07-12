import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getToken } from '../../utils/auth';
import { motion } from 'framer-motion';
import {
    ArrowLeft,
    User,
    Shield,
    Star,
    MapPin,
    Info,
    CheckCircle,
    CreditCard,
    Car,
    Loader2
} from 'lucide-react';

const BOOKING_FEE = 20;

const RideBooking = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [bookingSuccess, setBookingSuccess] = useState(false);
    const [bookingStatus, setBookingStatus] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [loadingRide, setLoadingRide] = useState(true);
    const [loadError, setLoadError] = useState(null);
    const [ride, setRide] = useState(null);

    useEffect(() => {
        const load = async () => {
            try {
                const { data } = await axios.get(`http://localhost:5000/api/rides/${id}`);
                setRide(data.ride);
            } catch (e) {
                setLoadError(e.response?.data?.error || 'Could not load ride');
            } finally {
                setLoadingRide(false);
            }
        };
        load();
    }, [id]);

    const driver = ride?.driverId;
    const vehicle =
        driver?.vehicles?.find((v) => String(v.id) === String(ride?.vehicleId)) ||
        driver?.vehicles?.[0];

    const handleConfirmBooking = async () => {
        if (!ride) return;
        setIsProcessing(true);
        try {
            const token = getToken();
            const total = ride.price + BOOKING_FEE;
            const { data } = await axios.post(
                'http://localhost:5000/api/bookings',
                {
                    rideId: id,
                    amount: total,
                    seatsBooked: 1,
                    paymentMethod: 'postpaid'
                },
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            setBookingStatus(data.booking?.status || 'pending');
            setBookingSuccess(true);
        } catch (error) {
            console.error('Booking error:', error);
            alert(error.response?.data?.error || 'Booking failed. Please try again.');
        } finally {
            setIsProcessing(false);
        }
    };

    if (loadingRide) {
        return (
            <div className="max-w-4xl mx-auto py-20 flex justify-center">
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
            </div>
        );
    }

    if (loadError || !ride) {
        return (
            <div className="max-w-2xl mx-auto py-12 px-4 text-center">
                <p className="text-red-600 mb-4">{loadError || 'Ride not found'}</p>
                <button
                    type="button"
                    onClick={() => navigate('/rider/find-ride')}
                    className="text-primary font-medium underline"
                >
                    Back to search
                </button>
            </div>
        );
    }

    const tripDate = ride.date ? new Date(ride.date).toLocaleDateString() : '';
    const driverName = driver?.name || 'Driver';

    if (bookingSuccess) {
        const pending = bookingStatus === 'pending';
        return (
            <div className="max-w-2xl mx-auto py-12 px-4 text-center">
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-white rounded-2xl border border-green-200 p-8 shadow-lg"
                >
                    <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle size={48} className="text-green-500" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        {pending ? 'Request sent!' : 'Booking confirmed!'}
                    </h1>
                    <p className="text-gray-600 mb-8 max-w-md mx-auto">
                        {pending
                            ? `Your booking request for ${ride.from} → ${ride.to} was sent. ${driverName} will confirm soon.`
                            : `Your ride with ${driverName} from ${ride.from} to ${ride.to} is confirmed. Have a safe journey!`}
                    </p>

                    <div className="flex gap-4 justify-center flex-wrap">
                        <button
                            type="button"
                            onClick={() => navigate('/rider/my-rides')}
                            className="px-6 py-2.5 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors"
                        >
                            View My Rides
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate('/rider')}
                            className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors border border-gray-200"
                        >
                            Back to Dashboard
                        </button>
                    </div>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto py-6 px-4">
            <button
                type="button"
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors font-medium"
            >
                <ArrowLeft size={18} /> Back to Search Results
            </button>

            <motion.h1
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl font-bold text-gray-900 mb-8"
            >
                Confirm Your Booking
            </motion.h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="lg:col-span-2 space-y-6"
                >
                    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                        <h2 className="text-xl font-semibold mb-6 flex items-center justify-between">
                            Route Summary
                            <span className="text-sm font-normal text-gray-500">{tripDate}</span>
                        </h2>

                        <div className="flex gap-6">
                            <div className="flex flex-col items-center py-1 mt-1">
                                <div className="w-4 h-4 rounded-full border-[3px] border-primary bg-white z-10"></div>
                                <div className="w-0.5 flex-grow bg-gray-200 my-1 min-h-[60px]"></div>
                                <div className="w-4 h-4 rounded-full border-[3px] border-secondary bg-white z-10"></div>
                            </div>
                            <div className="flex flex-col justify-between py-1">
                                <div>
                                    <p className="text-sm text-gray-500 font-medium mb-1">{ride.time || 'Departure'}</p>
                                    <p className="font-semibold text-lg text-gray-900">{ride.from}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 font-medium mb-1 mt-6">Arrival</p>
                                    <p className="font-semibold text-lg text-gray-900">{ride.to}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                        <h2 className="text-xl font-semibold mb-6">About the Driver</h2>
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-xl shadow-lg border-2 border-white">
                                {driverName.charAt(0)}
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                                    {driverName}
                                    <Shield size={16} className="text-green-500" />
                                </h3>
                                <div className="flex items-center gap-3 text-sm text-gray-600 mt-1">
                                    <span className="flex items-center gap-1 text-yellow-500 font-medium">
                                        <Star size={14} className="fill-current" /> 4.8
                                    </span>
                                </div>
                            </div>
                        </div>

                        {vehicle && (
                            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                                <div className="flex items-start gap-3">
                                    <Car className="text-gray-400 mt-1" size={20} />
                                    <div>
                                        <p className="text-sm font-medium text-gray-900 flex items-center gap-1">
                                            <MapPin size={16} className="text-primary" />
                                            {vehicle.model || 'Vehicle'}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {vehicle.color} • {vehicle.regNumber || vehicle.number}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="lg:col-span-1"
                >
                    <div className="bg-white rounded-xl border border-gray-200 shadow-xl overflow-hidden sticky top-24">
                        <div className="bg-gray-50 p-6 border-b border-gray-200">
                            <h2 className="text-xl font-semibold">Payment Details</h2>
                        </div>

                        <div className="p-6">
                            <div className="flex justify-between items-center mb-4">
                                <span className="text-gray-600">Price per seat</span>
                                <span className="font-semibold text-gray-900">₹{ride.price}</span>
                            </div>
                            <div className="flex justify-between items-center mb-4">
                                <span className="text-gray-600">Booking Fee</span>
                                <span className="font-semibold text-gray-900">₹{BOOKING_FEE}</span>
                            </div>
                            <div className="flex justify-between items-center pt-4 border-t border-gray-200 mb-6">
                                <span className="font-bold text-gray-900 text-lg">Total</span>
                                <span className="font-bold text-primary text-2xl">₹{ride.price + BOOKING_FEE}</span>
                            </div>

                            <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg mb-6 flex items-start gap-3">
                                <CreditCard className="text-primary shrink-0 mt-0.5" size={18} />
                                <div>
                                    <p className="text-sm font-semibold text-primary mb-1">Pay Later</p>
                                    <p className="text-xs text-blue-700">
                                        This amount will be added to your WayMate Postpaid bill.
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={handleConfirmBooking}
                                disabled={isProcessing}
                                className="w-full bg-primary hover:bg-primary/90 disabled:bg-primary/70 text-white font-medium py-3.5 rounded-lg transition-all flex items-center justify-center gap-2 shadow-sm"
                            >
                                {isProcessing ? (
                                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white/30 border-t-white"></div>
                                ) : (
                                    'Confirm & Book Ride'
                                )}
                            </button>

                            <p className="text-xs text-center text-gray-500 mt-4 flex items-center justify-center gap-1">
                                <Info size={12} /> By booking, you agree to our Terms of Service.
                            </p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default RideBooking;
