import React from 'react';
import { motion } from 'framer-motion';
import AnimatedButton from './AnimatedButton';

const CTA = () => {
    return (
        <section className="py-24 bg-background relative overflow-hidden">
            <div className="container mx-auto px-6">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ amount: 0.3 }}
                    className="relative rounded-[3rem] p-12 md:p-24 text-center overflow-hidden shadow-2xl group"
                >
                    {/* Background Image */}
                    <div
                        className="absolute inset-0 z-0 bg-cover bg-center transition-transform duration-[10s] ease-in-out transform scale-110 group-hover:scale-100"
                        style={{
                            backgroundImage: "url('https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&q=80&w=1920')",
                        }}
                    ></div>

                    {/* Dark Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-b from-primary/90 via-primary/80 to-primary/90 z-10"></div>

                    {/* Animated Particles */}
                    <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-accent opacity-20 rounded-full blur-3xl animate-pulse z-10"></div>
                    <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-secondary opacity-30 rounded-full blur-3xl animate-pulse z-10"></div>

                    <div className="relative z-20 max-w-4xl mx-auto flex flex-col items-center">
                        <h2 className="text-4xl md:text-6xl font-heading font-bold text-white mb-8 leading-tight italic drop-shadow-xl">
                            Ready to transform the way <br />you travel?
                        </h2>
                        <p className="text-blue-100 text-lg md:text-2xl mb-12 font-light tracking-wide max-w-2xl drop-shadow-md">
                            Join the WayMate community today. <br className="hidden md:block" />Save money, save the planet, and make new friends.
                        </p>

                        <div className="flex flex-col sm:flex-row justify-center gap-6 w-full max-w-md mx-auto sm:max-w-none">
                            <div className="w-full sm:w-auto">
                                <AnimatedButton
                                    text="Create an Account"
                                    to="/signup"
                                    variant="primary"
                                    className="w-full px-8 py-4 sm:px-12 sm:py-5"
                                />
                            </div>

                            <div className="w-full sm:w-auto">
                                <AnimatedButton
                                    text="Contact Support"
                                    to="#"
                                    variant="glass"
                                    className="w-full px-8 py-4 sm:px-12 sm:py-5"
                                />
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default CTA;
