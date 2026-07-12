import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Car, Plus, Edit2, Trash2, CheckCircle, XCircle, X } from 'lucide-react';
import { getUser, getToken, saveAuth } from '../../utils/auth';
import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    withCredentials: true
});

const MyVehicle = () => {
    const user = getUser();
    const [vehicles, setVehicles] = useState([]);
    
    // Fetch vehicles on mount
    React.useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = getToken();
                if (!token) return;
                const response = await api.get('/auth/me', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setVehicles(response.data.user.vehicles || []);
                saveAuth(token, response.data.user);
            } catch (error) {
                console.error("Fetch profile error:", error);
            }
        };
        fetchProfile();
    }, []);
    
    // UI State
    const [showAddModal, setShowAddModal] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    
    // Form State
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        model: '',
        type: 'Sedan',
        regNumber: '',
        color: '',
        seats: 4,
        ac: true
    });

    const resetForm = () => {
        setFormData({
            name: '',
            model: '',
            type: 'Sedan',
            regNumber: '',
            color: '',
            seats: 4,
            ac: true
        });
        setEditingId(null);
        setShowAddModal(false);
    };

    const handleOpenEdit = (vehicle) => {
        setFormData({
            name: vehicle.name,
            model: vehicle.model,
            type: vehicle.type,
            regNumber: vehicle.regNumber,
            color: vehicle.color,
            seats: vehicle.seats,
            ac: vehicle.ac
        });
        setEditingId(vehicle._id || vehicle.id);
        setShowAddModal(true);
    };

    const saveVehiclesToBackend = async (newVehicles) => {
        setIsLoading(true);
        try {
            const token = getToken();
            const response = await api.put('/auth/profile', { vehicles: newVehicles }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            saveAuth(token, response.data.user);
            setVehicles(response.data.user.vehicles || newVehicles);
            resetForm();
        } catch (error) {
            console.error(error);
            alert("Failed to save vehicle details.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = () => {
        if (!formData.name || !formData.regNumber) {
            alert("Name and Registration Number are required.");
            return;
        }

        let newVehicles = [...vehicles];
        if (editingId) {
            newVehicles = newVehicles.map(v => 
                (v._id === editingId || v.id === editingId) ? { ...v, ...formData } : v
            );
        } else {
            const newVehicle = {
                id: Date.now().toString(),
                ...formData,
                isDefault: vehicles.length === 0, // Auto default if first
                verified: false,
                image: 'https://images.unsplash.com/photo-1590362891991-f776e747a588?auto=format&fit=crop&q=80&w=400'
            };
            newVehicles.push(newVehicle);
        }

        saveVehiclesToBackend(newVehicles);
    };

    const handleSetDefault = (id) => {
        const newVehicles = vehicles.map(v => ({
            ...v,
            isDefault: (v._id === id || v.id === id)
        }));
        saveVehiclesToBackend(newVehicles);
    };

    const handleDelete = (id) => {
        if (window.confirm('Are you sure you want to delete this vehicle?')) {
            const newVehicles = vehicles.filter(v => v._id !== id && v.id !== id);
            
            // If we deleted the default vehicle and there are still vehicles left, make the first one default
            const hasDefault = newVehicles.some(v => v.isDefault);
            if (!hasDefault && newVehicles.length > 0) {
                newVehicles[0].isDefault = true;
            }
            
            saveVehiclesToBackend(newVehicles);
        }
    };

    return (
        <div className="max-w-6xl mx-auto">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8 flex items-center justify-between"
            >
                <div>
                    <h1 className="text-3xl font-heading font-bold text-primary mb-2">
                        My Vehicles
                    </h1>
                    <p className="text-gray-600">
                        Manage your registered vehicles
                    </p>
                </div>

                <button
                    onClick={() => { resetForm(); setShowAddModal(true); }}
                    className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl hover:bg-primary/90 transition-all shadow-lg"
                >
                    <Plus size={20} />
                    Add Vehicle
                </button>
            </motion.div>

            {/* Vehicle Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {vehicles.map((vehicle, index) => (
                    <motion.div
                        key={vehicle._id || vehicle.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ scale: 1.02 }}
                        className="bg-white rounded-2xl overflow-hidden shadow-lg border border-gray-100 relative"
                    >
                        {/* Default Badge */}
                        {vehicle.isDefault && (
                            <div className="absolute top-4 right-4 z-10 bg-green-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                                Default
                            </div>
                        )}

                        {/* Verification Badge */}
                        <div className={`absolute top-4 left-4 z-10 flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold shadow-lg ${vehicle.verified ? 'bg-blue-600 text-white' : 'bg-yellow-500 text-white'}`}>
                            {vehicle.verified ? (
                                <>
                                    <CheckCircle size={14} />
                                    Verified
                                </>
                            ) : (
                                <>
                                    <XCircle size={14} />
                                    Pending
                                </>
                            )}
                        </div>

                        {/* Vehicle Image */}
                        <div className="h-48 overflow-hidden">
                            <img
                                src={vehicle.image || 'https://images.unsplash.com/photo-1590362891991-f776e747a588?auto=format&fit=crop&q=80&w=400'}
                                alt={vehicle.name}
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent h-48"></div>
                        </div>

                        {/* Vehicle Info */}
                        <div className="p-6">
                            <div className="flex items-start justify-between mb-4">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-800 mb-1">
                                        {vehicle.name}
                                    </h3>
                                    <p className="text-sm text-gray-500">{vehicle.type} • {vehicle.model}</p>
                                </div>
                                <Car size={24} className="text-primary" />
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-4">
                                <div className="bg-gray-50 rounded-lg p-3">
                                    <p className="text-xs text-gray-500 mb-1">Reg. Number</p>
                                    <p className="font-bold text-gray-800">{vehicle.regNumber}</p>
                                </div>
                                <div className="bg-gray-50 rounded-lg p-3">
                                    <p className="text-xs text-gray-500 mb-1">Color</p>
                                    <p className="font-bold text-gray-800">{vehicle.color}</p>
                                </div>
                                <div className="bg-gray-50 rounded-lg p-3">
                                    <p className="text-xs text-gray-500 mb-1">Seats</p>
                                    <p className="font-bold text-gray-800">{vehicle.seats}</p>
                                </div>
                                <div className="bg-gray-50 rounded-lg p-3">
                                    <p className="text-xs text-gray-500 mb-1">AC</p>
                                    <p className="font-bold text-gray-800">{vehicle.ac ? 'Yes' : 'No'}</p>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2">
                                {!vehicle.isDefault && (
                                    <button
                                        onClick={() => handleSetDefault(vehicle._id || vehicle.id)}
                                        className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-all text-sm font-medium"
                                    >
                                        Set as Default
                                    </button>
                                )}
                                <button 
                                    onClick={() => handleOpenEdit(vehicle)}
                                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all"
                                >
                                    <Edit2 size={16} />
                                </button>
                                <button
                                    onClick={() => handleDelete(vehicle._id || vehicle.id)}
                                    className="px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-all"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Empty State */}
            {vehicles.length === 0 && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-16 bg-white rounded-2xl shadow-lg mt-8"
                >
                    <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Car size={48} className="text-gray-400" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-700 mb-3">No Vehicles Added</h3>
                    <p className="text-gray-500 mb-6">Add your first vehicle to start offering rides</p>
                    <button
                        onClick={() => { resetForm(); setShowAddModal(true); }}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl hover:bg-primary/90 transition-all shadow-lg"
                    >
                        <Plus size={20} />
                        Add Vehicle
                    </button>
                </motion.div>
            )}

            {/* Add/Edit Vehicle Modal */}
            <AnimatePresence>
                {showAddModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="bg-white rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto"
                        >
                            <div className="p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
                                <h2 className="text-2xl font-bold text-gray-800">
                                    {editingId ? 'Edit Vehicle' : 'Add New Vehicle'}
                                </h2>
                                <button
                                    onClick={resetForm}
                                    className="p-2 hover:bg-gray-100 rounded-full transition-all"
                                >
                                    <X size={20} className="text-gray-500" />
                                </button>
                            </div>

                            <div className="p-6 space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle Name *</label>
                                        <input
                                            type="text"
                                            value={formData.name}
                                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                                            placeholder="e.g. Honda City"
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Registration *</label>
                                        <input
                                            type="text"
                                            value={formData.regNumber}
                                            onChange={(e) => setFormData({...formData, regNumber: e.target.value})}
                                            placeholder="e.g. MH02AB1234"
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent uppercase"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                                        <select
                                            value={formData.type}
                                            onChange={(e) => setFormData({...formData, type: e.target.value})}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                        >
                                            <option value="Sedan">Sedan</option>
                                            <option value="Hatchback">Hatchback</option>
                                            <option value="SUV">SUV</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Model Year</label>
                                        <input
                                            type="text"
                                            value={formData.model}
                                            onChange={(e) => setFormData({...formData, model: e.target.value})}
                                            placeholder="e.g. 2020"
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
                                        <input
                                            type="text"
                                            value={formData.color}
                                            onChange={(e) => setFormData({...formData, color: e.target.value})}
                                            placeholder="e.g. Silver"
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Seats</label>
                                        <input
                                            type="number"
                                            value={formData.seats}
                                            onChange={(e) => setFormData({...formData, seats: parseInt(e.target.value) || 4})}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                        />
                                    </div>
                                    <div className="col-span-2 flex items-center gap-2 mt-2">
                                        <input
                                            type="checkbox"
                                            id="ac"
                                            checked={formData.ac}
                                            onChange={(e) => setFormData({...formData, ac: e.target.checked})}
                                            className="w-4 h-4 text-primary focus:ring-primary border-gray-300 rounded"
                                        />
                                        <label htmlFor="ac" className="text-sm font-medium text-gray-700">AC Available</label>
                                    </div>
                                </div>
                            </div>

                            <div className="p-6 border-t border-gray-100 flex justify-end gap-3 sticky bottom-0 bg-white">
                                <button
                                    onClick={resetForm}
                                    className="px-6 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-xl transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSave}
                                    disabled={isLoading}
                                    className="px-6 py-2 bg-primary text-white font-medium rounded-xl hover:bg-primary/90 transition-all shadow-lg disabled:opacity-70"
                                >
                                    {isLoading ? 'Saving...' : 'Save Vehicle'}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default MyVehicle;
