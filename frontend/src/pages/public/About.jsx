import React from 'react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';

export const About = () => (
  <div className="min-h-screen bg-beige">
    <Navbar />
    <div className="max-w-4xl mx-auto px-4 py-20">
      <h1 className="text-4xl font-bold text-charcoal mb-8">About Xpense Tracker</h1>
      <p className="text-lg text-gray-700">Smart expense tracking application</p>
    </div>
    <Footer />
  </div>
);