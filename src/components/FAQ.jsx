import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const FAQItem = ({ question, answer }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="border border-gray-200 rounded-xl mb-4 bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            <button
                className="w-full px-6 py-5 text-left flex justify-between items-center bg-white hover:bg-gray-50 transition-colors"
                onClick={() => setIsOpen(!isOpen)}
            >
                <span className="font-bold text-primary text-sm md:text-lg font-heading">{question}</span>
                <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                >
                    <ChevronDown size={20} className="text-secondary" />
                </motion.div>
            </button>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        <div className="px-6 pb-6 pt-2 text-gray-600 text-base leading-relaxed border-t border-gray-100">
                            {answer}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const FAQ = () => {
    // ... faqs array remains same
    const faqs = [
        {
            question: "How does WayMate ensure passenger safety?",
            answer: "We verify every user through mobile verification and optional government ID checks. Our SOS feature and ride tracking provide real-time security during every journey."
        },
        {
            question: "What is the verification process for Drivers?",
            answer: "Drivers must submit their Driving License and Vehicle Registration documents, which are verified by our team before they can offer rides."
        },
        {
            question: "How are the costs shared between users?",
            answer: "Our system calculates a fair contribution based on distance and fuel costs. The amount is shown upfront before booking."
        },
        {
            question: "Can I choose who I ride with?",
            answer: "Yes, you can view the profiles and ratings of co-travelers before accepting a request or booking a ride."
        },
        {
            question: "Is my privacy protected on the platform?",
            answer: "Absolutely. We only share necessary details once a ride is confirmed. Your phone number is masked or kept private where possible."
        },
        {
            question: "What happens if a driver cancels the ride?",
            answer: "You are immediately notified and our system attempts to suggest alternative rides nearby. Full refunds are processed instantly for prepaid rides."
        },
        {
            question: "How do I pay for the ride?",
            answer: "WayMate supports a digital wallet system, UPI, and verified cash payments upon completion of the ride."
        },
        {
            question: "Are there any hidden service fees?",
            answer: "No, WayMate is transparent. A small platform fee is included in the shown price to maintain our services and community safety."
        }
    ];

    return (
        <section id="faq" className="py-24 bg-background">
            <div className="container mx-auto px-6 max-w-4xl">
                <div className="text-center mb-16">
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-3xl md:text-5xl font-heading font-bold text-primary mb-4 italic"
                    >
                        Frequently Asked Questions
                    </motion.h2>
                    <p className="text-gray-500 text-lg">Find answers to common questions about using WayMate</p>
                </div>

                <div>
                    {faqs.map((faq, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <FAQItem question={faq.question} answer={faq.answer} />
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default FAQ;
