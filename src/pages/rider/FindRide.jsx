import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, Calendar, Users, Filter, Navigation, ArrowRight, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getToken } from '../../utils/auth';

const FindRide = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useState({
        from: '',
        to: '',
        date: '',
        passengers: 1
    });

    const [isSearching, setIsSearching] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const [searchResults, setSearchResults] = useState([]);



    const handleSearch = async (e) => {
        e.preventDefault();
        setIsSearching(true);
        setHasSearched(true);
        
        try {
            const response = await axios.get('http://localhost:5000/api/rides/search', {
                params: {
                    from: searchParams.from,
                    to: searchParams.to,
                    date: searchParams.date
                }
            });
            setSearchResults(response.data.rides);
        } catch (error) {
            console.error("Search error:", error);
        } finally {
            setIsSearching(false);
        }
    };

    const handleBook = (rideId) => {
        navigate(`/rider/book-ride/${rideId}`);
    };

    return (
        <div className="max-w-6xl mx-auto">
            <motion.h1 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl font-bold text-gray-900 mb-6"
            >
                Find a Ride
            </motion.h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Search Panel */}
                <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="lg:col-span-1"
                >
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-24">
                        <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                            <Search className="text-primary" size={20} />
                            Search Details
                        </h2>

                        <form onSubmit={handleSearch} className="space-y-4">
                            {/* From */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Leaving from</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <div className="w-3 h-3 rounded-full border-2 border-primary"></div>
                                    </div>
                                    <input
                                        type="text"
                                        placeholder="City or exact location"
                                        className="pl-10 w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                        value={searchParams.from}
                                        onChange={(e) => setSearchParams({...searchParams, from: e.target.value})}
                                        required
                                    />
                                </div>
                            </div>

                            {/* To */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Going to</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <MapPin className="text-secondary" size={16} />
                                    </div>
                                    <input
                                        type="text"
                                        placeholder="City or exact location"
                                        className="pl-10 w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                        value={searchParams.to}
                                        onChange={(e) => setSearchParams({...searchParams, to: e.target.value})}
                                        required
                                    />
                                </div>
                            </div>

                            {/* Date */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Calendar className="text-gray-400" size={16} />
                                    </div>
                                    <input
                                        type="date"
                                        className="pl-10 w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-gray-700"
                                        value={searchParams.date}
                                        onChange={(e) => setSearchParams({...searchParams, date: e.target.value})}
                                        required
                                    />
                                </div>
                            </div>

                            {/* Passengers */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Passengers</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Users className="text-gray-400" size={16} />
                                    </div>
                                    <select
                                        className="pl-10 w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-gray-700 appearance-none bg-white"
                                        value={searchParams.passengers}
                                        onChange={(e) => setSearchParams({...searchParams, passengers: parseInt(e.target.value)})}
                                    >
                                        {[1, 2, 3, 4].map(num => (
                                            <option key={num} value={num}>{num} {num === 1 ? 'Passenger' : 'Passengers'}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isSearching}
                                className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3 rounded-lg transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-70"
                            >
                                {isSearching ? (
                                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white/30 border-t-white"></div>
                                ) : (
                                    <>Search Rides <ArrowRight size={18} /></>
                                )}
                            </button>
                        </form>
                    </div>
                </motion.div>

                {/* Map & Results Panel */}
                <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="lg:col-span-2 flex flex-col gap-6"
                >
                    {/* Placeholder Map View */}
                    <div className="bg-gray-100 rounded-xl border border-gray-200 h-64 relative overflow-hidden flex items-center justify-center group">
                        <div className="absolute inset-0 bg-[url('https://maps.googleapis.com/maps/api/staticmap?center=Mumbai,India&zoom=10&size=800x400&maptype=roadmap&style=feature:all|element:labels.text.fill|color:0x355872&style=feature:water|element:geometry|color:0x7AAACE')] bg-cover bg-center opacity-50 transition-transform duration-700 group-hover:scale-105"></div>
                        <div className="absolute inset-0 bg-gradient-to-t from-gray-100 to-transparent"></div>
                        <div className="relative z-10 text-center p-6 bg-white/90 backdrop-blur-sm rounded-xl shadow-lg border border-white/50 max-w-sm">
                            <Navigation className="mx-auto text-primary mb-3" size={32} />
                            <h3 className="text-lg font-semibold text-gray-900 mb-1">Live driver tracking</h3>
                            <p className="text-sm text-gray-600">
                                After you book a ride, open <strong>My Rides → Live tracking map</strong> to follow the driver on an OpenStreetMap view (driver must allow location on the Driver portal).
                            </p>
                        </div>
                    </div>

                    {/* Results List */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex-grow">
                        <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">Available Rides</h2>
                                {hasSearched && (
                                    <p className="text-sm text-gray-500 mt-1">Found {searchResults.length} rides for your route</p>
                                )}
                            </div>
                            <button className="p-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 flex items-center gap-2 text-sm transition-colors">
                                <Filter size={16} /> Filters
                            </button>
                        </div>

                        {!hasSearched ? (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <div className="w-16 h-16 bg-primary/5 rounded-full flex items-center justify-center mb-4 text-primary opacity-50">
                                    <Search size={32} />
                                </div>
                                <h3 className="text-lg font-medium text-gray-900 mb-2">Ready to travel?</h3>
                                <p className="text-gray-500 max-w-sm">Enter your departure, destination and date to find affordable rides.</p>
                            </div>
                        ) : searchResults.length === 0 ? (
                            <div className="text-center py-12">
                                <p className="text-gray-600">No rides found for your criteria. Try different dates or locations.</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <AnimatePresence>
                                    {searchResults.map((ride, idx) => (
                                        <motion.div
                                            key={ride._id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: idx * 0.1 }}
                                            className="border border-gray-200 rounded-xl p-5 hover:border-secondary hover:shadow-md transition-all bg-white group cursor-pointer"
                                            onClick={() => handleBook(ride._id)}
                                        >
                                            <div className="flex flex-col md:flex-row justify-between gap-4">
                                                {/* Route Info */}
                                                <div className="flex-grow flex gap-4">
                                                    {/* Timeline */}
                                                    <div className="flex flex-col items-center py-1">
                                                        <div className="text-xs font-bold text-gray-900 whitespace-nowrap">{ride.time}</div>
                                                        <div className="w-0.5 h-8 bg-gray-200 my-1 relative">
                                                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[10px] text-gray-400 bg-white px-1 whitespace-nowrap">Express</div>
                                                        </div>
                                                        <div className="text-xs font-bold text-gray-900 whitespace-nowrap">Arrival</div>
                                                    </div>
                                                    
                                                    {/* Locations */}
                                                    <div className="flex flex-col justify-between py-1 border-l-2 border-primary/20 pl-4 h-[72px]">
                                                        <p className="font-semibold text-gray-900">{ride.from}</p>
                                                        <p className="font-semibold text-gray-900">{ride.to}</p>
                                                    </div>
                                                </div>

                                                {/* Price & Booking */}
                                                <div className="flex flex-row md:flex-col justify-between items-center md:items-end min-w-[120px] pt-4 border-t md:border-t-0 md:pl-4 border-gray-100">
                                                    <div className="text-left md:text-right">
                                                        <p className="text-2xl font-bold text-primary">₹{ride.price}</p>
                                                        <p className="text-xs text-gray-500">per seat</p>
                                                    </div>
                                                    <button className="px-4 py-2 bg-gradient-to-r from-primary to-secondary text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity">
                                                        Book
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Driver Info Footer */}
                                            <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600">
                                                        <User size={16} />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-900 flex items-center gap-1">
                                                            {ride.driverId?.name || 'Driver'} <span className="text-yellow-500">★ {ride.driverId?.rating || '4.8'}</span>
                                                        </p>
                                                        <p className="text-xs text-gray-500">Verified Driver</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4 text-xs flex-wrap justify-end">
                                                    {ride.lastLocation?.lat != null && ride.lastLocation?.lng != null && (
                                                        <span className="flex items-center gap-1 bg-green-50 text-green-800 px-2 py-1 rounded-md border border-green-100">
                                                            <Navigation size={12} /> Live GPS on
                                                        </span>
                                                    )}
                                                    <span className="flex items-center gap-1 bg-accent/10 text-primary px-2 py-1 rounded-md">
                                                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                                        {ride.seatsAvailable} seats left
                                                    </span>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default FindRide;
