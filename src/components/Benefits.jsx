import React from 'react';
import { Wallet, Leaf, Shield, Users, Clock, Star } from 'lucide-react';
import { motion } from 'framer-motion';

const Benefits = () => {
    const benefits = [
        {
            icon: <Wallet size={32} className="text-secondary" />,
            title: 'Cost Efficiency',
            description: 'Split petrol and toll costs with fellow travelers. Save significantly on your daily office commutes.'
        },
        {
            icon: <Leaf size={32} className="text-secondary" />,
            title: 'Eco Friendly',
            description: 'Contributing to a greener India. Fewer cars on the road means less pollution and reduced traffic congestion.'
        },
        {
            icon: <Shield size={32} className="text-secondary" />,
            title: 'Secure Community',
            description: 'Safety first. All our verified drivers and riders undergo strict background validation for all members.'
        },
        {
            icon: <Users size={32} className="text-secondary" />,
            title: 'Smart Matching',
            description: 'Our AI-driven algorithm finds the best and quickest path to connect your route and work schedule.'
        },
        {
            icon: <Clock size={32} className="text-secondary" />,
            title: 'Real Time Updates',
            description: 'Live tracking and instant notifications keep you informed about your ride\'s status and arrival.'
        },
        {
            icon: <Star size={32} className="text-secondary" />,
            title: 'Trust & Ratings',
            description: 'A transparent two-way rating system ensures highest standards and mutual respect in our community.'
        }
    ];

    return (
        <section id="features" className="py-24 bg-white">
            <div className="container mx-auto px-6">
                <div className="text-center mb-16">
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-3xl md:text-4xl font-heading font-bold text-primary mb-4"
                    >
                        Discover the Benefits of WayMate
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="text-gray-500 max-w-2xl mx-auto"
                    >
                        The smartest way to commute across urban India.
                    </motion.p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {benefits.map((item, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            whileHover={{ y: -10 }}
                            className="bg-background p-8 rounded-2xl hover:shadow-xl transition-all border border-gray-50 group"
                        >
                            <div className="bg-white w-14 h-14 rounded-full flex items-center justify-center shadow-sm mb-6 group-hover:scale-110 transition-transform duration-300">
                                {item.icon}
                            </div>
                            <h3 className="text-xl font-bold text-primary mb-3">{item.title}</h3>
                            <p className="text-gray-600 leading-relaxed text-sm">{item.description}</p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Benefits;
