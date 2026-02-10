"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

interface SplashScreenProps {
    isVisible: boolean;
    text: string;
    onComplete?: () => void;
}

export const SplashScreen = ({ isVisible, text, onComplete }: SplashScreenProps) => {
    const [show, setShow] = useState(isVisible);

    useEffect(() => {
        setShow(isVisible);
    }, [isVisible]);

    useEffect(() => {
        if (show) {
            const timer = setTimeout(() => {
                if (onComplete) onComplete();
            }, 3000); // 3 seconds total display
            return () => clearTimeout(timer);
        }
    }, [show, onComplete]);

    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black text-white"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <motion.div
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.2, duration: 0.8, type: "spring" }}
                        className="text-center"
                    >
                        <h1 className="text-4xl md:text-6xl font-bold tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
                            {text}
                        </h1>
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: "100%" }}
                            transition={{ delay: 1, duration: 1.5 }}
                            className="h-1 bg-gradient-to-r from-blue-500 to-emerald-500 mt-4 mx-auto"
                            style={{ maxWidth: '200px' }}
                        />
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
