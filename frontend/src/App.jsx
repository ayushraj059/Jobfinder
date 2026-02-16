import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import JobDetailsPage from './pages/JobDetailsPage';
import ResumeUploader from './components/ResumeUploader';
import Dashboard from './pages/Dashboard';
import ParticleBackground from './components/ParticleBackground';

function App() {
    return (
        <Router>
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
                <ParticleBackground />
                <Navbar />
                <Toaster
                    position="top-right"
                    toastOptions={{
                        duration: 4000,
                        style: {
                            background: '#fff',
                            color: '#363636',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                            borderRadius: '0.5rem',
                        },
                        success: {
                            icon: '🎉',
                            style: {
                                border: '2px solid #10b981',
                            },
                        },
                        error: {
                            icon: '❌',
                            style: {
                                border: '2px solid #ef4444',
                            },
                        },
                    }}
                />
                <AnimatePresence mode="wait">
                    <Routes>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/job/:id" element={<JobDetailsPage />} />
                        <Route path="/dashboard" element={<Dashboard />} />
                    </Routes>
                </AnimatePresence>
            </div>
        </Router>
    );
}

export default App;
