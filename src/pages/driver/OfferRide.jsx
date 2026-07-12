import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    MapPin,
    Calendar,
    Users,
    IndianRupee,
    Car,
    FileText,
    ArrowRight,
    ArrowLeft,
    CheckCircle2
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';
import { getUser, getToken } from '../../utils/auth';
import axios from 'axios';

const OfferRide = () => {
    const user = getUser();
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState({
        from: '',
        to: '',
        date: '',
        time: '',
        seats: '1',
        pricePerSeat: '',
        vehicle: '',
        notes: '',
    });

    const steps = [
        { number: 1, title: 'Route Details', icon: MapPin },
        { number: 2, title: 'Date & Time', icon: Calendar },
        { number: 3, title: 'Ride Details', icon: Car },
        { number: 4, title: 'Review', icon: CheckCircle2 },
    ];

    const handleNext = () => {
        if (currentStep < 4) setCurrentStep(currentStep + 1);
    };

    const handlePrev = () => {
        if (currentStep > 1) setCurrentStep(currentStep - 1);
    };

    const handleSubmit = async () => {
        if (!formData.from || !formData.to || !formData.date || !formData.time || !formData.pricePerSeat || !formData.vehicle) {
            alert('Please fill all required fields');
            return;
        }

        const selectedVehicle = user.vehicles.find(v => v.name === formData.vehicle);
        
        try {
            const token = getToken();
            const response = await axios.post('http://localhost:5000/api/rides', {
                from: formData.from,
                to: formData.to,
                date: formData.date,
                time: formData.time,
                seatsAvailable: parseInt(formData.seats),
                price: parseFloat(formData.pricePerSeat),
                vehicleId: selectedVehicle?._id || selectedVehicle?.id
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            console.log('Ride offered successfully:', response.data);
            alert('Ride offered successfully!');
            navigate('/driver');
        } catch (error) {
            console.error('Offer ride error:', error);
            alert(error.response?.data?.error || 'Failed to offer ride');
        }
    };

    const updateFormData = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    if (!user?.vehicles || user.vehicles.length === 0) {
        return (
            <div className="max-w-4xl mx-auto text-center py-20 bg-white rounded-2xl shadow-lg mt-10">
                <Car size={64} className="mx-auto text-gray-300 mb-6" />
                <h2 className="text-3xl font-bold text-gray-800 mb-4">No Vehicle Registered</h2>
                <p className="text-lg text-gray-600 mb-8">You need to add at least one vehicle to your profile before you can offer a ride.</p>
                <button 
                    onClick={() => navigate('/driver/my-vehicle')}
                    className="px-8 py-3 bg-primary text-white font-bold rounded-xl shadow-lg hover:bg-primary/90 transition inline-flex items-center gap-2"
                >
                    Add a Vehicle <ArrowRight size={20} />
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <h1 className="text-3xl font-heading font-bold text-primary mb-2">
                    Offer a New Ride
                </h1>
                <p className="text-gray-600">
                    Share your route and connect with riders
                </p>
            </motion.div>

            {/* Progress Steps */}
            <div className="mb-8">
                <div className="flex items-center justify-between max-w-2xl mx-auto">
                    {steps.map((step, index) => (
                        <React.Fragment key={step.number}>
                            <div className="flex flex-col items-center relative">
                                <motion.div
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ delay: index * 0.1 }}
                                    className={`w-12 h-12 rounded-full flex items-center justify-center font-bold transition-all ${currentStep >= step.number
                                            ? 'bg-primary text-white shadow-lg'
                                            : 'bg-gray-200 text-gray-500'
                                        }`}
                                >
                                    <step.icon size={20} />
                                </motion.div>
                                <p className={`text-xs mt-2 font-medium hidden md:block ${currentStep >= step.number ? 'text-primary' : 'text-gray-400'
                                    }`}>
                                    {step.title}
                                </p>
                            </div>
                            {index < steps.length - 1 && (
                                <div className="flex-1 h-1 mx-2 bg-gray-200 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: currentStep > step.number ? '100%' : '0%' }}
                                        transition={{ duration: 0.3 }}
                                        className="h-full bg-primary"
                                    />
                                </div>
                            )}
                        </React.Fragment>
                    ))}
                </div>
            </div>

            {/* Form Content */}
            <motion.div
                className="bg-white rounded-2xl p-8 shadow-lg"
                layout
            >
                <AnimatePresence mode="wait">
                    {/* Step 1: Route Details */}
                    {currentStep === 1 && (
                        <motion.div
                            key="step1"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-6"
                        >
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Starting Location *
                                </label>
                                <div className="relative">
                                    <MapPin size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        value={formData.from}
                                        onChange={(e) => updateFormData('from', e.target.value)}
                                        placeholder="Enter pickup location"
                                        className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Destination *
                                </label>
                                <div className="relative">
                                    <MapPin size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        value={formData.to}
                                        onChange={(e) => updateFormData('to', e.target.value)}
                                        placeholder="Enter drop location"
                                        className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                                    />
                                </div>
                            </div>

                            <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
                                <p className="text-sm text-blue-800">
                                    <strong>Tip:</strong> Provide clear landmarks or popular locations for easy pickup
                                </p>
                            </div>
                        </motion.div>
                    )}

                    {/* Step 2: Date & Time */}
                    {currentStep === 2 && (
                        <motion.div
                            key="step2"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-6"
                        >
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Date *
                                </label>
                                <input
                                    type="date"
                                    value={formData.date}
                                    onChange={(e) => updateFormData('date', e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Time *
                                </label>
                                <input
                                    type="time"
                                    value={formData.time}
                                    onChange={(e) => updateFormData('time', e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                                />
                            </div>
                        </motion.div>
                    )}

                    {/* Step 3: Ride Details */}
                    {currentStep === 3 && (
                        <motion.div
                            key="step3"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-6"
                        >
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Available Seats *
                                    </label>
                                    <select
                                        value={formData.seats}
                                        onChange={(e) => updateFormData('seats', e.target.value)}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                                    >
                                        <option value="1">1 Seat</option>
                                        <option value="2">2 Seats</option>
                                        <option value="3">3 Seats</option>
                                        <option value="4">4 Seats</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Price per Seat *
                                    </label>
                                    <div className="relative">
                                        <IndianRupee size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input
                                            type="number"
                                            value={formData.pricePerSeat}
                                            onChange={(e) => updateFormData('pricePerSeat', e.target.value)}
                                            placeholder="150"
                                            className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Select Vehicle *
                                </label>
                                <select
                                    value={formData.vehicle}
                                    onChange={(e) => updateFormData('vehicle', e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                                >
                                    <option value="">Choose a vehicle</option>
                                    {user?.vehicles?.map((v, i) => (
                                        <option key={i} value={v.name}>{v.name} - {v.regNumber}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Additional Notes (Optional)
                                </label>
                                <textarea
                                    value={formData.notes}
                                    onChange={(e) => updateFormData('notes', e.target.value)}
                                    placeholder="Any additional information for riders..."
                                    rows="4"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                                />
                            </div>
                        </motion.div>
                    )}

                    {/* Step 4: Review */}
                    {currentStep === 4 && (
                        <motion.div
                            key="step4"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <h3 className="text-xl font-heading font-bold text-primary mb-6">
                                Review Your Ride
                            </h3>

                            <div className="space-y-4">
                                <div className="p-4 bg-gray-50 rounded-xl">
                                    <p className="text-sm text-gray-500 mb-1">Route</p>
                                    <p className="font-bold text-gray-800">{formData.from} → {formData.to}</p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 bg-gray-50 rounded-xl">
                                        <p className="text-sm text-gray-500 mb-1">Date & Time</p>
                                        <p className="font-bold text-gray-800">{formData.date || 'Not set'}</p>
                                        <p className="text-sm text-gray-600">{formData.time || 'Not set'}</p>
                                    </div>
                                    <div className="p-4 bg-gray-50 rounded-xl">
                                        <p className="text-sm text-gray-500 mb-1">Seats & Price</p>
                                        <p className="font-bold text-gray-800">{formData.seats} Seats Available</p>
                                        <p className="text-sm text-green-600">₹{formData.pricePerSeat || '0'} per seat</p>
                                    </div>
                                </div>

                                {formData.notes && (
                                    <div className="p-4 bg-gray-50 rounded-xl">
                                        <p className="text-sm text-gray-500 mb-1">Additional Notes</p>
                                        <p className="text-gray-700">{formData.notes}</p>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Navigation Buttons */}
                <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
                    <button
                        onClick={handlePrev}
                        disabled={currentStep === 1}
                        className="flex items-center gap-2 px-6 py-3 text-gray-600 hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                        <ArrowLeft size={20} />
                        Previous
                    </button>

                    {currentStep < 4 ? (
                        <button
                            onClick={handleNext}
                            className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl hover:bg-primary/90 transition-all shadow-lg"
                        >
                            Next
                            <ArrowRight size={20} />
                        </button>
                    ) : (
                        <button
                            onClick={handleSubmit}
                            className="flex items-center gap-2 px-8 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-all shadow-lg"
                        >
                            <CheckCircle2 size={20} />
                            Publish Ride
                        </button>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

export default OfferRide;
