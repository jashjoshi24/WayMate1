import React from 'react';
import { motion } from 'framer-motion';

const Steps = () => {
    const steps = [
        { number: 1, title: 'Sign up/Login', desc: 'Create a profile as a rider or complete verification.' },
        { number: 2, title: 'Create/Search', desc: 'Offer a ride to save fuel or search for a ride.' },
        { number: 3, title: 'Match/Share', desc: 'Connect with verified members and share your journey.' },
        { number: 4, title: 'Travel Safely', desc: 'Meet your mate, enjoy the ride, and rate both securely.' },
    ];

    return (
        <section id="how-it-works" className="py-24 bg-background relative overflow-hidden">
            <div className="container mx-auto px-6 relative z-10">
                <div className="text-center mb-20">
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-3xl md:text-4xl font-heading font-bold text-primary mb-4"
                    >
                        Simple Steps to Your First Ride
                    </motion.h2>
                    <p className="text-gray-500">Four simple steps to start your shared journey today</p>
                </div>

                <div className="relative">
                    {/* Connector Line (Desktop) */}
                    <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-gray-200 -translate-y-1/2 z-0"></div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
                        {steps.map((step, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.2 }}
                                className="relative z-10 flex flex-col items-center text-center group"
                            >
                                <div className="w-14 h-14 rounded-full bg-secondary text-white font-bold text-xl flex items-center justify-center mb-6 shadow-lg shadow-secondary/30 transition-transform group-hover:scale-110">
                                    {step.number}
                                </div>
                                <h3 className="text-lg font-bold text-primary mb-2">{step.title}</h3>
                                <p className="text-sm text-gray-500 max-w-xs">{step.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Steps;
