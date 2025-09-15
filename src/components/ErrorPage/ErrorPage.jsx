"use client";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function ErrorPage({ errorCode = "Oopss!!", message = "Page Not Found" , btnShow }) {
  console.log("Error Code Received:", errorCode);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-100 via-white to-pink-200 p-6 mt-[-5rem]">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="max-w-md w-full bg-white/60 backdrop-blur-md rounded-2xl shadow-2xl p-10 border border-white/40"
      >
        <div className="text-center">
          <h1 className="text-6xl font-extrabold text-pink-600">{errorCode}</h1>
          <p className="text-lg mt-4 text-gray-700">{message}</p>
         {errorCode==="404"? <p className="mt-2 text-sm text-gray-500">Sorry, the page you are looking for doesn’t exist or has been moved.</p>
                 : <p className="mt-2 text-sm text-gray-500">There is some problem accessing this page.</p>}
          <Link href="/" passHref>
            {btnShow===false?null : <Button className="mt-6 bg-pink-600 hover:bg-pink-700 text-white">
              Go Back Home
            </Button>}
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
