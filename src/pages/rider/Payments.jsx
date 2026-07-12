import React from 'react';
import { motion } from 'framer-motion';
import { CreditCard, Wallet, FileText, ArrowUpRight, ArrowDownRight, Clock } from 'lucide-react';

const Payments = () => {
    const transactions = [
        { id: 'TRX-1092', date: 'Feb 5, 2026', type: 'Ride Payment', amount: 450, status: 'Completed', ride: 'Pune Station to Mumbai Central' },
        { id: 'TRX-1091', date: 'Feb 4, 2026', type: 'Ride Payment', amount: 180, status: 'Completed', ride: 'Thane to Andheri West' },
        { id: 'TRX-1090', date: 'Jan 28, 2026', type: 'Wallet Recharge', amount: 1000, status: 'Completed', ride: '-' },
        { id: 'TRX-1089', date: 'Jan 25, 2026', type: 'Refund', amount: 150, status: 'Completed', ride: 'Cancelled Ride (Borivali to Dadar)' },
    ];

    return (
        <div className="max-w-6xl mx-auto py-6 px-4">
            <motion.h1 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl font-bold text-gray-900 mb-8"
            >
                Payments & Wallet
            </motion.h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                {/* Wallet Balance Card */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="lg:col-span-1 bg-gradient-to-br from-primary to-primary/90 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden"
                >
                    {/* Decorative Background Elements */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/3"></div>
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-secondary/20 rounded-full blur-xl translate-y-1/3 -translate-x-1/4"></div>

                    <div className="relative z-10">
                        <div className="flex items-center gap-2 text-white/80 mb-2">
                            <Wallet size={20} />
                            <span className="font-medium text-sm">WayMate Wallet Balance</span>
                        </div>
                        <h2 className="text-4xl font-bold mb-6">₹1,240.00</h2>
                        
                        <div className="flex gap-3 mt-8">
                            <button className="flex-1 bg-white text-primary rounded-lg py-2.5 font-semibold text-sm hover:bg-white/90 transition-colors">
                                Add Money
                            </button>
                            <button className="flex-1 bg-white/20 hover:bg-white/30 text-white border border-white/30 rounded-lg py-2.5 font-semibold text-sm transition-colors">
                                Send to Bank
                            </button>
                        </div>
                    </div>
                </motion.div>

                {/* Postpaid Status Card */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="lg:col-span-1 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm"
                >
                    <div className="flex items-center gap-2 text-gray-600 mb-4">
                        <Clock size={20} className="text-secondary" />
                        <span className="font-medium">Postpaid Limit (Due soon)</span>
                    </div>
                    
                    <div className="mb-4">
                        <div className="flex justify-between items-end mb-2">
                            <h2 className="text-3xl font-bold text-gray-900">₹0.00</h2>
                            <span className="text-sm text-gray-500">of ₹5,000 limit</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                            <div className="bg-secondary h-2 rounded-full" style={{ width: '0%' }}></div>
                        </div>
                    </div>
                    
                    <button className="w-full mt-4 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg py-2.5 font-medium text-sm transition-colors border border-gray-200">
                        View Postpaid Statements
                    </button>
                </motion.div>

                {/* Payment Methods */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="lg:col-span-1 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between"
                >
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                                <CreditCard size={20} className="text-primary" />
                                Payment Methods
                            </h3>
                            <button className="text-primary text-sm font-medium hover:underline">Add New</button>
                        </div>
                        
                        <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg mb-2">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-6 bg-blue-100 rounded flex items-center justify-center text-xs font-bold text-blue-800">VISA</div>
                                <span className="text-sm font-medium text-gray-700">•••• 4242</span>
                            </div>
                            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded font-medium">Default</span>
                        </div>
                        
                        <div className="flex items-center justify-between p-3 border border-gray-100 rounded-lg bg-gray-50 opacity-70 hover:opacity-100 transition-opacity cursor-pointer">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-6 bg-[#00BaF2] rounded flex items-center justify-center text-xs font-bold text-white">UPI</div>
                                <span className="text-sm font-medium text-gray-700">jashj@upi</span>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Transaction History */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
            >
                <div className="p-6 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                        <FileText size={20} className="text-primary" />
                        Transaction History
                    </h2>
                    <button className="text-sm text-gray-600 hover:text-primary transition-colors font-medium">
                        Download Statement
                    </button>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-white border-b border-gray-100">
                                <th className="p-4 text-sm font-medium text-gray-500">Transaction Details</th>
                                <th className="p-4 text-sm font-medium text-gray-500 hidden md:table-cell">Date & Time</th>
                                <th className="p-4 text-sm font-medium text-gray-500 hidden sm:table-cell">Status</th>
                                <th className="p-4 text-sm font-medium text-gray-500 text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.map((tx) => (
                                <tr key={tx.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center
                                                ${tx.type === 'Wallet Recharge' || tx.type === 'Refund' 
                                                    ? 'bg-green-100 text-green-600' 
                                                    : 'bg-red-100 text-red-600'}`
                                            }>
                                                {tx.type === 'Wallet Recharge' || tx.type === 'Refund' ? <ArrowDownRight size={20} /> : <ArrowUpRight size={20} />}
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-900 text-sm">{tx.type}</p>
                                                <p className="text-xs text-gray-500 truncate max-w-[200px] sm:max-w-[300px]">{tx.ride}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4 hidden md:table-cell">
                                        <p className="text-sm text-gray-900">{tx.date}</p>
                                        <p className="text-xs text-gray-500">{tx.id}</p>
                                    </td>
                                    <td className="p-4 hidden sm:table-cell">
                                        <span className="inline-block px-2 py-1 bg-green-100 text-green-700 rounded-md text-xs font-medium">
                                            {tx.status}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right">
                                        <p className={`font-semibold ${
                                            tx.type === 'Wallet Recharge' || tx.type === 'Refund' 
                                                ? 'text-green-600' 
                                                : 'text-gray-900'
                                        }`}>
                                            {tx.type === 'Wallet Recharge' || tx.type === 'Refund' ? '+' : '-'}₹{tx.amount}
                                        </p>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="p-4 text-center border-t border-gray-100">
                    <button className="text-sm font-medium text-primary hover:underline">Load More</button>
                </div>
            </motion.div>
        </div>
    );
};

export default Payments;
