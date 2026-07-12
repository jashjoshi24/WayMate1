import React from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Stats from '../components/Stats';
import Benefits from '../components/Benefits';
import Testimonials from '../components/Testimonials';
import Steps from '../components/Steps';
import CTA from '../components/CTA';
import FAQ from '../components/FAQ';
import Footer from '../components/Footer';

const Home = () => {
    return (
        <div className="min-h-screen font-sans text-gray-800 selection:bg-accent selection:text-primary relative overflow-x-hidden">
            {/* Soft global gradient to subtlely change the look while keeping the same colors */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-50/60 via-background to-background z-[-1] pointer-events-none h-full w-full"></div>
            
            <Navbar />
            <Hero />
            <Stats />
            <Benefits />
            <Steps />
            <Testimonials />
            <CTA />
            <FAQ />
            <Footer />
        </div>
    );
};

export default Home;
