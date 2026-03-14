import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import SearchJobs from './pages/SearchJobs';
import SavedJobs from './pages/SavedJobs';
import Profile from './pages/Profile';
import ResumeUploadPage from './pages/ResumeUploadPage';
import JobDetails from './pages/JobDetails';

function App() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [darkMode, setDarkMode] = useState(false);

    // Close sidebar on mobile when route changes
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth > 768) {
                setSidebarOpen(true);
            } else {
                setSidebarOpen(false);
            }
        };

        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
        <Router>
            <div className={`min-h-screen bg-gray-50 ${darkMode ? 'dark' : ''}`}>
                <Toaster
                    position="top-right"
                    toastOptions={{
                        duration: 4000,
                        style: {
                            background: '#fff',
                            color: '#363636',
                            borderRadius: '0.5rem',
                            boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)',
                        },
                        success: {
                            icon: '✅',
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

                <div className="flex h-screen overflow-hidden">
                    {/* Sidebar */}
                    <Sidebar
                        isOpen={sidebarOpen}
                        onClose={() => setSidebarOpen(false)}
                        darkMode={darkMode}
                    />

                    {/* Main Content */}
                    <div className="flex-1 flex flex-col overflow-hidden">
                        <Navbar
                            onMenuClick={() => setSidebarOpen(!sidebarOpen)}
                            darkMode={darkMode}
                            onDarkModeToggle={() => setDarkMode(!darkMode)}
                        />

                        <main className="flex-1 overflow-y-auto bg-gray-50 p-4 md:p-6">
                            <AnimatePresence mode="wait">
                                <Routes>
                                    <Route path="/" element={<Dashboard />} />
                                    <Route path="/search" element={<SearchJobs />} />
                                    <Route path="/saved" element={<SavedJobs />} />
                                    <Route path="/profile" element={<Profile />} />
                                    <Route path="/resume" element={<ResumeUploadPage />} />
                                    <Route path="/job/:id" element={<JobDetails />} />
                                    <Route path="*" element={<Navigate to="/" replace />} />
                                </Routes>
                            </AnimatePresence>
                        </main>
                    </div>
                </div>
            </div>
        </Router>
    );
}

export default App;
