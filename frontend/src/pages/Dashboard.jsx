import React from 'react';
import { motion } from 'framer-motion';
import { FaChartLine, FaBriefcase, FaUserCheck, FaRegCalendarAlt } from 'react-icons/fa';

export default function Dashboard() {
    const stats = [
        { title: "Applications", value: "12", icon: FaBriefcase, color: "from-blue-500 to-cyan-500" },
        { title: "Interviews", value: "3", icon: FaUserCheck, color: "from-purple-500 to-pink-500" },
        { title: "Profile Views", value: "45", icon: FaChartLine, color: "from-green-500 to-emerald-500" },
        { title: "Saved Jobs", value: "8", icon: FaRegCalendarAlt, color: "from-orange-500 to-yellow-500" }
    ];

    return (
        <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent mb-8">
                    User Dashboard
                </h1>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    {stats.map((stat, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-white rounded-xl shadow-lg p-6 relative overflow-hidden"
                        >
                            <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${stat.color} opacity-10 rounded-bl-full -mr-4 -mt-4`}></div>
                            <div className="flex items-center justify-between mb-4">
                                <div className={`p-3 rounded-lg bg-gradient-to-br ${stat.color} text-white`}>
                                    <stat.icon size={24} />
                                </div>
                            </div>
                            <h3 className="text-3xl font-bold text-gray-800 mb-1">{stat.value}</h3>
                            <p className="text-gray-500 font-medium">{stat.title}</p>
                        </motion.div>
                    ))}
                </div>

                <div className="bg-white rounded-xl shadow-lg p-8 text-center py-16">
                    <div className="inline-block p-4 bg-gray-100 rounded-full mb-4">
                        <FaChartLine className="text-4xl text-gray-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-700 mb-2">Activity Overview</h2>
                    <p className="text-gray-500">Detailed analytics and application tracking coming soon!</p>
                </div>
            </motion.div>
        </div>
    );
}
