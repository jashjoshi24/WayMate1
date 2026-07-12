import React from 'react';
import { motion } from 'framer-motion';

const Marquee = () => {
    const items = [
        { text: "Ride Together, Save Together", icon: "🚗" },
        { text: "Reduce Carbon Footprint", icon: "🌱" },
        { text: "Verified Users Only", icon: "🛡️" },
        { text: "Instant Matching", icon: "⚡" },
        { text: "Made for India", icon: "🇮🇳" },
        { text: "Save up to 70% on Travel Costs", icon: "💰" },
        { text: "Safe & Secure", icon: "🔒" },
        { text: "Community Driven", icon: "🤝" },
    ];

    // Split items for variety if needed, or just repeat same set
    const itemsRow1 = items.slice(0, 4);
    const itemsRow2 = items.slice(4, 8);

    const MarqueeRow = ({ items, direction = "left", speed = 40 }) => {
        return (
            <motion.div
                className="flex whitespace-nowrap items-center mb-6" // Added margin bottom
                animate={{ x: direction === "left" ? [0, -1500] : [-1500, 0] }}
                transition={{
                    repeat: Infinity,
                    ease: "linear",
                    duration: speed
                }}
            >
                {[...Array(6)].map((_, i) => (
                    <div key={i} className="flex items-center">
                        {items.map((item, index) => (
                            <div key={index} className="flex items-center mx-4">
                                <div className="flex items-center bg-white/10 backdrop-blur-sm border border-white/5 px-6 py-3 rounded-2xl shadow-lg hover:bg-white/20 transition-all duration-300 group hover:scale-105 cursor-default">
                                    <span className="text-2xl md:text-3xl mr-3 filter drop-shadow-icon group-hover:scale-110 transition-transform">{item.icon}</span>
                                    <span
                                        className="text-white text-lg md:text-xl font-heading font-bold tracking-tight whitespace-nowrap"
                                        style={{ textShadow: "0px 2px 4px rgba(0,0,0,0.3)" }}
                                    >
                                        {item.text}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                ))}
            </motion.div>
        )
    }

    return (
        <div className="bg-primary py-16 overflow-hidden relative border-y border-white/10 shadow-[inner_0_10px_50px_rgba(0,0,0,0.5)] z-30 flex flex-col justify-center">
            {/* Glossy Overlay */}
            <div className="absolute inset-0 bg-white/5 pointer-events-none"></div>

            {/* Vignette */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary via-transparent to-primary z-20 pointer-events-none w-32"></div>
            <div className="absolute right-0 top-0 bottom-0 bg-gradient-to-l from-primary via-transparent to-primary z-20 pointer-events-none w-32"></div>

            {/* Row 1 - Left */}
            <MarqueeRow items={items} direction="left" speed={45} />

            {/* Row 2 - Right */}
            <MarqueeRow items={[...items].reverse()} direction="right" speed={50} />

        </div>
    );
};

export default Marquee;
