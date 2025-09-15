'use client';

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import axios from "axios";

export default function AdminLogin() {
  const [form, setForm] = useState({ username: "", password: "" });
  const router = useRouter();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      const res = await axios.post("/api/admin/login", form);
      localStorage.setItem("matAdminToken", res.data.token);
      toast.success("Login successful");
      router.push("/admin/allProfiles");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-sm bg-white p-6 rounded shadow">
        <h2 className="text-xl font-bold mb-4 text-center">Admin Login</h2>
        <Input
          name="username"
          placeholder="Username"
          onChange={handleChange}
          className="mb-3"
        />
        <Input
          name="password"
          placeholder="Password"
          type="password"
          onChange={handleChange}
          className="mb-3"
        />
        <Button onClick={handleSubmit} className="w-full bg-pink-600 hover:bg-pink-700 text-white">
          Login
        </Button>
      </div>
    </div>
  );
}
