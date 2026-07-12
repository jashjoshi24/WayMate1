import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Calendar, Users, IndianRupee, ChevronRight } from 'lucide-react';

const RideCard = ({ ride, actions, variant = 'detailed', delay = 0 }) => {
    const statusColors = {
        confirmed: 'bg-blue-100 text-blue-700',
        'en-route': 'bg-green-100 text-green-700',
        active: 'bg-green-100 text-green-700',
        scheduled: 'bg-blue-100 text-blue-700',
        completed: 'bg-gray-100 text-gray-700',
        cancelled: 'bg-red-100 text-red-700',
        pending: 'bg-yellow-100 text-yellow-700',
    };

    const statusLabel =
        ride.status === 'active' ? 'Ongoing' : ride.status === 'scheduled' ? 'Scheduled' : ride.status;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay }}
            whileHover={{ scale: 1.01 }}
            className="bg-white rounded-2xl p-6 shadow-md hover:shadow-lg transition-all border border-gray-100"
        >
            {/* Route */}
            <div className="flex items-start gap-3 mb-4">
                <MapPin size={20} className="text-primary mt-1 flex-shrink-0" />
                <div className="flex-1">
                    <div className="flex items-center gap-2">
                        <h3 className="font-bold text-gray-800">{ride.from}</h3>
                        <ChevronRight size={16} className="text-gray-400" />
                        <h3 className="font-bold text-gray-800">{ride.to}</h3>
                    </div>
                    {variant === 'detailed' && (
                        <p className="text-sm text-gray-500 mt-1">
                            {ride.distance || '45 km'} • {ride.duration || '1h 20m'}
                        </p>
                    )}
                </div>
                <span
                    className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                        statusColors[ride.status] || 'bg-gray-100 text-gray-700'
                    }`}
                >
                    {statusLabel}
                </span>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="flex items-center gap-2">
                    <Calendar size={18} className="text-secondary" />
                    <div>
                        <p className="text-xs text-gray-500">Date & Time</p>
                        <p className="font-medium text-sm">{ride.date}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Users size={18} className="text-secondary" />
                    <div>
                        <p className="text-xs text-gray-500">Passengers</p>
                        <p className="font-medium text-sm">{ride.passengers}/{ride.totalSeats || 4}</p>
                    </div>
                </div>
            </div>

            {/* Earnings */}
            {ride.earnings && (
                <div className="flex items-center gap-2 mb-4 p-3 bg-green-50 rounded-lg">
                    <IndianRupee size={18} className="text-green-600" />
                    <div className="flex-1">
                        <p className="text-xs text-gray-600">Earnings</p>
                        <p className="font-bold text-green-700">₹{ride.earnings}</p>
                    </div>
                </div>
            )}

            {/* Actions */}
            {actions && actions.length > 0 && (
                <div className="flex gap-2 flex-wrap">
                    {actions.map((action, index) => (
                        <button
                            key={index}
                            onClick={action.onClick}
                            className={`flex-1 px-4 py-2 rounded-lg font-medium text-sm transition-all ${action.variant === 'primary'
                                    ? 'bg-primary text-white hover:bg-primary/90'
                                    : action.variant === 'danger'
                                        ? 'bg-red-500 text-white hover:bg-red-600'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            {action.label}
                        </button>
                    ))}
                </div>
            )}
        </motion.div>
    );
};

export default RideCard;
