import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Hero = () => {
    const images = [
        "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&q=80&w=1920", // Car interior driving (Passenger view)
        "https://images.unsplash.com/photo-1511919752917-f5542d103c66?auto=format&fit=crop&q=80&w=1920", // Highway driving/Traffic
        "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&q=80&w=1920", // Back seat view out window
    ];

    const typingPhrases = [
        "Your Daily Commute, Simplified",
        "Split the Cost, Share the Ride",
        "Smart Carpooling for Urban India",
        "Connect with Verified Co-Workers"
    ];

    const [currentImage, setCurrentImage] = useState(0);
    const [typingIndex, setTypingIndex] = useState(0);
    const [text, setText] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);

    // Background Image Loop - Increased to 10 seconds
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentImage((prev) => (prev + 1) % images.length);
        }, 10000);
        return () => clearInterval(timer);
    }, []);

    // Typing Effect Loop
    useEffect(() => {
        const currentPhrase = typingPhrases[typingIndex];
        const typeSpeed = isDeleting ? 50 : 100;

        const handleTyping = () => {
            if (!isDeleting && text === currentPhrase) {
                setTimeout(() => setIsDeleting(true), 2000); // Pause at end
            } else if (isDeleting && text === "") {
                setIsDeleting(false);
                setTypingIndex((prev) => (prev + 1) % typingPhrases.length);
            } else {
                const nextText = isDeleting
                    ? currentPhrase.substring(0, text.length - 1)
                    : currentPhrase.substring(0, text.length + 1);
                setText(nextText);
            }
        };

        const typingTimer = setTimeout(handleTyping, typeSpeed);
        return () => clearTimeout(typingTimer);
    }, [text, isDeleting, typingIndex]);

    return (
        <section id="home" className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden min-h-[100vh] flex items-center">
            {/* Background Slideshow */}
            <div className="absolute inset-0 z-0">
                {/* Removed mode='wait' to allow crossfading overlap */}
                <AnimatePresence>
                    <motion.div
                        key={currentImage}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 2.5 }} // Smooth 2.5s crossfade for entry
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url(${images[currentImage]})` }}
                    />
                    {/* Hack: Render the previous image behind the current one to prevent background bleed during fade */}
                    <div
                        className="absolute inset-0 bg-cover bg-center -z-10"
                        style={{ backgroundImage: `url(${images[(currentImage - 1 + images.length) % images.length]})` }}
                    />
                </AnimatePresence>
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-primary/90 via-primary/50 to-black/30 z-10"></div>
            </div>

            <div className="container mx-auto px-6 relative z-20 flex flex-col items-start max-w-5xl">
                <div className="max-w-4xl text-white">
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="text-accent font-bold tracking-[0.2em] mb-4 uppercase text-sm border-l-4 border-accent pl-4"
                    >
                        Smart Carpooling for India
                    </motion.p>

                    <h1 className="text-5xl md:text-7xl font-heading font-bold mb-8 leading-tight min-h-[180px] md:min-h-[auto] drop-shadow-2xl">
                        {text}
                        <span className="inline-block w-1.5 h-12 ml-2 bg-accent align-middle animate-pulse"></span>
                    </h1>

                    <motion.p
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 1, duration: 0.8 }}
                        className="text-xl md:text-2xl text-gray-100 mb-10 leading-relaxed max-w-2xl drop-shadow-lg font-light"
                    >
                        Join India's most trusted community carpooling platform. <br className="hidden md:block" />Affordable, safe, and sustainable travel for everyone.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1.5, duration: 0.5 }}
                        className="flex flex-col sm:flex-row gap-6"
                    >
                        <button className="px-10 py-4 bg-accent text-primary font-bold rounded-full hover:bg-white transition-all shadow-xl text-lg transform hover:-translate-y-1">
                            Find a Ride
                        </button>
                        <button className="px-10 py-4 bg-white/10 backdrop-blur-md border border-white/50 text-white font-bold rounded-full hover:bg-white hover:text-primary transition-all shadow-xl text-lg transform hover:-translate-y-1">
                            Offer a Ride
                        </button>
                    </motion.div>
                </div>
            </div>

            {/* Scroll indicator */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, y: [0, 10, 0] }}
                transition={{ delay: 3, duration: 2, repeat: Infinity }}
                className="absolute bottom-10 left-1/2 transform -translate-x-1/2 text-white/50 z-20"
            >
                <div className="w-[1px] h-16 bg-gradient-to-b from-white to-transparent mx-auto"></div>
                <span className="text-xs uppercase tracking-widest mt-2 block">Scroll</span>
            </motion.div>
        </section>
    );
};

export default Hero;
