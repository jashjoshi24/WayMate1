import React, { useState } from 'react';
import { Facebook, Twitter, Instagram, Linkedin, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Footer = () => {
    const [email, setEmail] = useState('');
    const [showSuccess, setShowSuccess] = useState(false);

    const handleNewsletterSubmit = (e) => {
        e.preventDefault();
        if (email) {
            setShowSuccess(true);
            setEmail('');
            setTimeout(() => setShowSuccess(false), 3000);
        }
    };

    return (
        <footer className="bg-white pt-20 pb-10 border-t border-gray-100 relative">
            {/* Success Popup */}
            <AnimatePresence>
                {showSuccess && (
                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -50 }}
                        className="fixed bottom-8 right-8 z-50 bg-white rounded-2xl shadow-2xl p-6 border-2 border-accent max-w-sm"
                    >
                        <div className="flex items-center gap-4">
                            {/* Car Animation */}
                            <motion.div
                                animate={{ x: [0, 100, 0] }}
                                transition={{ duration: 2, repeat: 0 }}
                                className="text-4xl"
                            >
                                🚗
                            </motion.div>
                            <div>
                                <h4 className="font-bold text-primary text-lg">Subscribed! 🎉</h4>
                                <p className="text-gray-600 text-sm">You're now part of the WayMate family!</p>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="container mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">

                    {/* Brand */}
                    <div>
                        <h3 className="text-2xl font-bold font-heading text-primary mb-4">WayMate</h3>
                        <p className="text-gray-500 text-sm mb-6 leading-relaxed">
                            Making urban mobility sustainable, affordable, for everyone.
                        </p>
                        <div className="flex space-x-4">
                            <a href="#" className="text-gray-400 hover:text-secondary transition-colors"><Facebook size={20} /></a>
                            <a href="#" className="text-gray-400 hover:text-secondary transition-colors"><Twitter size={20} /></a>
                            <a href="#" className="text-gray-400 hover:text-secondary transition-colors"><Instagram size={20} /></a>
                            <a href="#" className="text-gray-400 hover:text-secondary transition-colors"><Linkedin size={20} /></a>
                        </div>
                    </div>

                    {/* Company */}
                    <div>
                        <h4 className="font-bold text-primary mb-6">Company</h4>
                        <ul className="space-y-3 text-sm text-gray-500">
                            <li><a href="#" className="hover:text-secondary transition-colors">About Us</a></li>
                            <li><a href="#" className="hover:text-secondary transition-colors">Careers</a></li>
                            <li><a href="#" className="hover:text-secondary transition-colors">Press</a></li>
                            <li><a href="#" className="hover:text-secondary transition-colors">Blog</a></li>
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h4 className="font-bold text-primary mb-6">Support</h4>
                        <ul className="space-y-3 text-sm text-gray-500">
                            <li><a href="#" className="hover:text-secondary transition-colors">Help Center</a></li>
                            <li><a href="#" className="hover:text-secondary transition-colors">Safety Guidelines</a></li>
                            <li><a href="#" className="hover:text-secondary transition-colors">Terms of Service</a></li>
                            <li><a href="#" className="hover:text-secondary transition-colors">Privacy Policy</a></li>
                        </ul>
                    </div>

                    {/* Newsletter */}
                    <div>
                        <h4 className="font-bold text-primary mb-6">Newsletter</h4>
                        <p className="text-gray-500 text-sm mb-4">Subscribe for our latest safety updates and features.</p>
                        <form onSubmit={handleNewsletterSubmit} className="flex bg-gray-50 rounded-lg p-1 border border-gray-200 focus-within:border-secondary transition-colors">
                            <input
                                type="email"
                                placeholder="Email address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="bg-transparent px-3 py-2 text-sm w-full focus:outline-none text-gray-700"
                            />
                            <button type="submit" className="bg-secondary text-white p-2 rounded-md hover:bg-primary transition-colors">
                                <Send size={16} />
                            </button>
                        </form>
                    </div>
                </div>

                <div className="border-t border-gray-100 pt-8 flex flex-col md:flex-row justify-between items-center bg-white">
                    <p className="text-xs text-gray-400 mb-4 md:mb-0">© 2026 WayMate Inc. All rights reserved.</p>
                    <div className="flex space-x-6">
                        <a href="#" className="text-xs text-gray-400 hover:text-gray-600">Privacy</a>
                        <a href="#" className="text-xs text-gray-400 hover:text-gray-600">Terms</a>
                        <a href="#" className="text-xs text-gray-400 hover:text-gray-600">Sitemap</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
