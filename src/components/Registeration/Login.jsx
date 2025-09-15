"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import OtpVerify from "./VerifyOtp";
import toast from "react-hot-toast";
import { useMatAppContext } from "@/context/MatAppContext";
import PasswordResetModal from "./PasswordResetModal";
import { AnimatePresence, motion } from "framer-motion";

const otpVariants = {
  hidden: { opacity: 0, x: 50 },
  visible: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -50 },
};

export default function Login() {
  const [isOtpLogin, setIsOtpLogin] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showOtpComponent, setShowOtpComponent] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  const [isPasswordResetMode, setIsPasswordResetMode] = useState(false);
  const [newPassword, setNewPassword] = useState("");

  const router = useRouter();
  const { login } = useMatAppContext();

  const validatePhone = (phone) => {
    if (!/^\d+$/.test(phone)) return "Only digits are allowed.";
    if (phone.length !== 10) return "Phone number must be exactly 10 digits.";
    return "";
  };

  const handleLogin = async () => {
    const error = validatePhone(identifier);
    if (error) return setPhoneError(error);

    setLoading(true);
    setLoginError("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "login", phone: identifier, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 401)
          setLoginError("Invalid phone number or password");
        else toast.error(data.message || "Login failed");
      } else {
        login(data);
        toast.success("Login successful");
      }
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    const error = validatePhone(identifier);
    if (error) return setPhoneError(error);

    setLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sendLoginOtp", phone: identifier }),
      });

      const data = await res.json();

      if (!res.ok) toast.error(data.message || "Failed to send OTP");
      else {
        toast.success("OTP sent to WhatsApp");
        setShowOtpComponent(true);
      }
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "resetPassword",
          phone: identifier,
          newPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Password reset failed");
      } else {
        toast.success("Password reset successful. Please login.");
        setShowOtpComponent(false);
        setIsPasswordResetMode(false);
        setNewPassword("");
        setPassword("");
      }
    } catch (err) {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <CardContent className="p-5 py-7 mt-1 rounded-xl md:max-w-[80%] mx-auto border bg-white border-pink-100 shadow">
      <AnimatePresence mode="wait">
        {!showOtpComponent ? (
          <motion.div
            key="login-form"
            variants={otpVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <h2 className="text-center text-xl md:text-2xl font-semibold text-pink-700">
              Login
            </h2>

            {loginError ? (
              <p className="text-red-700 m-1 font-extralight text-[0.8rem]">
                {loginError}
              </p>
            ) : (
              <p>&nbsp;&nbsp;</p>
            )}

            <div className="space-y-4">
              <Input
                placeholder="Phone Number"
                value={identifier}
                onChange={(e) => {
                  const val = e.target.value;
                  if (/^\d{0,10}$/.test(val)) {
                    setIdentifier(val);
                    setPhoneError(validatePhone(val));
                  }
                }}
                className={`w-full border-pink-400 focus:ring-pink-500 ${
                  phoneError ? "border-red-500" : ""
                }`}
              />
              {phoneError && (
                <p className="text-red-600 text-sm -mt-2">{phoneError}</p>
              )}

              {!isOtpLogin && (
                <>
                  <Input
                    placeholder="Password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full border-pink-400 focus:ring-pink-500 mb-0"
                  />
                  <div className="flex justify-end">
                    <Button
                      variant="link"
                      className="text-sm text-pink-600 hover:underline px-0 cursor-pointer"
                      onClick={() => 
                        // setShowForgotPasswordModal(true)
                        toast("Please Contact Administrator To Change Password.")

                      }
                    >
                      Forgot Password?
                    </Button>
                  </div>
                </>
              )}

              <Button
                onClick={isOtpLogin ? handleSendOtp : handleLogin}
                disabled={loading}
                className="w-full bg-pink-600 text-white hover:bg-pink-700"
              >
                {loading ? "Please wait..." : isOtpLogin ? "Send OTP" : "Login"}
              </Button>

              {/* <div className="flex items-center">
                <div className="flex-grow border-t border-gray-300"></div>
                <span className="mx-2 text-gray-500 font-medium">OR</span>
                <div className="flex-grow border-t border-gray-300"></div>
              </div> */}

              {/* <Button
                className="w-full bg-white text-pink-600 border-pink-700 border hover:bg-pink-700 hover:text-white"
                onClick={() => {
                  setIsOtpLogin(!isOtpLogin);
                  setShowOtpComponent(false);
                }}
              >
                {isOtpLogin ? "Login with Password" : "Login with OTP"}
              </Button> */}
            </div>
          </motion.div>
        ) : !isPasswordResetMode ? (
          <motion.div
            key="otp-verify"
            variants={otpVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <OtpVerify
              phone={identifier}
              onSuccess={() => {
                setIsPasswordResetMode(true);
              }}
            />
          </motion.div>
        ) : (
          <motion.div
            key="new-password"
            variants={otpVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <h2 className="text-center text-xl md:text-2xl font-semibold text-pink-700 mb-3">
              Set New Password
            </h2>
            <Input
              placeholder="New Password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full border-pink-400 focus:ring-pink-500 mb-4"
            />
            <Button
              onClick={handlePasswordReset}
              disabled={loading}
              className="w-full bg-pink-600 text-white hover:bg-pink-700"
            >
              {loading ? "Resetting..." : "Reset Password"}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <PasswordResetModal
        isOpen={showForgotPasswordModal}
        onClose={() => setShowForgotPasswordModal(false)}
      />
    </CardContent>
  );
}
