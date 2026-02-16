import React from 'react';
import { motion } from 'framer-motion';
import { FaBriefcase } from 'react-icons/fa';

export default function LoadingSpinner() {
    return (
        <div className="flex flex-col items-center justify-center">
            <motion.div
                animate={{
                    rotate: 360,
                    scale: [1, 1.2, 1]
                }}
                transition={{
                    rotate: { duration: 2, repeat: Infinity, ease: "linear" },
                    scale: { duration: 1, repeat: Infinity, ease: "easeInOut" }
                }}
                className="relative"
            >
                <div className="absolute inset-0 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full blur-xl opacity-50"></div>
                <div className="relative bg-gradient-to-r from-primary-500 to-secondary-500 p-4 rounded-full">
                    <FaBriefcase className="text-white text-3xl" />
                </div>
            </motion.div>
            <motion.p
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="mt-4 text-gray-600 font-medium"
            >
                Finding your dream job...
            </motion.p>
        </div>
    );
}
