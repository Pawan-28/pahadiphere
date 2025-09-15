"use client";

import { useContext, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";

export default function OtpVerify({ phone, onSuccess, onResend , generatedOTP }) {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
 

  const startResendTimer = () => {
  setResendTimer(30);
  const timer = setInterval(() => {
    setResendTimer((prev) => {
      if (prev <= 1) {
        clearInterval(timer);
        return 0;
      }
      return prev - 1;
    });
  }, 1000);
};


  const handleVerify = async () => {
    if (!otp || otp.length !== 6) return toast.error("Enter valid OTP");

    setLoading(true);
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "verifyOtp", phone, otp }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) return toast.error(data.error || "OTP verification failed");
    toast.success("User Verified Successfully.")
    onSuccess(data); 
    
  };

  const handleResendOtp = async () => {
    if (resendTimer > 0) return toast.error("Please wait before resending OTP");

    await onResend();
    startResendTimer();
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-center">
        Enter OTP sent to {phone}
      </h2>

      <div className="text-sm text-green-600 font-medium mt-2 text-center">
        Development OTP: <span className="font-bold">{generatedOTP}</span>
      </div>

      <Input
        placeholder="Enter 6-digit OTP"
        maxLength={6}
        value={otp}
        onChange={(e) => setOtp(e.target.value)}
        className="text-center tracking-widest text-lg border-pink-400 focus:ring-pink-500"
      />

      <Button
        onClick={handleVerify}
        disabled={loading}
        className="w-full cursor-pointer bg-pink-600 hover:bg-pink-700 text-white"
      >
        {loading ? "Verifying..." : "Verify OTP"}
      </Button>

      <div className="text-center text-sm text-gray-500">
        {resendTimer > 0 ? (
          <>Resend OTP in {resendTimer}s</>
        ) : (
          <button
            onClick={handleResendOtp}
            className="text-pink-600 font-medium hover:underline cursor-pointer"
          >
            Resend OTP
          </button>
        )}
      </div>
    </div>
  );
}
