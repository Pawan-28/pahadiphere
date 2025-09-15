"use client";
import { motion } from "framer-motion";

export default function Loader() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-white/30">
      <motion.div
        className="w-6 h-6 bg-pink-600 rounded-full mx-1"
        animate={{ scale: [1, 1.4, 1], opacity: [0.8, 1, 0.8] }}
        transition={{ duration: 0.8, repeat: Infinity }}
      />
      <motion.div
        className="w-6 h-6 bg-pink-400 rounded-full mx-1"
        animate={{ scale: [1, 1.4, 1], opacity: [0.8, 1, 0.8] }}
        transition={{ delay: 0.2, duration: 0.8, repeat: Infinity }}
      />
      <motion.div
        className="w-6 h-6 bg-pink-300 rounded-full mx-1"
        animate={{ scale: [1, 1.4, 1], opacity: [0.8, 1, 0.8] }}
        transition={{ delay: 0.4, duration: 0.8, repeat: Infinity }}
      />
    </div>
  );
}
