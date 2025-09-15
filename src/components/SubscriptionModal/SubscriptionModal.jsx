"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  CheckCheck,
  Sparkle,
  ShieldCheck,
  PhoneCall,
  Smile,
  X,
  TimerReset,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";

const SubscriptionModal = ({ isOpen, onClose }) => {
  const token = localStorage.getItem("matToken");
  const router = useRouter();
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const updateTimeLeft = () => {
      const now = new Date();
      const midnight = new Date();
      midnight.setHours(24, 0, 0, 0);

      const diff = midnight - now;

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft(
        `${hours.toString().padStart(2, "0")}:${minutes
          .toString()
          .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
      );
    };

    updateTimeLeft();
    const interval = setInterval(updateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleBuyNow = async () => {
    onClose();
    const payload = {
      amount: 999,
      MUID: "MUID" + Date.now(),
      transactionId: "T" + Date.now(),
    };

    try {
      const res = await fetch("/api/payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();      
      // Redirect user to PhonePe payment page
      if (data) {
        window.location.href = data.redirectUrl;
      }
    } catch (error) {
      console.error("Payment error:", error);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
        >
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="relative max-w-md w-[90%] md:w-full shadow-2xl rounded-2xl overflow-hidden"
          >
            <Card className="bg-gradient-to-br from-pink-100 via-pink-200 to-pink-300">
              <div className="bg-gradient-to-tr from-pink-500 to-pink-600 p-6 text-white text-center relative">
                <h1 className="text-4xl font-extrabold mb-1">Go Premium</h1>
                <p className="text-sm opacity-90">
                  Unlock all features and find your perfect match
                </p>
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 text-white hover:text-gray-200"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="bg-white p-6">
                {/* 60% OFF badge */}
                <div className="flex justify-center mb-2">
                  <div className="bg-yellow-400 text-yellow-900 text-sm font-bold px-4 py-1 rounded-full shadow-md animate-pulse">
                    🎉 60% OFF Limited Time Offer
                  </div>
                </div>

                {/* Price */}
                <div className="flex flex-col items-center mb-2">
                  <div className="text-gray-400 text-lg line-through">
                    ₹4000
                  </div>
                  <div className="text-4xl font-bold text-pink-500 leading-tight">
                    ₹999
                  </div>
                  <div className="text-xs text-gray-500 italic mt-1">
                    Inclusive of all taxes
                  </div>
                </div>

                {/* Timer */}
                <div className="flex items-center justify-center text-pink-600 font-medium mb-6">
                  <TimerReset className="mr-2" size={20} />
                  Offer valid for: {timeLeft}
                </div>

                {/* Features */}
                <CardContent>
                  <ul className="space-y-4 text-gray-700 text-sm mb-6">
                    <li className="flex items-center">
                      <Sparkle className="text-pink-500 mr-3" size={22} />
                      Can send unlimited messages.
                    </li>
                    <li className="flex items-center">
                      <PhoneCall className="text-pink-500 mr-3" size={22} />
                      Can request mobile numbers unlimited times.
                    </li>
                    <li className="flex items-center">
                      <CheckCheck className="text-pink-500 mr-3" size={22} />
                      Can see profile pictures of anyone.
                    </li>
                    <li className="flex items-center">
                      <ShieldCheck className="text-pink-500 mr-3" size={22} />
                      Can see people visiting their profile.
                    </li>
                    <li className="flex items-center">
                      <Smile className="text-pink-500 mr-3" size={22} />
                      Can accept number exchange requests.
                    </li>
                  </ul>

                  <Button
                    className="w-full bg-pink-500 hover:bg-pink-600 text-white text-lg py-6 rounded-xl transition duration-200"
                    onClick={handleBuyNow}
                  >
                    Buy Now
                  </Button>
                </CardContent>
              </div>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SubscriptionModal;
