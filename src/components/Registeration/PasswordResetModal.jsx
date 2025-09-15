"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import OtpVerify from "./VerifyOtp";
import toast from "react-hot-toast";

export default function PasswordResetModal({ isOpen, onClose }) {
  const [forgotPhone, setForgotPhone] = useState("");
  const [forgotPhoneError, setForgotPhoneError] = useState("");
  const [step, setStep] = useState("phone"); // "phone", "otp", "password"
  const [newPassword, setNewPassword] = useState("");
  const [loadingPasswordChange, setLoadingPasswordChange] = useState(false);
  const [devOtp, setDevOtp] = useState(null); // If you want to display dev OTP for testing

  const validatePhone = (phone) => {
    if (!/^\d*$/.test(phone)) return "Only digits are allowed.";
    if (phone.length !== 10) return "Phone number must be exactly 10 digits.";
    return "";
  };

  const resetAll = () => {
    setForgotPhone("");
    setForgotPhoneError("");
    setStep("phone");
    setNewPassword("");
  };

  const handleSendOtp = async () => {
    const error = validatePhone(forgotPhone);
    setForgotPhoneError(error);
    if (error) return;

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "sendLoginOtp",
          phone: forgotPhone,
        }),
      });

      const data = await res.json();
      console.log("OTP DATA ", data);

      if (!res.ok) {
        toast.error(data.message || "Failed to send OTP");
      } else {
        toast.success("OTP sent to WhatsApp");
        setDevOtp(data.otp || null); // Assuming API sends OTP for dev/testing
        setStep("otp");
      }
    } catch (err) {
      toast.error("Something went wrong");
      console.error(err);
    }
  };

  const handleOtpSuccess = () => {
    toast.success("OTP verified, please enter new password");
    setStep("password");
  };

  const handleChangePassword = async () => {
  if (newPassword.length < 6) {
    toast.error("Password must be at least 6 characters");
    return;
  }
  setLoadingPasswordChange(true);
  try {
    const res = await fetch("/api/auth/resetPassword", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phone: forgotPhone,
        newPassword: newPassword,
      }),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      toast.error(data.message || "Failed to update password");
    } else {
      toast.success("Password updated successfully");
      resetAll();
      onClose();
    }
  } catch (error) {
    toast.error("Something went wrong");
    console.error(error);
  }
  setLoadingPasswordChange(false);
};
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 flex justify-center items-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-lg relative">
        <button
          onClick={() => {
            resetAll();
            onClose();
          }}
          className="absolute top-2 right-3 text-gray-600 text-xl"
          aria-label="Close modal"
        >
          &times;
        </button>

        {step === "phone" && (
          <>
            <h2 className="text-lg font-semibold mb-4">Forgot Password</h2>
            <p className="text-sm mb-2 text-pink-600">
              Enter your phone number:
            </p>
            <Input
              placeholder="Phone Number"
              value={forgotPhone}
              onChange={(e) => {
                const val = e.target.value;
                if (val.length <= 10 && /^\d*$/.test(val)) {
                  setForgotPhone(val);
                  setForgotPhoneError(validatePhone(val));
                }
              }}
              className={`${forgotPhoneError ? "border-red-500" : ""} mb-1`}
            />
            {forgotPhoneError && (
              <p className="text-xs text-red-500">{forgotPhoneError}</p>
            )}
            <Button
              className="w-full bg-pink-600 text-white hover:bg-pink-700 mt-3"
              onClick={handleSendOtp}
            >
              Send OTP
            </Button>
          </>
        )}

        {step === "otp" && (
          <OtpVerify
            phone={forgotPhone}
            generatedOTP={devOtp}
            onSuccess={handleOtpSuccess}
            onResend={handleSendOtp}
          />
        )}

        {step === "password" && (
          <>
            <h2 className="text-lg font-semibold mb-4">Enter New Password</h2>
            <Input
              type="password"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mb-2"
            />
            <Button
              className="w-full bg-pink-600 text-white hover:bg-pink-700"
              onClick={handleChangePassword}
              disabled={loadingPasswordChange}
            >
              {loadingPasswordChange ? "Updating..." : "Change Password"}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
