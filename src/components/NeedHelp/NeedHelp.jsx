"use client";
import { FaWhatsapp, FaPhoneAlt } from "react-icons/fa";

export default function HelpMarqueeLTR() {
  return (
    <div className="relative w-full overflow-hidden mt-5">
      <div className="marquee-wrapper">
        <div className="marquee-content flex items-center gap-6 whitespace-nowrap text-pink-800 text-xs md:text-base px-4">
          {[...Array(10)].map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-2 md:gap-4 min-w-max shadow bg-pink-100 px-6 py-2 rounded"
            >
              <div className="flex gap-2">
                <button className="p-2 shadow-lg bg-pink-200 rounded"><FaWhatsapp className="text-green-600" /></button>
                 <button className="p-2 shadow-lg bg-pink-200 rounded"><FaPhoneAlt className="text-pink-600" /></button>
              </div>
              <span className="text-base md:text-lg font-semibold">Need Help?</span>
              <span>Sampark Karein</span>

              <span className="flex items-center gap-2">
                <a href="tel:+919821155094" className="hover:text-pink-600">
                  +91 9821155094
                </a>
                <span className="text-gray-400">|</span>
                <a href="tel:+917453917342" className="hover:text-pink-600">
                  +91 7453917342
                </a>
              </span>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        .marquee-wrapper {
          display: flex;
          width: 100%;
        }

        .marquee-content {
          display: inline-flex;
          animation: marquee-right 120s linear infinite;
        }

        @keyframes marquee-right {
          0% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(-100%);
          }
        }
      `}</style>
    </div>
  );
}
