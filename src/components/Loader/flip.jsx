"use client";
import React from "react";

const Flip = () => {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="flex space-x-2">
        {/* First dot - dark pink */}
        <div
          className="w-6 h-6 bg-pink-600 rounded-full animate-bounce"
          style={{ animationDelay: "0ms" }}
        ></div>

        {/* Second dot - medium pink */}
        <div
          className="w-6 h-6 bg-pink-500 rounded-full animate-bounce"
          style={{ animationDelay: "150ms" }}
        ></div>

        {/* Third dot - light pink */}
        <div
          className="w-6 h-6 bg-pink-400 rounded-full animate-bounce"
          style={{ animationDelay: "300ms" }}
        ></div>
      </div>
    </div>
  );
};

export default Flip;
