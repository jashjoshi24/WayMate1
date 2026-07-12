import React from 'react';
import { motion } from 'framer-motion';

const Stats = () => {
    const stats = [
        { value: '50k+', label: 'Active Users', icon: '👥' },
        { value: '1.2M', label: 'Km Shared', icon: '🚗' },
        { value: '70%', label: 'CO₂ Saved', icon: '🌱' },
        { value: '1,214', label: 'Daily Rides', icon: '⭐' },
        { value: '15k+', label: 'Verified Routes', icon: '📍' },
    ];

    return (
        <section id="about" className="py-24 bg-background">
            <div className="container mx-auto px-6">
                <div className="flex flex-col lg:flex-row items-center gap-16">

                    {/* Text Content */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                        className="lg:w-1/2"
                    >
                        <h2 className="text-4xl md:text-5xl font-heading font-bold text-primary mb-6 italic">Why Choose WayMate?</h2>
                        <p className="text-gray-600 mb-6 leading-relaxed text-lg">
                            WayMate is revolutionizing urban mobility in India. We believe every empty seat in a car is an opportunity to reduce traffic, lower carbon emissions, and make new connections.
                        </p>
                        <p className="text-gray-600 mb-8 leading-relaxed text-lg">
                            Our platform pairs you with verified commuters creating your route, making daily travel cost-effective and stress-free. Whether it's your daily office commute or a weekend trip home, WayMate is your reliable travel companion.
                        </p>
                    </motion.div>

                    {/* Image/Visual Placeholder */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                        className="lg:w-1/2 relative"
                    >
                        <div className="bg-gray-200 rounded-3xl overflow-hidden shadow-2xl h-96 w-full flex items-center justify-center relative group">
                            <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1511919752917-f5542d103c66?auto=format&fit=crop&q=80&w=1000')" }}></div>
                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                            <div className="absolute bottom-6 left-6 text-white text-xl font-heading font-bold">Trusted by 50,000+ Indians</div>
                        </div>
                    </motion.div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 mt-24">
                    {stats.map((stat, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1, duration: 0.5 }}
                            whileHover={{ y: -10 }}
                            className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl transition-all text-center border-b-4 border-transparent hover:border-secondary group"
                        >
                            <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">{stat.icon}</div>
                            <h3 className="text-4xl font-bold font-heading text-primary mb-2">{stat.value}</h3>
                            <p className="text-sm text-gray-500 font-bold uppercase tracking-wider">{stat.label}</p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Stats;
