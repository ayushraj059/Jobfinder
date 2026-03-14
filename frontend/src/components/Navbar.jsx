import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FiMenu,
    FiBell,
    FiMail,
    FiMoon,
    FiSun,
    FiChevronDown,
    FiSearch
} from 'react-icons/fi';

const Navbar = ({ onMenuClick, darkMode, onDarkModeToggle }) => {
    const [showNotifications, setShowNotifications] = useState(false);
    const [showProfile, setShowProfile] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const notifications = [
        { id: 1, title: 'New job match', message: 'Senior Developer at Google', time: '5 min ago' },
        { id: 2, title: 'Application viewed', message: 'Microsoft viewed your profile', time: '1 hour ago' },
        { id: 3, title: 'Interview reminder', message: 'Technical interview tomorrow', time: '2 hours ago' },
    ];

    return (
        <nav className="bg-white border-b border-gray-200 px-4 py-3">
            <div className="flex items-center justify-between">
                {/* Left Section */}
                <div className="flex items-center space-x-4">
                    <button
                        onClick={onMenuClick}
                        className="p-2 hover:bg-gray-100 rounded-lg lg:hidden"
                    >
                        <FiMenu className="text-gray-600 text-xl" />
                    </button>

                    {/* Search Bar */}
                    <div className="hidden md:flex items-center bg-gray-100 rounded-lg px-3 py-2 w-96">
                        <FiSearch className="text-gray-400 mr-2" />
                        <input
                            type="text"
                            placeholder="Search jobs, companies, or keywords..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="bg-transparent w-full outline-none text-sm text-gray-700 placeholder-gray-400"
                        />
                    </div>
                </div>

                {/* Right Section */}
                <div className="flex items-center space-x-3">
                    {/* Theme Toggle */}
                    <button
                        onClick={onDarkModeToggle}
                        className="p-2 hover:bg-gray-100 rounded-lg relative"
                    >
                        {darkMode ? <FiSun className="text-yellow-500" /> : <FiMoon className="text-gray-600" />}
                    </button>

                    {/* Messages */}
                    <button className="p-2 hover:bg-gray-100 rounded-lg relative">
                        <FiMail className="text-gray-600" />
                        <span className="absolute top-1 right-1 w-2 h-2 bg-accent-500 rounded-full"></span>
                    </button>

                    {/* Notifications */}
                    <div className="relative">
                        <button
                            onClick={() => setShowNotifications(!showNotifications)}
                            className="p-2 hover:bg-gray-100 rounded-lg relative"
                        >
                            <FiBell className="text-gray-600" />
                            <span className="absolute top-1 right-1 w-2 h-2 bg-accent-500 rounded-full"></span>
                            <span className="absolute -top-1 -right-1 w-4 h-4 bg-accent-500 text-white text-xs rounded-full flex items-center justify-center">
                                3
                            </span>
                        </button>

                        <AnimatePresence>
                            {showNotifications && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50"
                                >
                                    <div className="p-4 border-b border-gray-200">
                                        <h3 className="font-semibold text-gray-900">Notifications</h3>
                                    </div>
                                    <div className="max-h-96 overflow-y-auto">
                                        {notifications.map((notification) => (
                                            <div
                                                key={notification.id}
                                                className="p-4 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-0"
                                            >
                                                <p className="text-sm font-medium text-gray-900">{notification.title}</p>
                                                <p className="text-xs text-gray-500 mt-1">{notification.message}</p>
                                                <p className="text-xs text-gray-400 mt-1">{notification.time}</p>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="p-3 border-t border-gray-200">
                                        <button className="text-sm text-primary-600 hover:text-primary-700 w-full text-center">
                                            View all notifications
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Profile Dropdown */}
                    <div className="relative">
                        <button
                            onClick={() => setShowProfile(!showProfile)}
                            className="flex items-center space-x-2 p-2 hover:bg-gray-100 rounded-lg"
                        >
                            <img
                                src="https://ui-avatars.com/api/?name=John+Doe&background=6366f1&color=fff"
                                alt="Profile"
                                className="w-8 h-8 rounded-lg"
                            />
                            <FiChevronDown className="text-gray-600" />
                        </button>

                        <AnimatePresence>
                            {showProfile && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 z-50"
                                >
                                    <div className="py-2">
                                        <a href="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                            Your Profile
                                        </a>
                                        <a href="/settings" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                            Settings
                                        </a>
                                        <hr className="my-2" />
                                        <button className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100">
                                            Sign Out
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {/* Mobile Search */}
            <div className="mt-3 md:hidden">
                <div className="flex items-center bg-gray-100 rounded-lg px-3 py-2">
                    <FiSearch className="text-gray-400 mr-2" />
                    <input
                        type="text"
                        placeholder="Search jobs..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-transparent w-full outline-none text-sm text-gray-700 placeholder-gray-400"
                    />
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
