import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Quote, Star } from 'lucide-react';

const Testimonials = () => {
    const reviews = [
        {
            name: 'Rajesh Mehta',
            role: 'Daily Commuter, Mumbai',
            image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300',
            text: "WayMate has completely transformed my daily travel. Quick, convenient, and shares match my commute perfectly. Highly recommended for daily office goers.",
            stars: 5,
        },
        {
            name: 'Priya Sharma',
            role: 'Car Owner, Delhi',
            image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300',
            text: "Getting to save petrol costs helps huge! Driving with verified WayMate riders is affordable and feels safer for everyone involved.",
            stars: 5,
        },
        {
            name: 'Amit Patel',
            role: 'Weekend Traveler, Ahmedabad',
            image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=300', // Fixed Image
            text: "Little stress, perfect way. 2 meetings, 2 clients. My best choice ever. On time every time since finding WayMate on the web.",
            stars: 5,
        },
        {
            name: 'Sneha Reddy',
            role: 'Student, Bangalore',
            image: 'https://images.unsplash.com/photo-1589156280159-27698a70f29e?auto=format&fit=crop&q=80&w=300',
            text: "As a student, saving money is priority. WayMate helps me travel home on weekends safely and within my budget.",
            stars: 5,
        },
        {
            name: 'Vikram Singh',
            role: 'IT Professional, Hyderabad',
            image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=300',
            text: "Networking while commuting! I've met some amazing people from my industry. It's more than just a ride.",
            stars: 4,
        },
        {
            name: 'Anjali Gupta',
            role: 'Eco Activist, Pune',
            image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=300',
            text: "I love that I can contribute to reducing carbon emissions. The 'Green Miles' feature is a fantastic motivator!",
            stars: 5,
        }
    ];

    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % reviews.length);
        }, 6000);
        return () => clearInterval(timer);
    }, []);

    return (
        <section id="testimonials" className="py-24 bg-background overflow-hidden relative">
            <div className="container mx-auto px-6 relative z-10">
                <div className="text-center mb-16">
                    <h2 className="text-4xl md:text-5xl font-heading font-bold text-primary mb-4 italic">What Our Mates Say</h2>
                    <p className="text-gray-500 text-lg">Join thousands of happy riders across India</p>
                </div>

                <div className="max-w-5xl mx-auto relative min-h-[400px]">
                    <AnimatePresence mode='wait'>
                        <motion.div
                            key={currentIndex}
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 1.05, y: -20 }}
                            transition={{ duration: 0.5 }}
                            className="bg-white p-10 md:p-14 rounded-[2rem] shadow-xl border border-gray-100 flex flex-col md:flex-row items-center gap-10 relative overflow-hidden group"
                        >
                            {/* Decorative Blob */}
                            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-56 h-56 bg-secondary/10 rounded-full blur-3xl group-hover:bg-secondary/20 transition-colors"></div>

                            <div className="w-32 h-32 md:w-48 md:h-48 shrink-0 relative z-10">
                                <img
                                    src={reviews[currentIndex].image}
                                    alt={reviews[currentIndex].name}
                                    className="w-full h-full rounded-full object-cover border-4 border-white shadow-2xl"
                                />
                                <div className="absolute -bottom-2 -right-2 bg-accent text-primary text-xs font-bold px-3 py-1 rounded-full shadow-md flex items-center gap-1">
                                    <Star size={12} fill="currentColor" /> Verified Rider
                                </div>
                            </div>
                            <div className="flex-1 text-center md:text-left relative z-10">
                                <Quote size={48} className="text-primary/10 mb-4 mx-auto md:mx-0 absolute -top-6 -left-6 transform rotate-180" />
                                <p className="text-gray-700 mb-6 italic text-xl md:text-2xl leading-relaxed text-balance font-heading">"{reviews[currentIndex].text}"</p>
                                <div className="border-l-4 border-secondary pl-4">
                                    <h4 className="font-bold font-heading text-primary text-2xl">{reviews[currentIndex].name}</h4>
                                    <span className="text-sm text-secondary font-bold uppercase tracking-wide">{reviews[currentIndex].role}</span>
                                </div>
                                <div className="flex text-yellow-400 mt-4 justify-center md:justify-start gap-1">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} size={20} fill={i < reviews[currentIndex].stars ? "currentColor" : "none"} className={i < reviews[currentIndex].stars ? "text-yellow-400" : "text-gray-300"} />
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    {/* Dots */}
                    <div className="flex justify-center space-x-3 mt-12">
                        {reviews.map((_, index) => (
                            <button
                                key={index}
                                onClick={() => setCurrentIndex(index)}
                                className={`transition-all duration-300 rounded-full shadow-sm hover:scale-110 ${index === currentIndex ? 'bg-primary w-12 h-3' : 'bg-gray-300 w-3 h-3'
                                    }`}
                                aria-label={`Go to slide ${index + 1}`}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Testimonials;
