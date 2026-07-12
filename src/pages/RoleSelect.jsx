import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Car, Users } from 'lucide-react';
import Footer from '../components/Footer';
import { saveAuth, saveRole } from '../utils/auth';

const RoleSelect = () => {
    const navigate = useNavigate();
    const [selectedRole, setSelectedRole] = useState(null);
    const [isNavigating, setIsNavigating] = useState(false);


    // ── Capture Google OAuth token from URL ─────────────────────────────────────
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const token = params.get('token');

        if (token) {
            // Decode the JWT payload (no verification needed client-side — server already verified)
            try {
                const base64Payload = token.split('.')[1];
                const decoded = JSON.parse(atob(base64Payload));
                const user = {
                    id: decoded.id,
                    name: decoded.name,
                    email: decoded.email,
                    role: decoded.role
                };
                saveAuth(token, user);
                console.log('✅ Google auth token saved for:', user.email);
            } catch (err) {
                console.error('Failed to decode Google token:', err);
            }

            // Remove token from URL (clean up)
            const cleanUrl = window.location.pathname;
            window.history.replaceState({}, document.title, cleanUrl);
        }

        // Check for error param (e.g. Google auth failed)
        const error = params.get('error');
        if (error) {
            console.error('Auth error from Google:', error);
        }
    }, []);


    const roles = [
        {
            id: 'driver',
            title: 'I am a Driver',
            description: 'Offer rides to passengers and earn while you travel. Share your route and reduce commuting costs.',
            image: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&q=80&w=800',
            icon: Car
        },
        {
            id: 'rider',
            title: 'I am a Rider',
            description: 'Find comfortable rides and reach your destination safely. Explore affordable and sustainable travel.',
            image: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&q=80&w=800',
            icon: Users
        }
    ];

    const handleContinue = (roleId) => {
        console.log('Role selected:', roleId);
        setSelectedRole(roleId);
        setIsNavigating(true);
        
        // Save the chosen role to localStorage so dashboards can use it
        saveRole(roleId);

        // Use window.location.href for guaranteed navigation (full reload bypasses SPA routing issues)
        setTimeout(() => {
            if (roleId === 'driver') {
                window.location.href = '/driver';
            } else {
                window.location.href = '/rider';
            }
        }, 300); // Short delay to show selected state feedback
    };

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <div className="flex-grow">
                <div className="container mx-auto px-6 py-20">
                    {/* Simple Logo Header */}
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-16"
                    >
                        <h1 className="text-4xl font-heading font-bold italic">
                            <span className="text-primary">Way</span>
                            <span className="text-secondary">Mate</span>
                        </h1>
                    </motion.div>

                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-center mb-12"
                    >
                        <h2 className="text-4xl md:text-5xl font-heading font-bold text-primary mb-4">
                            How would you like to continue?
                        </h2>
                        <p className="text-gray-500 text-lg">
                            You can switch roles anytime later
                        </p>
                    </motion.div>

                    {/* Role Cards */}
                    <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                        {roles.map((role, index) => (
                            <motion.div
                                key={role.id}
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 + index * 0.1 }}
                                whileHover={{ y: -10, scale: 1.02 }}
                                className="group relative bg-white rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all cursor-pointer border-b-4 border-transparent hover:border-secondary"
                                onClick={() => handleContinue(role.id)}
                            >
                                {/* Image */}
                                <div className="relative h-64 overflow-hidden">
                                    <motion.div
                                        className="absolute inset-0 bg-cover bg-center"
                                        style={{ backgroundImage: `url(${role.image})` }}
                                        whileHover={{ scale: 1.1 }}
                                        transition={{ duration: 0.6 }}
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-primary/60 to-transparent"></div>

                                    {/* Icon Badge */}
                                    <div className="absolute top-6 right-6 w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                                        <role.icon className="text-primary" size={32} />
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-8">
                                    <h3 className="text-2xl font-heading font-bold text-primary mb-3">
                                        {role.title}
                                    </h3>
                                    <p className="text-gray-600 mb-6 leading-relaxed">
                                        {role.description}
                                    </p>

                                    {/* CTA Button */}
                                    <motion.button
                                        whileHover={{ x: 5 }}
                                        disabled={isNavigating}
                                        className="flex items-center gap-2 text-primary font-bold uppercase text-sm tracking-wider group-hover:gap-4 transition-all disabled:opacity-50"
                                    >
                                        {isNavigating && selectedRole === role.id ? (
                                            <div className="flex items-center gap-2">
                                                <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary/30 border-t-primary"></div>
                                                Processing...
                                            </div>
                                        ) : (
                                            <>
                                                Continue as {role.id}
                                                <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                                            </>
                                        )}
                                    </motion.button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Footer */}
            <Footer />
        </div>
    );
};

export default RoleSelect;

