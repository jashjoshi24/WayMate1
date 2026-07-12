import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Phone, MapPin, Shield, Edit3, Save, Camera, Loader2 } from 'lucide-react';
import axios from 'axios';
import { getUser, getToken, saveAuth } from '../../utils/auth';

const API = 'http://localhost:5000/api';

function normalizeUser(u) {
    if (!u) return null;
    return {
        id: u._id || u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        phone: u.phone || '',
        gender: u.gender || '',
        dob: u.dob ? new Date(u.dob).toISOString().split('T')[0] : '',
        emergencyContact: u.emergencyContact || '',
        homeAddress: u.homeAddress || '',
        workAddress: u.workAddress || ''
    };
}

const RiderProfile = () => {
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [profile, setProfile] = useState({
        name: '',
        email: '',
        phone: '',
        gender: '',
        dob: '',
        emergencyContact: '',
        homeAddress: '',
        workAddress: ''
    });

    useEffect(() => {
        const load = async () => {
            try {
                const token = getToken();
                if (!token) {
                    const u = getUser();
                    if (u) {
                        setProfile((p) => ({
                            ...p,
                            name: u.name || '',
                            email: u.email || '',
                            phone: u.phone || ''
                        }));
                    }
                    setLoading(false);
                    return;
                }
                const { data } = await axios.get(`${API}/auth/me`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const n = normalizeUser(data.user);
                if (n) {
                    setProfile({
                        name: n.name || '',
                        email: n.email || '',
                        phone: n.phone,
                        gender: n.gender || '',
                        dob: n.dob,
                        emergencyContact: n.emergencyContact,
                        homeAddress: n.homeAddress,
                        workAddress: n.workAddress
                    });
                    saveAuth(token, { ...getUser(), ...n, id: n.id });
                }
            } catch (e) {
                console.error(e);
                const u = getUser();
                if (u) {
                    setProfile((p) => ({
                        ...p,
                        name: u.name || '',
                        email: u.email || '',
                        phone: u.phone || ''
                    }));
                }
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const handleChange = (e) => {
        setProfile({
            ...profile,
            [e.target.name]: e.target.value
        });
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const token = getToken();
            const { data } = await axios.put(
                `${API}/auth/profile`,
                {
                    name: profile.name,
                    phone: profile.phone,
                    gender: profile.gender || null,
                    dob: profile.dob || null,
                    emergencyContact: profile.emergencyContact,
                    homeAddress: profile.homeAddress,
                    workAddress: profile.workAddress
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            const n = normalizeUser(data.user);
            if (n) saveAuth(token, { ...getUser(), ...n, id: n.id });
            setIsEditing(false);
        } catch (e) {
            console.error(e);
            alert(e.response?.data?.error || 'Failed to save profile.');
        } finally {
            setSaving(false);
        }
    };

    const getInitials = (name) => {
        if (!name) return 'U';
        return name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .substring(0, 2)
            .toUpperCase();
    };

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto py-20 flex justify-center">
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto py-6 px-4">
            <motion.h1
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl font-bold text-gray-900 mb-8"
            >
                Rider Profile
            </motion.h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="md:col-span-1"
                >
                    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm text-center sticky top-24">
                        <div className="relative inline-block w-32 h-32 mb-4 group">
                            <div className="w-full h-full rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-4xl shadow-lg border-4 border-white">
                                {getInitials(profile.name)}
                            </div>
                            {isEditing && (
                                <button
                                    type="button"
                                    className="absolute bottom-0 right-0 p-2 bg-white rounded-full text-gray-700 shadow-md border border-gray-200 hover:bg-gray-50 transition-colors"
                                >
                                    <Camera size={16} />
                                </button>
                            )}
                        </div>
                        <h2 className="text-xl font-bold text-gray-900">{profile.name || 'Rider'}</h2>
                        <p className="text-gray-500 mb-4">{profile.email}</p>

                        <div className="flex items-center justify-center gap-2 text-sm text-green-600 bg-green-50 py-1.5 px-3 rounded-full mb-6 max-w-max mx-auto border border-green-100">
                            <Shield size={16} /> Verified Rider
                        </div>

                        {!isEditing && (
                            <button
                                type="button"
                                onClick={() => setIsEditing(true)}
                                className="w-full flex items-center justify-center gap-2 bg-gray-50 hover:bg-gray-100 text-gray-700 font-medium py-2.5 rounded-lg transition-colors border border-gray-200"
                            >
                                <Edit3 size={18} /> Edit Profile
                            </button>
                        )}
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="md:col-span-2 space-y-6"
                >
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                                <User className="text-primary" size={20} /> Personal Information
                            </h3>
                            {isEditing && (
                                <button
                                    type="button"
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="flex items-center gap-1 text-sm bg-primary text-white px-3 py-1.5 rounded hover:bg-primary/90 transition-colors disabled:opacity-60"
                                >
                                    {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}{' '}
                                    Save
                                </button>
                            )}
                        </div>
                        <div className="p-6">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={profile.name}
                                        onChange={handleChange}
                                        disabled={!isEditing}
                                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all disabled:bg-gray-50 disabled:text-gray-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Mail size={16} className="text-gray-400" />
                                        </div>
                                        <input
                                            type="email"
                                            name="email"
                                            value={profile.email}
                                            readOnly
                                            disabled
                                            className="w-full pl-10 p-2.5 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
                                        />
                                    </div>
                                    <p className="text-xs text-gray-400 mt-1">Email is tied to your account login.</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Phone size={16} className="text-gray-400" />
                                        </div>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={profile.phone}
                                            onChange={handleChange}
                                            disabled={!isEditing}
                                            className="w-full pl-10 p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all disabled:bg-gray-50 disabled:text-gray-500"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                                    <select
                                        name="gender"
                                        value={profile.gender || ''}
                                        onChange={handleChange}
                                        disabled={!isEditing}
                                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all disabled:bg-gray-50 disabled:text-gray-500 appearance-none"
                                    >
                                        <option value="">Select</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Date of birth</label>
                                    <input
                                        type="date"
                                        name="dob"
                                        value={profile.dob}
                                        onChange={handleChange}
                                        disabled={!isEditing}
                                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all disabled:bg-gray-50 disabled:text-gray-500"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                                <Shield className="text-primary" size={20} /> Safety & Contacts
                            </h3>
                        </div>
                        <div className="p-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Emergency Contact Number</label>
                                <p className="text-xs text-gray-500 mb-2">This number will be alerted if you trigger an SOS.</p>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Phone size={16} className="text-red-400" />
                                    </div>
                                    <input
                                        type="tel"
                                        name="emergencyContact"
                                        value={profile.emergencyContact}
                                        onChange={handleChange}
                                        disabled={!isEditing}
                                        className="w-full sm:w-1/2 pl-10 p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all disabled:bg-gray-50 disabled:text-gray-500"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                                <MapPin className="text-primary" size={20} /> Saved Locations
                            </h3>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Home Address</label>
                                <input
                                    type="text"
                                    name="homeAddress"
                                    value={profile.homeAddress}
                                    onChange={handleChange}
                                    disabled={!isEditing}
                                    placeholder="Enter home address"
                                    className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all disabled:bg-gray-50 disabled:text-gray-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Work Address</label>
                                <input
                                    type="text"
                                    name="workAddress"
                                    value={profile.workAddress}
                                    onChange={handleChange}
                                    disabled={!isEditing}
                                    placeholder="Enter work address"
                                    className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all disabled:bg-gray-50 disabled:text-gray-500"
                                />
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default RiderProfile;
