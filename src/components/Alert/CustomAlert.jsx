"use client";
import { useEffect, useState } from "react";

export default function Alert({ message }) {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShow(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  if (!show) return null;

  return (
    <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-pink-100 text-pink-800 border border-pink-300 shadow-md rounded-md px-4 py-2 z-50 w-[90%] sm:w-auto text-center">
      {message}
    </div>
  );
}
