"use client";
import { FaWhatsapp } from "react-icons/fa";
import { usePathname } from "next/navigation";

export default function WhatsappButton() {
  const pathname = usePathname();
  const isChatPage = pathname === "/chat";
  return (
    <>
      {isChatPage ? (
        <div></div>
      ) : (
        <a
          href="https://wa.me/9821155094" // Replace with actual WhatsApp number like: https://wa.me/919999999999
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-5 right-5 z-50 bg-green-500 hover:bg-green-600 text-white p-4 rounded-full shadow-lg transition-all"
          aria-label="Chat on WhatsApp"
        >
          <FaWhatsapp size={32} />
        </a>
      )}
    </>
  );
}
