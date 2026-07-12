import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import AnimatedButton from '../components/AnimatedButton';
import axios from 'axios';
import { saveAuth } from '../utils/auth';

// Create an axios instance for API calls
const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    withCredentials: true
});

const Signup = () => {
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const handleMouseMove = (e) => {
            setMousePosition({
                x: (e.clientX / window.innerWidth - 0.5) * 20,
                y: (e.clientY / window.innerHeight - 0.5) * 20
            });
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    const handleGoogleSignup = () => {
        // Redirect to backend Google OAuth endpoint
        window.location.href = 'http://localhost:5000/auth/google';
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        setError(''); // Clear error when user types
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Real backend registration
            const response = await api.post('/auth/signup', {
                name: formData.name,
                email: formData.email,
                password: formData.password
            });

            const { token, user: newUser } = response.data;

            // Save JWT token + user to localStorage
            saveAuth(token, newUser);

            // Success - redirect to role selection
            console.log('Signup successful:', newUser);
            setTimeout(() => {
                window.location.href = '/role-select';
            }, 500);

        } catch (err) {
            // Extract error message from backend response if available
            const errorMessage = err.response?.data?.error || err.message || 'Signup failed';
            setError(errorMessage);
            console.error('Signup error:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background relative overflow-hidden font-sans text-gray-800">
            <Navbar />

            {/* Background Assets with Parallax */}
            <div className="absolute inset-0 z-0">
                <motion.div
                    className="absolute inset-0 bg-cover bg-center scale-110"
                    style={{
                        backgroundImage: "url('https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&q=80&w=1920')", // Car interior driving
                        x: mousePosition.x,
                        y: mousePosition.y
                    }}
                ></motion.div>
                {/* Animated Gradient Overlay */}
                <motion.div
                    className="absolute inset-0 z-10"
                    animate={{
                        background: [
                            'linear-gradient(135deg, rgba(53, 88, 114, 0.85) 0%, rgba(53, 88, 114, 0.75) 100%)',
                            'linear-gradient(225deg, rgba(53, 88, 114, 0.75) 0%, rgba(53, 88, 114, 0.85) 100%)',
                            'linear-gradient(135deg, rgba(53, 88, 114, 0.85) 0%, rgba(53, 88, 114, 0.75) 100%)'
                        ]
                    }}
                    transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                ></motion.div>
                {/* Floating Particles */}
                <div className="absolute top-20 left-20 w-32 h-32 bg-accent/20 rounded-full blur-3xl animate-pulse z-10"></div>
                <div className="absolute bottom-40 right-32 w-40 h-40 bg-secondary/20 rounded-full blur-3xl animate-pulse z-10" style={{ animationDelay: '1s' }}></div>
            </div>

            <div className="relative z-20 container mx-auto px-6 pt-32 pb-12 flex flex-col items-center justify-center min-h-screen">

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl relative overflow-hidden group"
                >
                    {/* Glossy Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none"></div>

                    <div className="text-center mb-10 relative z-10">
                        <h2 className="text-3xl font-heading font-bold text-white mb-2">Join WayMate</h2>
                        <p className="text-blue-100 font-light">Start saving money and the planet today.</p>
                    </div>

                    <div className="space-y-6 relative z-10">

                        {/* Error Message */}
                        {error && (
                            <div className="bg-red-500/20 border border-red-500/50 text-white px-4 py-3 rounded-xl text-sm">
                                {error}
                            </div>
                        )}

                        {/* Signup Form */}
                        <form className="space-y-4" onSubmit={handleSubmit}>
                            <div>
                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Full Name"
                                    required
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-accent/50 focus:bg-white/10 transition-all"
                                />
                            </div>
                            <div>
                                <input
                                    type="email"
                                    name="email"
                                    placeholder="Email Address"
                                    required
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-accent/50 focus:bg-white/10 transition-all"
                                />
                            </div>
                            <div>
                                <input
                                    type="password"
                                    name="password"
                                    placeholder="Create Password"
                                    required
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-accent/50 focus:bg-white/10 transition-all"
                                />
                            </div>

                            <AnimatedButton
                                text={loading ? "Creating Account..." : "Create Account"}
                                className="w-full py-2"
                                variant="primary"
                                disabled={loading}
                            />
                        </form>

                        <div className="relative flex py-2 items-center">
                            <div className="flex-grow border-t border-white/20"></div>
                            <span className="flex-shrink-0 mx-4 text-white/50 text-sm uppercase tracking-widest">Or</span>
                            <div className="flex-grow border-t border-white/20"></div>
                        </div>

                        {/* Continue with Google Button - Moved to Bottom */}
                        <button
                            onClick={handleGoogleSignup}
                            className="w-full bg-white text-gray-800 font-bold py-3 px-6 rounded-full flex items-center justify-center gap-3 hover:bg-gray-100 transition-all shadow-lg transform hover:-translate-y-0.5 group/btn"
                        >
                            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-6 h-6" />
                            <span className="tracking-wide">Continue with Google</span>
                        </button>

                        <div className="text-center mt-6">
                            <p className="text-white text-sm font-medium drop-shadow-md">
                                Already have an account?{' '}
                                <Link to="/login" className="text-accent hover:text-white transition-colors font-bold underline decoration-2 underline-offset-4">
                                    Sign In
                                </Link>
                            </p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Signup;
