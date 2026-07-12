import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const AnimatedButton = ({
    text,
    to,
    onClick,
    className = "",
    variant = "primary", // primary, outline, glass
    size = "normal" // normal, small
}) => {
    const [isAnimating, setIsAnimating] = useState(false);
    const navigate = useNavigate();

    const handleClick = (e) => {
        if (onClick) onClick(e);

        setIsAnimating(true);
        setTimeout(() => {
            setIsAnimating(false);
            if (to) navigate(to);
        }, 2000);
    };

    const baseStyles = "relative overflow-hidden rounded-full font-bold transition-all shadow-xl transform hover:-translate-y-1 block text-center cursor-pointer whitespace-nowrap";

    const variants = {
        primary: "bg-accent text-primary hover:bg-white border-2 border-transparent",
        outline: "bg-transparent border-2 border-white/30 text-white hover:bg-white/10 backdrop-blur-sm",
        glass: "bg-white/10 border border-white/30 text-white hover:bg-white/20 backdrop-blur-md"
    };

    const sizeStyles = {
        normal: "text-lg",
        small: "text-sm"
    };

    const innerPadding = size === "small" ? "px-5 py-1.5" : "px-8 py-3";

    return (
        <button
            onClick={handleClick}
            className={`${baseStyles} ${variants[variant]} ${sizeStyles[size]} ${className}`}
        >
            <span className={`relative z-20 block ${innerPadding}`}>{text}</span>

            {/* Car Animation Layer */}
            <AnimatePresence>
                {isAnimating && (
                    <motion.div
                        initial={{ x: "-100%" }}
                        animate={{ x: "100%" }}
                        exit={{ x: "100%" }}
                        transition={{ duration: 1.5, ease: "easeInOut" }}
                        className="absolute top-0 left-0 w-full h-full bg-white z-30 flex items-center justify-center pointer-events-none"
                    >
                        <span className="text-2xl transform scale-x-[-1]">🚗💨</span> {/* Flipped car to face right if needed, emoji usually faces left. Wait, car emoji faces left: 🚗. To go left-to-right efficiently, we might want to flip it? or just let it back up? Usually emojis face left. transform scale-x-[-1] flips it to face right. */}
                    </motion.div>
                )}
            </AnimatePresence>
        </button>
    );
};

export default AnimatedButton;
