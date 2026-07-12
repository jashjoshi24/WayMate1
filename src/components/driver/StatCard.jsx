import React from 'react';
import { motion } from 'framer-motion';

const StatCard = ({
    title,
    value,
    icon: Icon,
    trend,
    color = 'primary',
    delay = 0
}) => {
    const colorClasses = {
        primary: 'from-primary to-primary/80',
        secondary: 'from-secondary to-secondary/80',
        accent: 'from-accent to-accent/80',
        success: 'from-green-500 to-green-600',
        warning: 'from-yellow-500 to-yellow-600',
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay }}
            whileHover={{ y: -5, scale: 1.02 }}
            className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all border border-gray-100"
        >
            <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-xl bg-gradient-to-br ${colorClasses[color]} shadow-lg`}>
                    <Icon size={24} className="text-white" />
                </div>
                {trend && (
                    <span className={`text-sm font-medium px-2 py-1 rounded-lg ${trend.startsWith('+')
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                        {trend}
                    </span>
                )}
            </div>

            <h3 className="text-3xl font-bold text-gray-800 mb-1">{value}</h3>
            <p className="text-sm text-gray-500 font-medium">{title}</p>
        </motion.div>
    );
};

export default StatCard;
