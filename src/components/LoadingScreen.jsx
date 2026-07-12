import React from 'react';
import { motion } from 'framer-motion';

const LoadingScreen = () => {
    return (
        <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-background overflow-hidden px-4">

            <div className="relative w-full max-w-md h-32 flex items-end justify-center mb-8">
                {/* Road Line */}
                <div className="absolute bottom-0 w-full h-1 bg-gray-200 rounded-full overflow-hidden">
                    <motion.div
                        animate={{ x: ["-100%", "100%"] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                        className="w-1/2 h-full bg-secondary/50"
                    />
                </div>

                {/* Car Animation */}
                <motion.div
                    initial={{ x: -200, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="relative z-10 mb-1"
                >
                    <motion.div
                        animate={{ y: [0, -2, 0] }} // Suspension bounce
                        transition={{ duration: 0.4, repeat: Infinity, ease: "easeInOut" }}
                    >
                        {/* SVG Car Icon */}
                        <svg width="100" height="60" viewBox="0 0 100 60" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M15 35H85V45C85 47.7614 82.7614 50 80 50H20C17.2386 50 15 47.7614 15 45V35Z" fill="#1e3a8a" />
                            <path d="M25 35L35 15H65L75 35H25Z" fill="#3b82f6" fillOpacity="0.8" />
                            <circle cx="30" cy="45" r="8" fill="#333" stroke="#fff" strokeWidth="2" />
                            <circle cx="70" cy="45" r="8" fill="#333" stroke="#fff" strokeWidth="2" />
                            <path d="M15 35H85" stroke="#1e3a8a" strokeWidth="2" />
                        </svg>
                    </motion.div>

                    {/* Motion lines behind car */}
                    <motion.div
                        animate={{ opacity: [0, 1, 0], x: [-10, -30] }}
                        transition={{ duration: 0.5, repeat: Infinity }}
                        className="absolute top-1/2 left-0 w-8 h-1 bg-accent rounded-full -z-10"
                    />
                    <motion.div
                        animate={{ opacity: [0, 1, 0], x: [-10, -40] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: 0.1 }}
                        className="absolute top-1/4 left-2 w-6 h-1 bg-accent/70 rounded-full -z-10"
                    />
                </motion.div>
            </div>

            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-center"
            >
                <h2 className="text-3xl font-heading font-bold text-primary tracking-widest mb-2">
                    WayMate
                </h2>
                <motion.div
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-sm text-gray-500 uppercase tracking-widest font-medium"
                >
                    Finding your ride...
                </motion.div>
            </motion.div>
        </div>
    );
};

export default LoadingScreen;
