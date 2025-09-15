"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function AddProfile() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    profileFor: "",
    email: "",
    password: "",
    phone: "",
    dob: "",
    gender: "",
    caste: "",
    gotra: "",
    manglik: "",
    maritalStatus: "",
    height: "",
    weight: "",
    bloodGroup: "",
    education: "",
    occupation: "",
    company: "",
    jobTitle: "",
    income: "",
    fatherName: "",
    motherName: "",
    brothers: "",
    sisters: "",
    city: "",
    nativePlace: "",
    lookingFor: "",
    ageRange: "",
    heightRange: "",
    images: []
  });

  const requiredFields = [
    "firstName", "lastName", "profileFor", "email", "password", "phone", "dob", "gender",
    "maritalStatus", "education", "occupation", "city"
  ];

  const validateEmail = (email) => /\S+@\S+\.\S+/.test(email);
  const validatePhone = (phone) => /^\d{10}$/.test(phone);
  const validatePassword = (password) => password.length >= 6;

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setFormData((prev) => ({ ...prev, images: Array.from(files) }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async () => {
    for (const field of requiredFields) {
      if (!formData[field]) {
        toast.error(`${field} is required.`);
        return;
      }
    }
    if (!validateEmail(formData.email)) {
      toast.error("Invalid email format");
      return;
    }
    if (!validatePhone(formData.phone)) {
      toast.error("Phone must be 10 digits");
      return;
    }
    if (!validatePassword(formData.password)) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    const data = new FormData();
    for (const key in formData) {
      if (key === "images") {
        formData.images.forEach((file) => data.append("images", file));
      } else {
        data.append(key, formData[key]);
      }
    }

    try {
      const res = await axios.post("/api/admin/addProfile", data);
      toast.success("Profile added successfully");
      router.push("/admin/allProfiles");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to add profile");
    }
  };

  const Section = ({ title, children }) => (
    <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
      <h2 className="text-2xl font-semibold text-pink-700 mb-4 border-b pb-2">{title}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{children}</div>
    </div>
  );

  const renderRequired = (name) => requiredFields.includes(name);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-10">
      <h1 className="text-3xl font-bold text-pink-700 text-center">Add New Matrimonial Profile</h1>

      <Section title="Basic Info">
        <Input name="firstName" placeholder="First Name *" onChange={handleChange} required={renderRequired("firstName")} />
        <Input name="lastName" placeholder="Last Name *" onChange={handleChange} required={renderRequired("lastName")} />
        <Input name="profileFor" placeholder="Profile For *" onChange={handleChange} required={renderRequired("profileFor")} />
        <Input name="email" placeholder="Email *" type="email" onChange={handleChange} required={renderRequired("email")} />
        <Input name="password" placeholder="Password *" type="password" onChange={handleChange} required={renderRequired("password")} />
        <Input name="phone" placeholder="Phone Number *" onChange={handleChange} required={renderRequired("phone")} />
        <Input name="dob" placeholder="Date of Birth *" type="date" onChange={handleChange} required={renderRequired("dob")} />
        <select name="gender" onChange={handleChange} className="border border-gray-300 rounded-md p-2" required={renderRequired("gender")}>
          <option value="">Select Gender *</option>
          <option>Male</option>
          <option>Female</option>
          <option>Other</option>
        </select>
      </Section>

      <Section title="Personal Details">
        <Input name="caste" placeholder="Caste" onChange={handleChange} />
        <Input name="gotra" placeholder="Gotra" onChange={handleChange} />
        <select name="manglik" onChange={handleChange} className="border border-gray-300 rounded-md p-2">
          <option value="">Manglik</option>
          <option>Yes</option>
          <option>No</option>
          <option>Don't Know</option>
        </select>
        <select name="maritalStatus" onChange={handleChange} className="border border-gray-300 rounded-md p-2" required={renderRequired("maritalStatus")}>
          <option value="">Marital Status *</option>
          <option>Single</option>
          <option>Divorced</option>
          <option>Widow</option>
          <option>Widower</option>
        </select>
        <Input name="height" placeholder="Height (e.g. 5'8)" onChange={handleChange} />
        <Input name="weight" placeholder="Weight (in kg)" onChange={handleChange} />
        <Input name="bloodGroup" placeholder="Blood Group" onChange={handleChange} />
      </Section>

      <Section title="Education & Career">
        <Input name="education" placeholder="Education *" onChange={handleChange} required={renderRequired("education")} />
        <select name="occupation" onChange={handleChange} className="border border-gray-300 rounded-md p-2" required={renderRequired("occupation")}>
          <option value="">Occupation *</option>
          <option>Govt Job</option>
          <option>Private Job</option>
          <option>Business</option>
          <option>Self-employed</option>
        </select>
        <Input name="company" placeholder="Company" onChange={handleChange} />
        <Input name="jobTitle" placeholder="Job Title" onChange={handleChange} />
        <Input name="income" placeholder="Income" onChange={handleChange} />
      </Section>

      <Section title="Family Details">
        <Input name="fatherName" placeholder="Father's Name" onChange={handleChange} />
        <Input name="motherName" placeholder="Mother's Name" onChange={handleChange} />
        <Input name="brothers" placeholder="No. of Brothers" onChange={handleChange} />
        <Input name="sisters" placeholder="No. of Sisters" onChange={handleChange} />
      </Section>

      <Section title="Location & Contact">
        <Input name="city" placeholder="City *" onChange={handleChange} required={renderRequired("city")} />
        <Input name="nativePlace" placeholder="Native Place" onChange={handleChange} />
      </Section>

      <Section title="Partner Preferences">
        <select name="lookingFor" onChange={handleChange} className="border border-gray-300 rounded-md p-2">
          <option value="">Looking For</option>
          <option>Brahmin</option>
          <option>Rajput</option>
          <option>Any</option>
        </select>
        <Input name="ageRange" placeholder="Age Range (e.g. 25-30)" onChange={handleChange} />
        <Input name="heightRange" placeholder="Height Range (e.g. 5'3 - 5'8)" onChange={handleChange} />
      </Section>

      <Section title="Photos & Media">
        <div className="md:col-span-2">
          <label className="block font-medium text-sm mb-1">Upload Images</label>
          <input
            type="file"
            name="images"
            multiple
            accept="image/*"
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-md p-2"
          />
        </div>
      </Section>

      <div className="text-center">
        <Button
          onClick={handleSubmit}
          className="bg-pink-600 hover:bg-pink-700 text-white px-8 py-3 rounded-xl text-lg shadow-lg"
        >
          Submit Profile
        </Button>
      </div>
    </div>
  );
}
