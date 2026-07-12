import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import AnimatedButton from './AnimatedButton';

const Navbar = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const location = useLocation();
    const isAuthPage = location.pathname === '/login' || location.pathname === '/signup';

    const navLinks = [
        { name: 'Home', href: '/#home' }, // Fixed href to work from other pages
        { name: 'Features', href: '/#features' },
        { name: 'How It Works', href: '/#how-it-works' },
        { name: 'Testimonials', href: '/#testimonials' },
        { name: 'FAQ', href: '/#faq' },
    ];

    return (
        <nav
            className={`fixed w-full z-50 transition-all duration-300 ${isScrolled || isAuthPage
                ? 'bg-primary/80 backdrop-blur-md shadow-lg py-4 border-b border-white/10'
                : 'bg-transparent py-6'
                }`}
        >
            <div className="container mx-auto px-6 flex justify-between items-center">
                {/* Logo - Always White */}
                <Link to="/" className="text-3xl font-heading font-bold tracking-tight italic text-white flex items-center gap-2">
                    WayMate
                </Link>

                {/* Desktop Menu - Hidden on Auth Pages */}
                {!isAuthPage && (
                    <div className="hidden lg:flex items-center space-x-2">
                        {navLinks.map((item) => (
                            <a
                                key={item.name}
                                href={item.href}
                                className="font-medium text-white/90 hover:text-white px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all relative group text-sm tracking-wide shadow-sm"
                            >
                                {item.name}
                                {/* Underline Effect - Kept as requested */}
                                <span className="absolute left-4 bottom-1 w-0 h-0.5 bg-accent transition-all duration-300 group-hover:w-[calc(100%-2rem)]"></span>
                            </a>
                        ))}
                    </div>
                )}

                {/* Auth Buttons */}
                <div className="hidden lg:flex items-center space-x-3">
                    <AnimatedButton
                        text="Login"
                        to="/login"
                        variant="outline"
                        size="small"
                        className="min-w-[80px]"
                    />
                    <AnimatedButton
                        text="Sign up"
                        to="/signup"
                        variant="primary"
                        size="small"
                        className="min-w-[80px]"
                    />
                </div>

                {/* Mobile Menu Button - Always White */}
                <button
                    className="text-white lg:hidden focus:outline-none"
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                >
                    {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
                </button>
            </div>

            {/* Mobile Menu Dropdown */}
            {isMobileMenuOpen && (
                <div className="lg:hidden bg-primary/95 backdrop-blur-xl shadow-2xl absolute top-full left-0 w-full py-8 px-6 flex flex-col space-y-4 border-t border-white/10 h-screen">
                    {navLinks.map((item) => (
                        <a
                            key={item.name}
                            href={item.href}
                            className="text-white font-medium text-xl py-2 border-b border-white/5"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            {item.name}
                        </a>
                    ))}
                    <div className="flex flex-col gap-4 mt-8">
                        <Link
                            to="/login"
                            className="text-white text-center py-3 border border-white/30 rounded-full text-lg font-medium"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            Login
                        </Link>
                        <Link
                            to="/signup"
                            className="bg-accent text-primary py-3 rounded-full text-center text-lg font-medium shadow-md"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            Create Account
                        </Link>
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
