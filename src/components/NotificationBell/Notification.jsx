import { FaBell, FaTimes } from "react-icons/fa";
import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useMatAppContext } from "@/context/MatAppContext";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const { socket } = useMatAppContext();
  const popupRef = useRef(null); // Ref for the popup
  const pathname = usePathname(); // Get current pathname

  // Fetch notifications when popup opens
  useEffect(() => {
    if (open) {
      setLoading(true);
      const token = localStorage.getItem("matToken");
      axios
        .get("/api/notifications", {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          // Defensive: try to find the array in the response
          let arr = [];
          if (Array.isArray(res.data.data)) {
            arr = res.data.data;
          } else if (Array.isArray(res.data.data.notifications)) {
            arr = res.data.data.notifications;
          } else if (Array.isArray(res.data.notifications)) {
            arr = res.data.notifications;
          }
          setNotifications(arr);
        })
        .finally(() => setLoading(false));
      // Mark all as read
      axios.patch("/api/notifications/update-notification-read", null, {
        headers: { Authorization: `Bearer ${token}` },
      });
    }
  }, [open]);

  // Listen for real-time notification
  useEffect(() => {
    if (!socket) return;
    const handler = (notif) => {
      setNotifications((prev) => [notif, ...prev]);
    };
    socket.on("profileViewed", handler);
    return () => socket.off("profileViewed", handler);
  }, [socket]);

  // Close popup when clicking outside
  useEffect(() => {
    if (!open) return;
    function handleClickOutside(event) {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  // Close popup when page redirects/navigates
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Count unread notifications
  const unreadCount = Array.isArray(notifications)
    ? notifications.filter((n) => !n.read).length
    : 0;

  // Helper to format time as 'x min ago', '1 hr ago', etc.
  function formatTimeAgo(dateString) {
    const now = new Date();
    const date = new Date(dateString);
    const diff = Math.floor((now - date) / 1000); // in seconds
    if (diff < 60) return "just now";
    if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} hr ago`;
    if (diff < 172800) return "1 day ago";
    return `${Math.floor(diff / 86400)} days ago`;
  }

  return (
    <div className="relative mt-2 text-white">
      <button onClick={() => setOpen((o) => !o)} className="relative">
        <FaBell size={22} />
        {/* Only show badge if there are unread notifications and popup is closed */}
        {unreadCount > 0 && !open && (
          <span className="absolute -top-1 -right-2 bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full shadow">
            {unreadCount}
          </span>
        )}
      </button>
      {open && (
        <div
          ref={popupRef}
          className="fixed left-1/2 top-16 w-96 bg-white shadow-lg rounded-lg p-4 z-50 max-h-[70vh] overflow-y-auto transform -translate-x-1/2 md:left-auto md:right-4 md:transform-none"
        >
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-bold text-pink-700">Notifications</h3>
            <button
              onClick={() => setOpen(false)}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              type="button"
              aria-label="Close notifications"
            >
              <FaTimes size={16} />
            </button>
          </div>
          {loading ? (
            <div>Loading...</div>
          ) : (
            <div>
              {notifications.length === 0 && (
                <div className="text-gray-400">No notifications.</div>
              )}
              {notifications.map((n) => (
                <div
                  key={n._id}
                  className={
                    (n.read ? "bg-white" : "bg-gray-100") +
                    " border text-pink-700 p-2 my-1 rounded transition-colors duration-200"
                  }
                >
                  {n.from ? (
                    <Link
                      href={
                        n.message.trim().endsWith("send a text?") && n.from
                          ? `/chat?userId=${n.from}`
                          : n.message.trim().endsWith("mobile number.")
                          ? "/request"
                          : "#"
                      }
                      className="hover:underline text-pink-700"
                      title="View user details"
                    >
                      {n.message}
                    </Link>
                  ) : (
                    n.message
                  )}
                  <div className="text-xs text-gray-400 flex items-center">
                    {formatTimeAgo(n.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
