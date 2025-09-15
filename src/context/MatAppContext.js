// "use client";

// import { createContext, useContext, useState, useEffect } from "react";
// import { jwtDecode } from "jwt-decode";
// import { useRouter } from "next/navigation";

// const MatAppContext = createContext();

// export const MatAppProvider = ({ children }) => {
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [myInterests, setMyInterests] = useState([]);
//   const [profileComplete, setProfileComplete] = useState(false);

//   const router = useRouter();

//   const checkProfileCompletion = async () => {
//     const token = localStorage.getItem("matToken");
//     if (!token) return;

//     try {
//       const res = await fetch("/api/user/profile/isCompleted", {
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       });
//       const data = await res.json();
//       setProfileComplete(data.profileCompleted);
//     } catch (err) {
//       console.error("Failed to check profile completion:", err);
//       setProfileComplete(true); // default to true if error
//     }
//   };

//   const fetchProfile = async () => {
//     try {
//       const token = localStorage.getItem("matToken");
//       const res = await fetch("/api/user/myProfile", {
//         headers: {
//           Authorization: `Bearer ${token}`,
//           "Content-Type": "application/json",
//         },
//       });
//       const data = await res.json();
//       setMyInterests(data.data?.interests?.myInterests);
//     } catch (err) {
//       console.error("Error fetching profile:", err);
//     }
//   };

//   useEffect(() => {
//     const token = localStorage.getItem("matToken");
//     const isPremiumUser = localStorage.getItem("userPremium") === "true";

//     if (token) {
//       try {
//         const decoded = jwtDecode(token);
//         setUser({ user: { firstName: decoded.name, isPremiumUser } });

//         // Fetch profile and check completeness only after successful decoding
//         fetchProfile();
//         checkProfileCompletion();
//       } catch (err) {
//         console.error("Invalid token:", err);
//         setUser(null);
//       }
//     }

//     setLoading(false);
//   }, []);

//   const logout = () => {
//     localStorage.removeItem("matToken");
//     localStorage.removeItem("userPremium");
//     setUser(null);
//     router.push("/");
//   };

//   const login = (userData) => {
//     localStorage.setItem("matToken", userData.data.token);
//     localStorage.setItem("userPremium", userData.data.user.isPremiumUser);
//     setUser(userData.data);
//     const myIntrests = userData?.data?.user?.interests?.myInterests || [];
//     setMyInterests(myIntrests);
//   };

//   return (
//     <MatAppContext.Provider
//       value={{
//         user,
//         setUser,
//         logout,
//         login,
//         loading,
//         fetchProfile,
//         myInterests,
//         setMyInterests,
//         profileComplete,
//         checkProfileCompletion,
//       }}
//     >
//       {!loading && children}
//     </MatAppContext.Provider>
//   );
// };

// export const useMatAppContext = () => useContext(MatAppContext);

// PahadiPhere/src/context/MatAppContext.js

// PahadiPhere/src/context/MatAppContext.js
"use client";

import { createContext, useContext, useState, useEffect, useRef } from "react";
import { jwtDecode } from "jwt-decode";
import { useRouter, usePathname } from "next/navigation";
import { io } from "socket.io-client";
import toast from "react-hot-toast";

const MatAppContext = createContext();

// Socket instance ko globally declare karein, isse ye har component re-render par naya connect nahi hoga
let socket;
// Audio object ko client-side par hi banayein
const messageSound =
  typeof Audio !== "undefined"
    ? new Audio("/sounds/message-notification.mp3")
    : null;

export const MatAppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [myInterests, setMyInterests] = useState([]);
  const [profileComplete, setProfileComplete] = useState(false);
  const [profileData, setProfileData] = useState({});
  const [totalUnreadCount, setTotalUnreadCount] = useState(0); // Total unread messages count ke liye state
  // Add state to track which chat is currently open
  const [currentOpenChatUserId, setCurrentOpenChatUserId] = useState(null);


  const router = useRouter();
  const pathname = usePathname();
  const currentUserIdRef = useRef(null); // currentUserId ko ref mein store kiya
  const dev = process.env.NODE_ENV !== "production";
  // const hostname = dev
  //   ? "http://localhost:3000"
  //   : `https://${process.env.NEXT_PUBLIC_DEV_SERVER}`;

  const hostname = 'https://pahadiphere.com';

  // Function to play sound
  const playNotificationSound = () => {
    if (messageSound) {
      messageSound.currentTime = 0; // Rewind to start if already playing
      messageSound
        .play()
        .catch((e) => console.error("Error playing sound:", e));
    }
  };

  const checkProfileCompletion = async () => {
    const token = localStorage.getItem("matToken");
    if (!token) return;

    try {
      const res = await fetch("/api/user/profile/isCompleted", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setProfileComplete(data.profileCompleted);
    } catch (err) {
      console.error("Failed to check profile completion:", err);
      setProfileComplete(true);
    }
  };

  const fetchProfile = async () => {
    const token = localStorage.getItem("matToken");
    try {
      const res = await fetch("/api/user/myProfile", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      const data = await res.json();
      if (data?.data) {
        setMyInterests(data.data.interests?.myInterests || []);
        setProfileData(data.data);
        // currentUserIdRef ko update karein jab profile data load ho
        currentUserIdRef.current = data.data._id?.toString();
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
    }
  };

  useEffect(() => {
    const handleRouteChange = (url) => {

      const openChatUserId = localStorage.getItem("openChatUserId");
      if (!url.includes("/chat") && openChatUserId !== null) {
        if (!url.includes("userId"))
          localStorage.setItem("openChatUserId", "null");
      }
    };

    handleRouteChange(pathname);
   
  }, [pathname]);

  useEffect(() => {
    const token = localStorage.getItem("matToken");
    const userId = profileData?._id?.toString();

    if (!userId || !token) {
      console.log(
        "[MatAppContext] Skipping socket connection: userId or token not available."
      );
      if (socket && socket.connected) {
        console.log(
          "[MatAppContext] User logged out or token missing, disconnecting socket."
        );
        socket.disconnect();
      }
      return;
    }

    if (socket && socket.connected && socket.currentUserId === userId) {
      console.log("[MatAppContext] Socket already connected for this user.");
      return;
    }

    if (socket && (socket.currentUserId !== userId || !socket.connected)) {
      console.log(
        "[MatAppContext] Existing socket found but user ID mismatch or disconnected. Disconnecting old socket."
      );
      socket.disconnect();
    }

    console.log(
      `[MatAppContext] Attempting to connect Socket.IO for user ${userId} to ${hostname} with path /api/socketio`
    );
    socket = io(hostname, {
      path: "/api/socketio",
      auth: { token: token },
      transports: ["websocket"],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socket.currentUserId = userId;

    socket.on("connect", () => {
      console.log("[MatAppContext] Socket.IO Connected:", socket.id);
    });

    socket.on("disconnect", (reason) => {
      console.log("[MatAppContext] Socket.IO Disconnected:", reason);
      if (reason === "io server disconnect") {
        toast.error(
          "Disconnected from chat server: Authentication failed or expired. Please re-login."
        );
        router.push("/login");
      }
    });

    socket.on("connect_error", (err) => {
      console.error("[MatAppContext] Socket.IO Connection error:", err.message);
      if (err.message.includes("Authentication error")) {
        router.push("/login");
      }
    });

    // Global notification message event listener
    socket.on("newNotificationMessage", (newMessage) => {
      console.log(
        "[MatAppContext] Received new global notification message:",
        newMessage
      );
      const currentOpenChatId = localStorage.getItem("openChatUserId");

      // Only show notification if the user is not currently viewing this chat
      if (newMessage.sender.toString() !== currentOpenChatId) {
        playNotificationSound();

        const senderName = newMessage.senderName || "A user"; // Server se bheja gaya senderName use karein
        toast(
          (t) => (

            <>
            
              {/* Message */}
              <div className="flex-1 px-2 py-3">
                <p className="text-sm font-medium text-gray-900">
                  New message from {senderName}:
                </p>
                <p className="text-sm text-gray-500">
                  {newMessage.messageType === "image"
                    ? "🖼️ Image"
                    : newMessage.message?.substring(0, 30) +
                      (newMessage.message?.length > 30 ? "..." : "")}
                </p>
              </div>
  
              <button
                onClick={() => toast.dismiss(t.id)}
                className="p-3 text-gray-500 hover:text-gray-600 focus:outline-none"
              >
                X
              </button>
            </>
          ),
          { duration: 4000 }
        );
        
      }
    });

    socket.on("totalUnreadCount", (count) => {
      console.log("[MatAppContext] Received total unread count:", count);
      // Only update unread count if not currently viewing the chat with the sender
      // (This is a global count, so always update)
      setTotalUnreadCount(count);
    });

    // Cleanup on unmount or user change
    return () => {
      if (socket && socket.connected) {
        console.log(
          "[MatAppContext] Disconnecting socket on context unmount/user change."
        );
        socket.disconnect();
      }
    };
  }, [profileData?._id, router, hostname]);

  useEffect(() => {
    const token = localStorage.getItem("matToken");
    const isPremiumUser = localStorage.getItem("userPremium") === "true";

    if (token) {
      try {
        const decoded = jwtDecode(token);
        setUser({ user: { firstName: decoded.name, isPremiumUser } });
        fetchProfile(); // Profile fetch karein
        checkProfileCompletion();
      } catch (err) {
        console.error("Invalid token:", err);
        setUser(null);
      }
    }

    setLoading(false);
  }, []);

  const logout = () => {
    localStorage.removeItem("matToken");
    localStorage.removeItem("userPremium");
    setUser(null);
    setProfileData({});
    setMyInterests([]);
    setProfileComplete(false);
    setTotalUnreadCount(0);
    setCurrentOpenChatUserId(null); // Reset current open chat user ID on logout
    if (socket && socket.connected) {
      socket.disconnect();
    }
    router.push("/");
  };

  const login = async (userData) => {
    localStorage.setItem("matToken", userData.data.token);
    localStorage.setItem("userPremium", userData.data.user.isPremiumUser);

    const myIntrests = userData?.data?.user?.interests?.myInterests || [];
    setMyInterests(myIntrests);
    setUser(userData.data);
    setProfileData(userData?.data?.user);

    try {
      const res = await fetch("/api/user/profile/isCompleted", {
        headers: {
          Authorization: `Bearer ${userData.data.token}`,
        },
      });

      const data = await res.json();
      setProfileComplete(data.profileCompleted);

      if (!data.profileCompleted && userData.data.token) {
        router.push("/profile/2");
      } else {
        router.push("/home");
      }
    } catch (error) {
      console.error("Error checking profile status on login", error);
      logout();
      router.push("/");
    }
  };

  console.log(socket?.connected, "socket.connected");
  


  return (
    <MatAppContext.Provider
      value={{
        user,
        setUser,
        logout,
        login,
        loading,
        fetchProfile,
        myInterests,
        setMyInterests,
        profileComplete,
        checkProfileCompletion,
        profileData,
        setProfileData,
        socket,
        totalUnreadCount,
        setTotalUnreadCount,
        currentOpenChatUserId,
        setCurrentOpenChatUserId,
      }}
    >
      {!loading && children}
    </MatAppContext.Provider>
  );
};

export const useMatAppContext = () => useContext(MatAppContext);
