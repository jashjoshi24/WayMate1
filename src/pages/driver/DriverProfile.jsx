import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    User,
    Mail,
    Phone,
    MapPin,
    Calendar,
    Upload,
    CheckCircle,
    AlertCircle,
    CreditCard,
    Shield,
    Edit2,
    Camera,
    Save,
    X as XIcon,
    Loader2
} from 'lucide-react';
import { getUser, getToken, saveAuth } from '../../utils/auth';
import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    withCredentials: true
});

const DriverProfile = () => {
    const user = getUser();
    const licenseStatus = user?.license?.status || 'not-uploaded';

    // Profile Edit State
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [profileReady, setProfileReady] = useState(false);
    const [profileData, setProfileData] = useState({
        phone: user?.phone || '',
        gender: user?.gender || '',
        dob: user?.dob ? new Date(user.dob).toISOString().split('T')[0] : ''
    });

    // Bank Edit State
    const [isBankEditing, setIsBankEditing] = useState(false);
    const [bankData, setBankData] = useState({
        accountNumber: user?.bank?.accountNumber || '',
        ifsc: user?.bank?.ifsc || ''
    });

    // License Data State
    const [licenseData, setLicenseData] = useState({
        number: user?.license?.number || '',
        expiryDate: user?.license?.expiryDate ? new Date(user.license.expiryDate).toISOString().split('T')[0] : ''
    });

    useEffect(() => {
        const load = async () => {
            try {
                const token = getToken();
                if (!token) {
                    setProfileReady(true);
                    return;
                }
                const { data } = await api.get('/auth/me', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const u = data.user;
                if (!u) {
                    setProfileReady(true);
                    return;
                }
                setProfileData({
                    phone: u.phone || '',
                    gender: u.gender || '',
                    dob: u.dob ? new Date(u.dob).toISOString().split('T')[0] : ''
                });
                setBankData({
                    accountNumber: u.bank?.accountNumber || '',
                    ifsc: u.bank?.ifsc || ''
                });
                setLicenseData({
                    number: u.license?.number || '',
                    expiryDate: u.license?.expiryDate ? new Date(u.license.expiryDate).toISOString().split('T')[0] : ''
                });
                saveAuth(token, {
                    id: u._id,
                    name: u.name,
                    email: u.email,
                    role: u.role,
                    phone: u.phone,
                    gender: u.gender,
                    dob: u.dob,
                    license: u.license,
                    bank: u.bank,
                    vehicles: u.vehicles
                });
            } catch (e) {
                console.error('Profile load failed', e);
            } finally {
                setProfileReady(true);
            }
        };
        load();
    }, []);

    const handleProfileChange = (e) => {
        setProfileData({ ...profileData, [e.target.name]: e.target.value });
    };

    const handleBankChange = (e) => {
        setBankData({ ...bankData, [e.target.name]: e.target.value });
    };

    const handleLicenseChange = (e) => {
        setLicenseData({ ...licenseData, [e.target.name]: e.target.value });
    };

    const handleSaveProfile = async () => {
        setIsLoading(true);
        try {
            const token = getToken();
            const response = await api.put('/auth/profile', profileData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            saveAuth(token, response.data.user);
            setIsEditing(false);
        } catch (error) {
            console.error("Failed to update profile", error);
            alert("Failed to save profile. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSaveBank = async () => {
        setIsLoading(true);
        try {
            const token = getToken();
            const response = await api.put('/auth/profile', { bank: bankData }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            saveAuth(token, response.data.user);
            setIsBankEditing(false);
        } catch (error) {
            console.error("Failed to update bank details", error);
            alert("Failed to save bank details. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmitLicense = async () => {
        if (!licenseData.number || !licenseData.expiryDate) {
            alert("Please fill all required license fields.");
            return;
        }
        setIsLoading(true);
        try {
            const token = getToken();
            // submit license details and set status to pending
            const response = await api.put('/auth/profile', { 
                license: { ...licenseData, status: 'pending' } 
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            saveAuth(token, response.data.user);
        } catch (error) {
            console.error("Failed to submit license for verification", error);
            alert("Failed to submit license details. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    // Get initials from user name (e.g. "John Doe" -> "JD")
    const getInitials = (name) => {
        if (!name) return 'U';
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    };

    if (!profileReady) {
        return (
            <div className="max-w-6xl mx-auto py-20 flex justify-center">
                <Loader2 className="animate-spin text-primary w-10 h-10" />
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <h1 className="text-3xl font-heading font-bold text-primary mb-2">
                    Driver Profile
                </h1>
                <p className="text-gray-600">
                    Manage your profile and verification details
                </p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Profile Info */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Personal Information */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-white rounded-2xl p-6 shadow-lg"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-heading font-bold text-primary">
                                Personal Information
                            </h2>
                            <button 
                                onClick={() => setIsEditing(!isEditing)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${isEditing ? 'text-red-500 hover:bg-red-50' : 'text-primary hover:bg-primary/10'}`}
                            >
                                {isEditing ? (
                                    <>
                                        <XIcon size={16} />
                                        Cancel
                                    </>
                                ) : (
                                    <>
                                        <Edit2 size={16} />
                                        Edit
                                    </>
                                )}
                            </button>
                        </div>

                        <div className="flex items-start gap-6 mb-6">
                            <div className="relative">
                                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-3xl font-bold">
                                    {getInitials(user?.name)}
                                </div>
                                <button className="absolute bottom-0 right-0 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-100 transition-all">
                                    <Camera size={16} className="text-primary" />
                                </button>
                            </div>

                            <div className="flex-1">
                                <h3 className="text-2xl font-bold text-gray-800 mb-1">{user?.name || 'Driver User'}</h3>
                                <p className="text-gray-500 mb-4">Driver since Full 2024</p>
                                <div className="flex items-center gap-2">
                                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                                        Active Driver
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                <Mail size={20} className="text-primary" />
                                <div className="w-full">
                                    <p className="text-xs text-gray-500 mb-1">Email</p>
                                    <p className="font-medium text-gray-800 break-all">{user?.email || 'Not provided'}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                <Phone size={20} className="text-primary" />
                                <div className="w-full">
                                    <p className="text-xs text-gray-500 mb-1">Phone</p>
                                    {isEditing ? (
                                        <input 
                                            type="tel" 
                                            name="phone"
                                            value={profileData.phone}
                                            onChange={handleProfileChange}
                                            className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-primary"
                                            placeholder="+91 98765 43210"
                                        />
                                    ) : (
                                        <p className="font-medium text-gray-800">{user?.phone || 'Not provided'}</p>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                <User size={20} className="text-primary" />
                                <div className="w-full">
                                    <p className="text-xs text-gray-500 mb-1">Gender</p>
                                    {isEditing ? (
                                        <select 
                                            name="gender"
                                            value={profileData.gender}
                                            onChange={handleProfileChange}
                                            className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-primary"
                                        >
                                            <option value="">Select Gender</option>
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    ) : (
                                        <p className="font-medium text-gray-800">{user?.gender || 'Not provided'}</p>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                <Calendar size={20} className="text-primary" />
                                <div className="w-full">
                                    <p className="text-xs text-gray-500 mb-1">Date of Birth</p>
                                    {isEditing ? (
                                        <input 
                                            type="date"
                                            name="dob"
                                            value={profileData.dob}
                                            onChange={handleProfileChange}
                                            className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-primary"
                                        />
                                    ) : (
                                        <p className="font-medium text-gray-800">
                                            {user?.dob ? new Date(user.dob).toLocaleDateString() : 'Not provided'}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Save Button */}
                        {isEditing && (
                            <div className="mt-6 flex justify-end">
                                <button 
                                    onClick={handleSaveProfile}
                                    disabled={isLoading}
                                    className="flex items-center gap-2 px-6 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-all disabled:opacity-70 shadow-lg"
                                >
                                    <Save size={18} />
                                    {isLoading ? 'Saving...' : 'Save Profile'}
                                </button>
                            </div>
                        )}
                    </motion.div>

                    {/* License Verification */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-white rounded-2xl p-6 shadow-lg"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <Shield size={24} className="text-primary" />
                                <h2 className="text-xl font-heading font-bold text-primary">
                                    License Verification
                                </h2>
                            </div>

                            {licenseStatus === 'verified' && (
                                <span className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-bold">
                                    <CheckCircle size={16} />
                                    Verified
                                </span>
                            )}
                            {licenseStatus === 'pending' && (
                                <span className="flex items-center gap-2 px-4 py-2 bg-yellow-100 text-yellow-700 rounded-full text-sm font-bold">
                                    <AlertCircle size={16} />
                                    Pending Review
                                </span>
                            )}
                        </div>

                        {licenseStatus === 'verified' ? (
                            <div className="space-y-4">
                                <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
                                    <p className="text-green-800 font-medium mb-1">✅ Your license has been verified!</p>
                                    <p className="text-sm text-green-700">You can now offer rides to passengers</p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-3 bg-gray-50 rounded-lg">
                                        <p className="text-xs text-gray-500 mb-1">License Number</p>
                                        <p className="font-bold text-gray-800">{user?.license?.number}</p>
                                    </div>
                                    <div className="p-3 bg-gray-50 rounded-lg">
                                        <p className="text-xs text-gray-500 mb-1">Expiry Date</p>
                                        <p className="font-bold text-gray-800">
                                            {new Date(user?.license?.expiryDate).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ) : licenseStatus === 'pending' ? (
                            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
                                <p className="text-yellow-800 font-medium mb-1">⏳ Verification in Progress</p>
                                <p className="text-sm text-yellow-700">
                                    Your license is being reviewed. This usually takes 24-48 hours.
                                </p>
                            </div>
                        ) : (
                            <div>
                                <div className="p-4 bg-red-50 border border-red-200 rounded-xl mb-4">
                                    <p className="text-red-800 font-medium mb-1">⚠️ License Verification Required</p>
                                    <p className="text-sm text-red-700">
                                        You must verify your driving license before offering rides
                                    </p>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            License Number *
                                        </label>
                                        <input
                                            type="text"
                                            name="number"
                                            value={licenseData.number}
                                            onChange={handleLicenseChange}
                                            placeholder="MH0220230012345"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Expiry Date *
                                        </label>
                                        <input
                                            type="date"
                                            name="expiryDate"
                                            value={licenseData.expiryDate}
                                            onChange={handleLicenseChange}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Upload License (Front & Back) *
                                        </label>
                                        <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-primary transition-all cursor-pointer">
                                            <Upload size={32} className="mx-auto text-gray-400 mb-2" />
                                            <p className="text-sm text-gray-600 mb-1">Click to upload or drag and drop</p>
                                            <p className="text-xs text-gray-400">PNG, JPG up to 5MB (Upload backend pending)</p>
                                        </div>
                                    </div>

                                    <button 
                                        onClick={handleSubmitLicense}
                                        disabled={isLoading}
                                        className="w-full py-3 bg-primary text-white rounded-xl hover:bg-primary/90 transition-all font-medium shadow-lg disabled:opacity-70"
                                    >
                                        {isLoading ? 'Submitting...' : 'Submit for Verification'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </motion.div>

                    {/* Bank Details */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="bg-white rounded-2xl p-6 shadow-lg"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <CreditCard size={24} className="text-primary" />
                                <h2 className="text-xl font-heading font-bold text-primary">
                                    Bank Details
                                </h2>
                            </div>
                            <button 
                                onClick={() => setIsBankEditing(!isBankEditing)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${isBankEditing ? 'text-red-500 hover:bg-red-50' : 'text-primary hover:bg-primary/10'}`}
                            >
                                {isBankEditing ? (
                                    <>
                                        <XIcon size={16} />
                                        Cancel
                                    </>
                                ) : (
                                    <>
                                        <Edit2 size={16} />
                                        Edit
                                    </>
                                )}
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div className="p-3 bg-gray-50 rounded-lg">
                                <p className="text-xs text-gray-500 mb-1">Account Number</p>
                                {isBankEditing ? (
                                    <input 
                                        type="text" 
                                        name="accountNumber"
                                        value={bankData.accountNumber}
                                        onChange={handleBankChange}
                                        className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-primary mt-1"
                                        placeholder="1234567890"
                                    />
                                ) : (
                                    <p className="font-bold text-gray-800">{user?.bank?.accountNumber ? `**** **** ${user.bank.accountNumber.slice(-4)}` : 'Not provided'}</p>
                                )}
                            </div>
                            <div className="p-3 bg-gray-50 rounded-lg">
                                <p className="text-xs text-gray-500 mb-1">IFSC Code</p>
                                {isBankEditing ? (
                                    <input 
                                        type="text" 
                                        name="ifsc"
                                        value={bankData.ifsc}
                                        onChange={handleBankChange}
                                        className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-primary mt-1"
                                        placeholder="HDFC0001234"
                                    />
                                ) : (
                                    <p className="font-bold text-gray-800">{user?.bank?.ifsc || 'Not provided'}</p>
                                )}
                            </div>
                            <div className="p-3 bg-gray-50 rounded-lg">
                                <p className="text-xs text-gray-500 mb-1">Account Holder</p>
                                <p className="font-bold text-gray-800">{user?.name || 'Account Holder'}</p>
                            </div>
                        </div>

                        {/* Save Bank Button */}
                        {isBankEditing && (
                            <div className="mt-6 flex justify-end">
                                <button 
                                    onClick={handleSaveBank}
                                    disabled={isLoading}
                                    className="flex items-center gap-2 px-6 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-all disabled:opacity-70 shadow-lg"
                                >
                                    <Save size={18} />
                                    {isLoading ? 'Saving...' : 'Save Bank Details'}
                                </button>
                            </div>
                        )}
                    </motion.div>
                </div>

                {/* Right Column - Stats & Settings */}
                <div className="space-y-6">
                    {/* Driver Stats */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="bg-gradient-to-br from-primary to-secondary text-white rounded-2xl p-6 shadow-lg"
                    >
                        <h3 className="font-heading font-bold text-lg mb-4">Your Stats</h3>
                        <div className="space-y-4">
                            <div>
                                <p className="text-white/80 text-sm mb-1">Total Rides</p>
                                <p className="text-3xl font-bold">47</p>
                            </div>
                            <div>
                                <p className="text-white/80 text-sm mb-1">Rating</p>
                                <p className="text-3xl font-bold">4.8 ⭐</p>
                            </div>
                            <div>
                                <p className="text-white/80 text-sm mb-1">Earnings</p>
                                <p className="text-3xl font-bold">₹12,450</p>
                            </div>
                        </div>
                    </motion.div>

                    {/* Quick Actions */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="bg-white rounded-2xl p-6 shadow-lg"
                    >
                        <h3 className="font-heading font-bold text-lg text-primary mb-4">Settings</h3>
                        <div className="space-y-3">
                            <button className="w-full text-left px-4 py-3 hover:bg-gray-50 rounded-lg transition-all">
                                Notification Preferences
                            </button>
                            <button className="w-full text-left px-4 py-3 hover:bg-gray-50 rounded-lg transition-all">
                                Privacy Settings
                            </button>
                            <button className="w-full text-left px-4 py-3 hover:bg-gray-50 rounded-lg transition-all">
                                Change Password
                            </button>
                            <button className="w-full text-left px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-all">
                                Delete Account
                            </button>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default DriverProfile;
