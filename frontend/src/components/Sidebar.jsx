import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FiGrid,
    FiSearch,
    FiBookmark,
    FiUser,
    FiBriefcase,
    FiSettings,
    FiHelpCircle,
    FiLogOut,
    FiX,
    FiFileText
} from 'react-icons/fi';

const Sidebar = ({ isOpen, onClose, darkMode }) => {
    const navItems = [
        { path: '/', icon: FiGrid, label: 'Dashboard' },
        { path: '/search', icon: FiSearch, label: 'Search Jobs' },
        { path: '/saved', icon: FiBookmark, label: 'Saved Jobs' },
        { path: '/resume', icon: FiFileText, label: 'Resume Analysis' },
        { path: '/profile', icon: FiUser, label: 'Profile' },
    ];

    const bottomItems = [
        { path: '/settings', icon: FiSettings, label: 'Settings' },
        { path: '/help', icon: FiHelpCircle, label: 'Help & Support' },
    ];

    const sidebarVariants = {
        open: { x: 0 },
        closed: { x: '-100%' },
    };

    return (
        <>
            {/* Mobile Overlay */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/50 z-40 md:hidden"
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <motion.aside
                variants={sidebarVariants}
                initial="closed"
                animate={isOpen ? 'open' : 'closed'}
                transition={{ type: 'tween', duration: 0.3 }}
                className={`fixed md:static inset-y-0 left-0 z-50 w-72 bg-white border-r border-gray-200 flex flex-col ${darkMode ? 'dark:bg-gray-800 dark:border-gray-700' : ''
                    }`}
            >
                {/* Logo */}
                <div className="h-16 flex items-center justify-between px-6 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-gradient-to-r from-primary-500 to-accent-500 rounded-lg flex items-center justify-center">
                            <FiBriefcase className="text-white" />
                        </div>
                        <span className="font-bold text-xl text-gray-900 dark:text-white">
                            Smart<span className="text-primary-600">JobFinder</span>
                        </span>
                    </div>
                    <button
                        onClick={onClose}
                        className="md:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                    >
                        <FiX className="text-gray-500 dark:text-gray-400" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto py-6 px-4">
                    <div className="space-y-1">
                        {navItems.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                onClick={() => {
                                    if (window.innerWidth < 768) onClose();
                                }}
                                className={({ isActive }) =>
                                    `flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${isActive
                                        ? 'bg-gradient-to-r from-primary-50 to-accent-50 text-primary-600 dark:from-primary-900/20 dark:to-accent-900/20 dark:text-primary-400'
                                        : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                                    }`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        <item.icon className={`text-xl ${isActive ? 'text-primary-600' : ''}`} />
                                        <span className="font-medium">{item.label}</span>
                                        {isActive && (
                                            <motion.div
                                                layoutId="activeNav"
                                                className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-600"
                                            />
                                        )}
                                    </>
                                )}
                            </NavLink>
                        ))}
                    </div>

                    <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
                        <div className="space-y-1">
                            {bottomItems.map((item) => (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                                >
                                    <item.icon className="text-xl" />
                                    <span className="font-medium">{item.label}</span>
                                </NavLink>
                            ))}
                        </div>
                    </div>
                </nav>

                {/* User Profile */}
                <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center space-x-3">
                        <div className="relative">
                            <img
                                src="https://ui-avatars.com/api/?name=John+Doe&background=6366f1&color=fff"
                                alt="Profile"
                                className="w-10 h-10 rounded-lg"
                            />
                            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full"></span>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                John Doe
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                john.doe@email.com
                            </p>
                        </div>
                        <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                            <FiLogOut className="text-gray-500 dark:text-gray-400" />
                        </button>
                    </div>
                </div>
            </motion.aside>
        </>
    );
};

export default Sidebar;
