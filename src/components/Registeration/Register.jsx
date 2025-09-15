"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CardContent as BaseCardContent } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import OtpVerify from "./VerifyOtp";
import toast from "react-hot-toast";
import { useMatAppContext } from "@/context/MatAppContext";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import Link from "next/link";

// Animate CardContent
const CardContent = motion(BaseCardContent);

const otpVariants = {
  hidden: { opacity: 0, x: 50 },
  visible: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -50 },
};

export default function Register() {
  const router = useRouter();
  const [showOtp, setShowOtp] = useState(false);
  const [formData, setFormData] = useState({});
  const [phone, setPhone] = useState("");
  const [devOtp, setDevOtp] = useState("");
  const [dob, setDob] = useState(null);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [loading, setLoading] = useState(false);

  const { login } = useMatAppContext();

  const handleChange = (e) => {
    const { name, value } = e.target;

    const updatedForm = setNestedFormData({ ...formData }, name, value);
    setFormData(updatedForm);
    if (name === "basicInfo.phone") setPhone(value);
  };

  const setNestedFormData = (prev, name, value) => {
    const keys = name.split(".");
    const lastKey = keys.pop();
    const nested = keys.reduce((obj, key) => {
      if (!obj[key]) obj[key] = {};
      return obj[key];
    }, prev);
    nested[lastKey] = value;
    return { ...prev };
  };

  const handleSignup = async () => {
    setLoading(true); // Start loading
    try {
      const {
        firstName,
        lastName,
        profileFor,
        email,
        password,
        basicInfo = {},
        personalDetails = {},
      } = formData;

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (email && !emailRegex.test(email)) {
        toast.error("Please enter a valid email address.");
        return;
      }

      if (!password || password.length < 6) {
        toast.error("Password must be at least 6 characters long.");
        return;
      }

      if (!basicInfo.phone || basicInfo.phone.length < 10) {
        toast.error("Phone number must be at least 10 digits.");
        return;
      }

      const payload = {
        action: "register",
        firstName,
        lastName,
        profileFor,
        password,
        phone: basicInfo.phone,
        dob: basicInfo.dob,
        gender: basicInfo.gender,
        caste: personalDetails.caste,
        maritalStatus: personalDetails.maritalStatus,
      };

      const { data } = await axios.post("/api/auth", payload);

      if (data.status === "success") {
        toast.success(`User Registration Successfully.`);
      } else {
        return toast.error("Unable to create profile.");
      }

      if (data.data.token) {
        login(data);
      }

      // OTP logic (disabled)
      // toast.success(`An OTP has been sent to ${payload.phone}`);
      // setDevOtp(response.data?.data?.otpGenerated);
      // setShowOtp(true);
    } catch (err) {
      console.log(err);
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false); // End loading
    }
  };

  const handleOtpSuccess = (data) => {
    if (data.data.token) {
      login(data);
      router.push("/home");
    }
  };

  return (
    <CardContent className="p-2 md:p-4 py-4 rounded mt-1 space-y-4 text-xs border bg-white border-pink-100 shadow">
      <AnimatePresence mode="wait">
        {!showOtp ? (
          <motion.div
            key="form"
            variants={otpVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="space-y-4"
          >
            <h2 className="text-center text-xl md:text-2xl font-semibold text-pink-700">
              Create Your Free Profile
            </h2>
            <div className="grid grid-cols-2 gap-3 md:gap-4 [&>*]:w-full">
              <Input
                placeholder="First Name"
                name="firstName"
                onChange={handleChange}
                className="border-pink-400 focus:ring-pink-500 bg-white text-xs placeholder:text-xs min-w-0"
              />
              <Input
                placeholder="Last Name"
                name="lastName"
                onChange={handleChange}
                className="border-pink-400 focus:ring-pink-500 bg-white text-xs placeholder:text-xs min-w-0"
              />
              <select
                name="profileFor"
                onChange={handleChange}
                className="border border-pink-400 rounded-md p-2 bg-white text-gray-700 focus:ring-pink-500 text-xs min-w-0"
              >
                <option value="">Profile for</option>
                <option value="Self">Self</option>
                <option value="Son">Son</option>
                <option value="Daughter">Daughter</option>
                <option value="Brother">Brother</option>
                <option value="Sister">Sister</option>
                <option value="Relative">Relative</option>
              </select>
              <select
                name="personalDetails.maritalStatus"
                onChange={handleChange}
                className="border border-pink-400 rounded-md p-2 bg-white text-gray-700 focus:ring-pink-500 text-xs min-w-0"
              >
                <option value="">Marital Status</option>
                <option value="Unmarried">Unmarried</option>
                <option value="Divorced">Divorced</option>
                <option value="Widow">Widow</option>
                <option value="Widower">Widower</option>
              </select>
              <select
                name="personalDetails.caste"
                onChange={handleChange}
                className="border border-pink-400 rounded-md p-2 bg-white text-gray-700 focus:ring-pink-500 text-xs min-w-0"
              >
                <option value="">Caste</option>
                <option value="Brahmin(Garhwali)">Brahmin(Garhwali)</option>
                <option value="Rajput(Garhwali)">Rajput(Garhwali)</option>
                <option value="Brahmin(Kumauni)">Brahmin(Kumauni)</option>
                <option value="Rajput(Kumauni)">Rajput(Kumauni)</option>
                <option value="Other">Other</option>
              </select>
              <select
                name="basicInfo.gender"
                onChange={handleChange}
                className="border border-pink-400 rounded-md p-2 bg-white text-gray-700 focus:ring-pink-500 text-xs min-w-0"
              >
                <option value="">Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              <div className="relative w-full">
                <DatePicker
                  selected={dob}
                  onChange={(date) => {
                    setDob(date);
                    handleChange({
                      target: { name: "basicInfo.dob", value: date },
                    });
                  }}
                  placeholderText="Select Date of Birth"
                  dateFormat="dd-MM-yyyy"
                  className="w-full min-w-0 border bg-white border-pink-400 rounded-md p-2 text-xs focus:ring-pink-500"
                  showYearDropdown
                  showMonthDropdown
                  scrollableYearDropdown
                  yearDropdownItemNumber={100}
                  maxDate={
                    new Date(
                      new Date().setFullYear(new Date().getFullYear() - 21)
                    )
                  }
                  popperPlacement="bottom-end"
                  isClearable
                  usePortal
                />
              </div>
              <div className="flex min-w-0">
                <div className="flex items-center px-1 md:px-2 bg-pink-100 text-pink-600 border border-r-0 border-pink-400 rounded-l-md text-xs">
                  +91
                </div>
                <input
                  type="tel"
                  name="basicInfo.phone"
                  maxLength={10}
                  pattern="\d{10}"
                  inputMode="numeric"
                  placeholder="Phone number"
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, "");
                    if (value.length <= 10) {
                      handleChange({ target: { name: e.target.name, value } });
                    }
                  }}
                  className="w-full h-10 px-3 py-2 border  bg-white border-pink-400 rounded-r-md focus:outline-none focus:ring-2 focus:ring-pink-500 text-xs placeholder:text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Input
                placeholder="Email Address"
                type="email"
                name="email"
                onChange={handleChange}
                className="w-full border-pink-400 bg-white focus:ring-pink-500 text-xs placeholder:text-xs"
              />
            </div>

            <Input
              placeholder="Password"
              type="password"
              name="password"
              onChange={handleChange}
              className="w-full border-pink-400 bg-white focus:ring-pink-500 text-xs placeholder:text-xs"
            />

            <div className="flex items-center space-x-2 text-xs text-gray-600">
              <input
                type="checkbox"
                id="acceptTerms"
                checked={acceptTerms}
                onChange={() => setAcceptTerms(!acceptTerms)}
                className="accent-pink-600"
              />
              <label htmlFor="acceptTerms">
                By continuing you are confirming you are 18 above and accept
                PahadiPhere's{" "}
                <Link
                  href="/terms&conditions"
                  className="text-pink-600 underline mx-1"
                >
                  Terms & Conditions
                </Link>
                &
                <Link
                  href="/privacyStatement"
                  className="text-pink-600 underline mx-1"
                >
                  Privacy Statement
                </Link>
              </label>
            </div>

            <Button
              onClick={handleSignup}
              disabled={!acceptTerms || loading}
              className="w-full bg-pink-600 text-white hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed md:text-[1rem] text-xs"
            >
              {loading ? "Please wait..." : "Register Your Profile"}
            </Button>
          </motion.div>
        ) : (
          <motion.div
            key="otp"
            variants={otpVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="space-y-4"
          >
            <OtpVerify
              phone={phone}
              action="register"
              onSuccess={handleOtpSuccess}
              onResend={handleSignup}
              generatedOTP={devOtp}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </CardContent>
  );
}
