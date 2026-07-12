import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, PhoneCall, Link2, MapPin, Search, AlertTriangle, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SOS = () => {
    const navigate = useNavigate();
    const [sosTriggered, setSosTriggered] = useState(false);
    const [countdown, setCountdown] = useState(5);
    const [activeTimer, setActiveTimer] = useState(null);

    const emergencyContacts = [
        { id: 1, name: 'Mom', relation: 'Family', phone: '+91 98765 43210' },
        { id: 2, name: 'Brother', relation: 'Family', phone: '+91 99999 88888' }
    ];

    const currentRide = {
        driver: 'Rahul Sharma',
        vehicle: 'Honda City - MH 02 AB 1234',
        location: 'Western Express Highway, Andheri East'
    };

    const handleTriggerSOS = () => {
        setSosTriggered(true);
        let time = 5;
        const timer = setInterval(() => {
            time -= 1;
            setCountdown(time);
            if (time <= 0) {
                clearInterval(timer);
                // Execute actual SOS functions (API calls, SMS, etc.)
                alert("Emergency Alerts Sent to Contacts & Local Authorities");
            }
        }, 1000);
        setActiveTimer(timer);
    };

    const cancelSOS = () => {
        if (activeTimer) clearInterval(activeTimer);
        setSosTriggered(false);
        setCountdown(5);
    };

    return (
        <div className="max-w-3xl mx-auto py-6 px-4">
            <button 
                onClick={() => navigate(-1)} 
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors font-medium"
            >
                <ArrowLeft size={18} /> Back
            </button>

            <motion.h1 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3"
            >
                <ShieldAlert className="text-red-500" size={32} /> Safety & SOS
            </motion.h1>
            <p className="text-gray-600 mb-8 border-b border-gray-200 pb-6">
                Your safety is our priority. Use these tools if you feel unsafe during a ride.
            </p>

            {/* Main SOS Button Area */}
            <div className="bg-white rounded-2xl border border-red-200 p-8 shadow-sm flex flex-col items-center justify-center mb-8 relative overflow-hidden">
                <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-red-400 via-red-500 to-red-600"></div>
                
                <h2 className="text-xl font-bold text-gray-900 mb-2 text-center">Emergency Assistance</h2>
                <p className="text-gray-500 text-center mb-8 max-w-md">
                    Press the button below to instantly share your live location and ride details with your emergency contacts.
                </p>

                <AnimatePresence mode="wait">
                    {!sosTriggered ? (
                        <motion.button
                            key="activate"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={handleTriggerSOS}
                            className="w-48 h-48 rounded-full bg-gradient-to-b from-red-500 to-red-700 shadow-[0_0_30px_rgba(239,68,68,0.5)] border-4 border-red-100 flex flex-col items-center justify-center text-white hover:scale-105 active:scale-95 transition-all outline-none focus:ring-8 ring-red-200"
                        >
                            <ShieldAlert size={48} className="mb-2" />
                            <span className="text-2xl font-bold tracking-wider">SOS</span>
                            <span className="text-xs text-red-100 mt-1 uppercase tracking-wide">Slide or Tap</span>
                        </motion.button>
                    ) : (
                        <motion.div
                            key="countdown"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="w-48 h-48 rounded-full bg-red-50 border-4 border-red-500 flex flex-col items-center justify-center relative shadow-lg"
                        >
                            {countdown > 0 ? (
                                <>
                                    <span className="text-5xl font-bold text-red-600 mb-1">{countdown}</span>
                                    <span className="text-sm font-medium text-red-500 uppercase">Sending in...</span>
                                    <button 
                                        onClick={cancelSOS}
                                        className="absolute -bottom-16 bg-white border border-gray-300 text-gray-700 px-6 py-2 rounded-full font-medium shadow-sm hover:bg-gray-50 transition-colors"
                                    >
                                        Cancel Alert
                                    </button>
                                </>
                            ) : (
                                <>
                                    <AlertTriangle size={40} className="text-red-600 mb-2 animate-pulse" />
                                    <span className="text-lg font-bold text-red-600 text-center px-4 leading-tight">ALERTS SENT</span>
                                    <button 
                                        onClick={() => setSosTriggered(false)}
                                        className="absolute -bottom-16 bg-white border border-gray-300 text-gray-700 px-6 py-2 rounded-full font-medium shadow-sm hover:bg-gray-50"
                                    >
                                        Dismiss
                                    </button>
                                </>
                            )}
                            
                            {/* Pulse Animation Ring */}
                            {countdown > 0 && (
                                <div className="absolute inset-0 rounded-full border-4 border-red-500 animate-ping opacity-20"></div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Current Ride Context */}
            <h3 className="font-semibold text-gray-900 mb-4 text-lg">Current Ride Details</h3>
            <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-5 mb-8 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                <div className="space-y-2">
                    <p className="text-sm text-gray-700 flex items-center gap-2">
                        <User size={16} className="text-primary" /> Driver: <strong>{currentRide.driver}</strong>
                    </p>
                    <p className="text-sm text-gray-700 flex items-center gap-2">
                        🚗 Vehicle: <strong>{currentRide.vehicle}</strong>
                    </p>
                    <p className="text-sm text-gray-700 flex items-center gap-2">
                        <MapPin size={16} className="text-primary" /> Location: <strong>{currentRide.location}</strong>
                    </p>
                </div>
                <button className="flex items-center gap-2 bg-white border border-blue-200 text-primary px-4 py-2 rounded-lg text-sm font-medium shadow-sm hover:bg-blue-50 transition-colors shrink-0">
                    <Link2 size={16} /> Share Tracking Link
                </button>
            </div>

            {/* Quick Actions & Contacts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <PhoneCall size={20} className="text-primary" /> Emergency Contacts
                    </h3>
                    <div className="space-y-3">
                        {emergencyContacts.map(contact => (
                            <div key={contact.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-100">
                                <div>
                                    <p className="font-medium text-gray-900">{contact.name}</p>
                                    <p className="text-xs text-gray-500">{contact.relation}</p>
                                </div>
                                <button className="w-10 h-10 rounded-full bg-green-100 text-green-600 flex items-center justify-center hover:bg-green-200 transition-colors">
                                    <PhoneCall size={18} />
                                </button>
                            </div>
                        ))}
                    </div>
                    <button className="w-full mt-4 text-sm text-primary font-medium hover:underline p-2">
                        Manage Contacts
                    </button>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                    <h3 className="font-semibold text-gray-900 mb-4">Quick Helplines</h3>
                    <div className="space-y-3">
                        <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg border border-red-100">
                            <div className="flex items-center gap-3">
                                <div className="font-bold text-red-600 text-xl tracking-wider">112</div>
                                <div className="text-sm text-gray-700 font-medium">National Emergency</div>
                            </div>
                            <button className="p-2 text-red-600 hover:bg-red-100 rounded-full transition-colors">
                                <PhoneCall size={18} />
                            </button>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg border border-blue-100">
                            <div className="flex items-center gap-3">
                                <div className="font-bold text-blue-600 text-xl tracking-wider">100</div>
                                <div className="text-sm text-gray-700 font-medium">Police Control Room</div>
                            </div>
                            <button className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors">
                                <PhoneCall size={18} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Simple User Icon fallback since not imported
const User = ({ size, className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
        <circle cx="12" cy="7" r="4"></circle>
    </svg>
);

export default SOS;
