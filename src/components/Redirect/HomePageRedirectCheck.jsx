"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function HomePageRedirectCheck() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("matToken");

    if (token) {
      router.replace("/home");
    }
  }, [router]);

  return null; // This component only handles redirect
}
