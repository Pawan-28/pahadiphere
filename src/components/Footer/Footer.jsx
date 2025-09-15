"use client";
import Image from "next/image";
import Link from "next/link";
import {
  FaFacebookSquare,
  FaInstagram,
  FaLinkedin,
  FaTwitterSquare,
  FaYoutubeSquare,
} from "react-icons/fa";
import Logo from "../../../public/uploads/LogoWebPahadiPhere.png";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();
  const isChatPage = pathname === "/chat";
  return (
    <>
      {!isChatPage && (
        <footer className="bg-pink-500 text-white py-8 px-4 mt-5 border-t border-pink-300">
          <div className="max-w-7xl mx-auto flex flex-col lg:flex-row justify-start lg:justify-between items-start md:items-center gap-2 md:gap-6">
            {/* Logo Section */}
            <div className="flex flex-col items-center md:items-start w-full md:w-auto md:border-0 pb-1 md:pb-0 border-b-1">
              <Link
                href="/"
                className="text-2xl font-bold text-white tracking-wide"
              >
                <Image
                  src={Logo}
                  height={30}
                  width={90}
                  alt="Pahadi Phere Logo"
                />
              </Link>
            </div>

            {/* Navigation Links Row */}
            <div className="flex flex-wrap md:flex-row flex-col gap-0 md:gap-5 justify-center md:text-sm text-xs font-medium border-b-1 md:border-0 w-full md:w-auto pb-2">
              <Link
                href="/"
                className="hover:underline text-sm md:text-lg hover:text-white/90"
              >
                Home
              </Link>
              <p className="hidden md:block text-lg">|</p>
              <Link
                href="/about"
                className="hover:underline text-sm md:text-lg hover:text-white/90"
              >
                About Us
              </Link>
              <p className="hidden md:block text-lg">|</p>
              <Link
                href="/contactUs"
                className="hover:underline text-sm md:text-lg hover:text-white/90"
              >
                Contact Us
              </Link>
              <p className="hidden md:block text-lg">|</p>
              <Link
                href="/terms&conditions"
                className="hover:underline text-sm md:text-lg hover:text-white/90"
              >
                Terms and Conditions
              </Link>
              <p className="hidden md:block text-lg">|</p>
              <Link
                href="/privacyStatement"
                className="hover:underline text-sm md:text-lg hover:text-white/90"
              >
                Privacy Statement
              </Link>
            </div>

            {/* Social Icons */}
            <div className="text-left md:text-center lg:text-right">
              <h4 className="text-sm md:text-lg font-semibold mb-2">
                Connect With Us!
              </h4>
              <div className="flex justify-center lg:justify-end gap-3">
                {[
                  {
                    href: "https://www.facebook.com/share/151MyJEo2x/",
                    icon: <FaFacebookSquare className="text-blue-600" />,
                  },
                  {
                    href: "https://www.instagram.com/pahadiphere?igsh=czFnbzBlbmVoOTAz",
                    icon: <FaInstagram className="text-pink-500" />,
                  },
                  {
                    href: "https://www.linkedin.com/company/pahadiphere-com/?viewAsMember=true",
                    icon: <FaLinkedin className="text-blue-700" />,
                  },
                  {
                    href: "https://twitter.com",
                    icon: <FaTwitterSquare className="text-sky-500" />,
                  },
                  {
                    href: "https://youtube.com",
                    icon: <FaYoutubeSquare className="text-red-600" />,
                  },
                ].map((item, idx) => (
                  <Link
                    key={idx}
                    href={item.href}
                    target="_blank"
                    className="bg-white rounded-full p-1.5 hover:scale-110 transition"
                  >
                    {item.icon}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </footer>
      )}
    </>
  );
}
