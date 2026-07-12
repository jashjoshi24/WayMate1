import React from 'react';
import { motion } from 'framer-motion';
import { Car, MapPin, Clock, Star } from 'lucide-react';

const Dashboard = () => {
    return (
        <div className="min-h-screen bg-background">
            <div className="container mx-auto px-6 py-20">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center"
                >
                    <Car className="mx-auto text-primary mb-6" size={64} />
                    <h1 className="text-4xl font-heading font-bold text-primary mb-4">
                        Welcome to WayMate Dashboard
                    </h1>
                    <p className="text-gray-600 text-lg mb-8">
                        Your personalized dashboard is coming soon!
                    </p>

                    <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-12">
                        <div className="bg-white p-8 rounded-2xl shadow-lg">
                            <MapPin className="text-secondary mb-4" size={32} />
                            <h3 className="font-bold text-primary mb-2">Find Rides</h3>
                            <p className="text-gray-600 text-sm">Search for available rides near you</p>
                        </div>
                        <div className="bg-white p-8 rounded-2xl shadow-lg">
                            <Clock className="text-accent mb-4" size={32} />
                            <h3 className="font-bold text-primary mb-2">Your Trips</h3>
                            <p className="text-gray-600 text-sm">View your upcoming and past rides</p>
                        </div>
                        <div className="bg-white p-8 rounded-2xl shadow-lg">
                            <Star className="text-secondary mb-4" size={32} />
                            <h3 className="font-bold text-primary mb-2">Ratings</h3>
                            <p className="text-gray-600 text-sm">Check your driver/rider ratings</p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Dashboard;
