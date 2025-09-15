"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  FaUserCircle,
  FaSignOutAlt,
  FaChevronRight,
  FaBars,
  FaTimes,
  FaCrown,
  FaBell,
} from "react-icons/fa";
import { usePathname } from "next/navigation";
import { useMatAppContext } from "@/context/MatAppContext";
import Image from "next/image";
import SubscriptionModal from "../SubscriptionModal/SubscriptionModal";
import Logo from "../../../public/uploads/LogoWebPahadiPhere.png";
import { NotificationBell } from "../NotificationBell/Notification";
import { CiMail } from "react-icons/ci";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout, profileComplete, totalUnreadCount } =
    useMatAppContext();
  const [showModal, setShowModal] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isPremium = user?.user?.isPremiumUser;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const defaultLinks = [
    { href: "/about", label: "About Us" },
    { href: "/contactUs", label: "Contact Us" },
  ];

  const desktopLinks = user
    ? profileComplete
      ? [
          { href: "/home", label: "My Dashboard" },
          { href: "/shownInterest", label: "Interest" },
          { href: "/request", label: "Request" },
          { href: "/chat", label: "Chat" },
          ...defaultLinks,
        ]
      : []
    : [{ href: "/", label: "Home" }, ...defaultLinks];

  return (
    <>
      <header
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
          scrolled
            ? "bg-pink-500/70 backdrop-blur-md border-b border-white/20"
            : isHome
            ? "bg-transparent"
            : "bg-pink-500"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between sm:gap-3">
          <Link href="/">
            <div>
              <Image src={Logo} alt="Logo" width={150} height={30} />
              {/* <img src={Logo} alt="Logo" /> */}
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center space-x-6 text-white font-medium">
            {desktopLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={`hover:text-pink-300 transition ${
                  pathname === href ? "underline" : ""
                } relative`}
              >
                {label}
                {/* Show unread badge on Chat link */}
                {label === "Chat" && totalUnreadCount > 0 && (
                  <span
                    className="absolute -top-2 -right-4 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow"
                    aria-label={`${totalUnreadCount} unread messages`}
                  >
                    {totalUnreadCount}
                  </span>
                )}
              </Link>
            ))}

            {/* Profile Incomplete Users Only See Logout */}
            {user && (
              <>
                <div
                  className="relative cursor-pointer"
                  onMouseEnter={() => setHovering(true)}
                  onMouseLeave={() => setHovering(false)}
                >
                  <div className="flex items-center gap-1 hover:text-pink-300">
                    <FaUserCircle size={25} />
                    <span className="font-medium">
                      {user?.user?.firstName || "Guest"}
                    </span>
                    <FaChevronRight
                      size={12}
                      className={`transition-transform duration-300 ${
                        hovering ? "rotate-90" : "rotate-0"
                      }`}
                    />
                  </div>
                  {hovering && (
                    <div className="absolute right-0 w-40 bg-white shadow-lg border rounded-lg py-1 px-1 z-50 text-sm text-gray-700">
                      <button
                        onClick={() => {
                          logout();
                          setHovering(false);
                        }}
                        className="block w-full px-4 py-2 hover:bg-pink-200 border rounded-lg cursor-pointer border-pink-500 text-pink-500 text-center"
                      >
                        Logout <FaSignOutAlt size={15} className="inline" />
                      </button>
                    </div>
                  )}
                </div>
                <NotificationBell />
              </>
            )}

            {/* Premium & Profile Complete */}
            {user && profileComplete && !isPremium && (
              <button
                onClick={() => setShowModal(true)}
                className="px-4 py-2 bg-pink-100 text-pink-500 border border-pink-800 rounded-xl shadow-lg hover:bg-pink-300 hover:text-white transition-all"
              >
                Upgrade to Premium
              </button>
            )}
            {user && profileComplete && isPremium && (
              <div className="flex items-center gap-2 bg-gradient-to-r from-pink-300 to-pink-300 via-pink-500 text-white py-2 px-4 rounded-lg shadow-lg border border-white">
                <FaCrown size={20} />
                <span>Premium Member</span>
              </div>
            )}
          </nav>

          {/* Mobile Nav */}
          <div className="lg:hidden flex gap-3 items-center">
            <Link
              href="/chat"
              className="text-2xl text-white relative"
              // onClick={() => setMenuOpen(true)}
            >
              <CiMail className="text-white" size={30} />
              {/* Show unread badge on Chat icon in mobile menu Link if user is logged in */}
              {user && profileComplete && totalUnreadCount > 0 && (
                <span
                  className="absolute -top-1 -right-2 bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full shadow"
                  aria-label={`${totalUnreadCount} unread messages`}
                >
                  {totalUnreadCount}
                </span>
              )}
            </Link>
            {isPremium && profileComplete && (
              <button className="px-1 py-1 text-pink-500 border border-pink-100 rounded text-xs shadow bg-gradient-to-r from-pink-300 to-pink-300 via-pink-500">
                <FaCrown className="text-white" size={20} />
              </button>
            )}
            <NotificationBell />

            {user && profileComplete && !isPremium && (
              <button
                onClick={() => setShowModal(true)}
                className="px-3 py-1 bg-pink-100 text-pink-500 border border-pink-800 rounded-lg text-xs shadow hover:bg-pink-300 hover:text-white"
              >
                Upgrade
              </button>
            )}
            <button
              className="text-2xl text-white relative"
              onClick={() => setMenuOpen(true)}
            >
              <FaBars />
              {/* Show unread badge on Chat icon in mobile menu button if user is logged in */}
              {/* {user && profileComplete && totalUnreadCount > 0 && (
                <span
                  className="absolute -top-1 -right-2 bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full shadow"
                  aria-label={`${totalUnreadCount} unread messages`}
                >
                  {totalUnreadCount}
                </span>
              )} */}
            </button>
          </div>
        </div>
      </header>

      {/* Slide-in Mobile Menu */}
      <div
        className={`fixed top-0 right-0 h-full w-[70vw] bg-white shadow-lg z-[100] transform transition-transform duration-300 ease-in-out ${
          menuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex justify-end p-4">
          <button onClick={() => setMenuOpen(false)}>
            <FaTimes size={24} className="text-pink-600 hover:text-pink-800" />
          </button>
        </div>

        <div className="flex flex-col space-y-6 px-6 text-pink-600 font-semibold text-lg">
          {user &&
            profileComplete &&
            desktopLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className="hover:text-pink-700 relative"
              >
                {label}
                {/* Show unread badge on Chat link in mobile menu */}
                {label === "Chat" && totalUnreadCount > 0 && (
                  <span
                    className="absolute -top-2 -right-4 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow"
                    aria-label={`${totalUnreadCount} unread messages`}
                  >
                    {totalUnreadCount}
                  </span>
                )}
              </Link>
            ))}
        </div>

        <div className="mt-8 px-6 border-t pt-6">
          {user ? (
            <button
              onClick={() => {
                logout();
                setMenuOpen(false);
              }}
              className="w-full bg-pink-500 text-white py-2 rounded-lg hover:bg-pink-600 transition"
            >
              Logout
            </button>
          ) : (
            <p className="text-center text-sm text-pink-500">
              Please login to continue.
            </p>
          )}
        </div>
      </div>

      <SubscriptionModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
      />
    </>
  );
}
