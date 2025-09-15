"use client";
import React, { useEffect, useState, useRef } from "react";
import { useMatAppContext } from "@/context/MatAppContext";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Paperclip, Smile, Send, ArrowLeft, Download } from "lucide-react"; // Added Download
import axios from "axios";
import toast from "react-hot-toast";
import SubscriptionModal from "@/components/SubscriptionModal/SubscriptionModal";
import Flip from "@/components/Loader/flip";
import { X } from "lucide-react";
import Image from "next/image";

const ChatV2 = () => {
  const emojis = [
    "😀",
    "😂",
    "😍",
    "😎",
    "😭",
    "👍",
    "🎉",
    "🔥",
    "❤️",
    "🙏",
    "😅",
    "🥳",
    "😇",
    "😜",
    "🤩",
    "😢",
    "😡",
    "😱",
    "🤔",
    "🙌",
  ];

  const { socket, profileData } = useMatAppContext();

  const currentUserId = profileData?._id?.toString();

  const [partners, setPartners] = useState([]);
  const [selectedPartner, setSelectedPartner] = useState(null);
  const [chatHistory, setChatHistory] = useState({});
  const chatEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [input, setInput] = useState("");
  const [imageToUpload, setImageToUpload] = useState(null);
  const [loadingChatHistory, setLoadingChatHistory] = useState(false);
  const [loadingMoreMessages, setLoadingMoreMessages] = useState(false);
  const fileInputRef = useRef(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [unreadCounts, setUnreadCounts] = useState({});
  const [hasSentFirstMessage, setHasSentFirstMessage] = useState(false);
  const [isMobileChatOpen, setIsMobileChatOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingPremium, setIsCheckingPremium] = useState(false);
  const [modalImage, setModalImage] = useState(null);

  // Infinite scroll state
  const [hasMoreMessages, setHasMoreMessages] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [isLoadingOlderMessages, setIsLoadingOlderMessages] = useState(false);
  const [scrollPosition, setScrollPosition] = useState(0);

  const searchParams = useSearchParams();
  const userIdFromQuery = searchParams.get("userId");
  const token =
    typeof window !== "undefined" ? localStorage.getItem("matToken") : null;

  const router = useRouter();
  const pathname = usePathname();

  const handleSelectPartner = (partner) => {
    setSelectedPartner(partner);
    router.replace(`${pathname}?userId=${partner._id || partner.id}`);
    localStorage.setItem("openChatUserId", partner._id || partner.id);
    // Reset pagination when switching partners
    setCurrentPage(0);
    setHasMoreMessages(true);
    // setChatHistory({ messages: [] });
    // On mobile, open the chat view only when partner is selected
    if (window.innerWidth <= 768 && partner) {
      setIsMobileChatOpen(true);
    }
  };

  // Handle clearing chat when no partner is selected
  const handleClearChat = () => {
    setSelectedPartner(null);
    setChatHistory({ messages: [] });
    setCurrentPage(0);
    setHasMoreMessages(true);
    router.replace(pathname);
    localStorage.removeItem("openChatUserId");
    setIsMobileChatOpen(false);
  };

  // Fetch partners on mount
  useEffect(() => {
    if (!token) return;
    setIsLoading(true);
    fetch("/api/user/chatPartners", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setPartners(data.data || []);
        if (data.data) {
          const initialCounts = {};
          data.data.forEach((p) => {
            initialCounts[p._id || p.id] = p.unreadCount || 0;
          });
          setUnreadCounts(initialCounts);
        }
        setIsLoading(false);
      });
  }, [token]);

  // Fetch selected partner if not in partners list
  useEffect(() => {
    if (!userIdFromQuery) return;
    if (
      partners.some(
        (p) => p._id === userIdFromQuery || p.id === userIdFromQuery
      )
    )
      return;

    fetch(`/api/user/details/${userIdFromQuery}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data && data.data) {
          const payload = {
            image: data.data.media?.images?.[0],
            name: data.data.firstName + " " + data.data.lastName,
            _id: data.data._id,
            lastMessageTimestamp: new Date().toISOString(),
          };
          setPartners((prev) => [payload, ...prev]);
        }
      });
  }, [userIdFromQuery, partners, token]);

  // Auto-select the partner if userId is in query params
  useEffect(() => {
    if (partners.length && userIdFromQuery) {
      const found = partners.find(
        (p) => p._id === userIdFromQuery || p.id === userIdFromQuery
      );
      if (found) setSelectedPartner(found);
    } else if (!userIdFromQuery) {
      // Clear messages when no userId is in params
      setSelectedPartner(null);
      setChatHistory({ messages: [] });
      setCurrentPage(0);
      setHasMoreMessages(true);
    }
  }, [partners, userIdFromQuery]);

  // Fetch chat history when partner changes
  useEffect(() => {
    if (!selectedPartner || !currentUserId) {
      // Clear chat history when no partner is selected
      setChatHistory({ messages: [] });
      return;
    }
    
    setLoadingChatHistory(true);
    setCurrentPage(0);
    setHasMoreMessages(true);
    
    fetch(`/api/messages?partnerId=${selectedPartner._id}&page=0&limit=20`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setChatHistory(data || { messages: [] });
        setHasMoreMessages(data.hasMore || false);
        // Check if the current user has sent any message
        const hasSent = (data.messages || []).some(
          (msg) => msg.sender === currentUserId
        );
        setHasSentFirstMessage(hasSent);
        !hasSent && setInput("I am interested in your profile.");
        setLoadingChatHistory(false);
        
        // Scroll to bottom after messages are loaded
        setTimeout(() => {
          scrollToBottomWithRetry();
        }, 200);
      })
      .catch((error) => {
        console.error("Error fetching chat history:", error);
        setLoadingChatHistory(false);
      });
  }, [selectedPartner, currentUserId, token]);

  // Load more messages function
  const loadMoreMessages = async () => {
    if (!selectedPartner || !currentUserId || !hasMoreMessages || isLoadingOlderMessages) return;
    
    setIsLoadingOlderMessages(true);
    const nextPage = currentPage + 1;
    
    // Store current scroll position and height
    const chatContainer = chatContainerRef.current;
    const scrollHeightBefore = chatContainer?.scrollHeight || 0;
    const scrollTopBefore = chatContainer?.scrollTop || 0;
    
    try {
      const response = await fetch(`/api/messages?partnerId=${selectedPartner._id}&page=${nextPage}&limit=20`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      const data = await response.json();
      
      if (data.success && data.messages) {
        setChatHistory(prev => ({
          ...prev,
          messages: [...data.messages, ...(prev.messages || [])]
        }));
        setHasMoreMessages(data.hasMore || false);
        setCurrentPage(nextPage);
        
        // Restore scroll position after new messages are loaded
        setTimeout(() => {
          if (chatContainer) {
            const scrollHeightAfter = chatContainer.scrollHeight;
            const scrollHeightDifference = scrollHeightAfter - scrollHeightBefore;
            chatContainer.scrollTop = scrollTopBefore + scrollHeightDifference;
          }
        }, 100);
      }
    } catch (error) {
      console.error("Error loading more messages:", error);
      toast.error("Failed to load more messages");
    } finally {
      setIsLoadingOlderMessages(false);
    }
  };

  // Scroll event handler for infinite scroll
  const handleScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    setScrollPosition(scrollTop);
    
    // Load more messages when user scrolls near the top
    // Only load if we're not at the bottom (which means user is viewing recent messages)
    const isNearBottom = scrollTop + clientHeight >= scrollHeight - 20;
    if (scrollTop < 100 && hasMoreMessages && !isLoadingOlderMessages && !isNearBottom) {
      loadMoreMessages();
    }
    
    // Also load when user scrolls to the very top
    if (scrollTop === 0 && hasMoreMessages && !isLoadingOlderMessages) {
      loadMoreMessages();
    }
  };

  // Function to scroll to bottom
  const scrollToBottom = () => {
    const chatContainer = chatContainerRef.current;
    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  };

  // Function to scroll to bottom with retry (for when images are loading)
  const scrollToBottomWithRetry = (retries = 3) => {
    const chatContainer = chatContainerRef.current;
    if (chatContainer && retries > 0) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
      
      // Retry after a short delay in case images are still loading
      setTimeout(() => {
        const newScrollTop = chatContainer.scrollTop;
        const newScrollHeight = chatContainer.scrollHeight;
        if (newScrollTop + chatContainer.clientHeight < newScrollHeight - 10) {
          scrollToBottomWithRetry(retries - 1);
        }
      }, 100);
    }
  };

  // Function to scroll to bottom when mobile chat opens
  const scrollToBottomOnMobileOpen = () => {
    setTimeout(() => {
      scrollToBottomWithRetry();
    }, 300);
    // if (window.innerWidth <= 768 && isMobileChatOpen) {
    // }
  };

  useEffect(() => {
    // Auto-scroll to bottom on initial load or when switching partners
    const chatContainer = chatContainerRef.current;
    if (chatContainer && chatHistory?.messages?.length > 0) {
      // Use setTimeout to ensure DOM is fully rendered
      setTimeout(() => {
        scrollToBottomWithRetry();
      }, 100);
    }
  }, [ selectedPartner]);

  // Handle mobile chat opening
  useEffect(() => {
    if ( chatHistory?.messages?.length > 0) {
      scrollToBottomOnMobileOpen();
    }
  }, []);

  // Separate effect for auto-scroll when new messages arrive (but only if user is near bottom)
  useEffect(() => {
    const chatContainer = chatContainerRef.current;
    if (chatContainer && chatHistory?.messages?.length > 0) {
      const { scrollTop, scrollHeight, clientHeight } = chatContainer;
      const isNearBottom = scrollTop + clientHeight >= scrollHeight - 100;
      
      // Only auto-scroll if user is already near the bottom (for new incoming messages)
      if (isNearBottom) {
        setTimeout(() => {
          scrollToBottom();
        }, 50);
      }
    }
  }, [chatHistory.messages]);

  // For rendering, ensure the selected partner is at the top and no duplicates
  const uniquePartners = [];
  const seen = new Set();
  if (selectedPartner) {
    uniquePartners.push(selectedPartner);
    seen.add(selectedPartner._id || selectedPartner.id);
  }
  partners.forEach((p) => {
    const id = p._id || p.id;
    if (!seen.has(id)) {
      uniquePartners.push(p);
      seen.add(id);
    }
  });

  // Dummy last message and time for demo
  const getLastMessage = (partner) => {
    // You can replace this with actual last message logic
    return "No messages yet.";
  };
  const getLastMessageTime = (partner) => {
    return new Date(partner.lastMessageTimestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Function to format date for chat separators
  const formatChatDate = (date) => {
    const today = new Date();
    const messageDate = new Date(date);
    
    // Reset time to compare only dates
    const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const messageDateOnly = new Date(messageDate.getFullYear(), messageDate.getMonth(), messageDate.getDate());
    
    const diffTime = todayDate - messageDateOnly;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return "Today";
    } else if (diffDays === 1) {
      return "Yesterday";
    } else if (diffDays === 2) {
      return "Day before yesterday";
    } else if (diffDays < 7) {
      return messageDate.toLocaleDateString('en-US', { weekday: 'long' });
    } else {
      return messageDate.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: messageDate.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
      });
    }
  };

  // Function to group messages by date
  const groupMessagesByDate = (messages) => {
    if (!messages || messages.length === 0) return [];
    
    const grouped = [];
    let currentDate = null;
    let currentGroup = [];
    
    messages.forEach((message, index) => {
      const messageDate = new Date(message.timestamp);
      const dateKey = new Date(messageDate.getFullYear(), messageDate.getMonth(), messageDate.getDate()).toISOString();
      
      if (dateKey !== currentDate) {
        // Save previous group if exists
        if (currentGroup.length > 0) {
          grouped.push({
            date: currentDate,
            formattedDate: formatChatDate(currentGroup[0].timestamp),
            messages: currentGroup
          });
        }
        
        // Start new group
        currentDate = dateKey;
        currentGroup = [message];
      } else {
        // Add to current group
        currentGroup.push(message);
      }
      
      // Handle last group
      if (index === messages.length - 1) {
        grouped.push({
          date: currentDate,
          formattedDate: formatChatDate(currentGroup[0].timestamp),
          messages: currentGroup
        });
      }
    });
    
    return grouped;
  };

  const handleSendMessage = async () => {
    if (isCheckingPremium) {
      return; // Prevent multiple simultaneous premium checks
    }
    
    if (!selectedPartner || !currentUserId) {
      toast.error((t) => (
        <div className="relative">
          <button
            className="absolute top-0 right-0 text-gray-400 hover:text-gray-600 transition-colors"
            onClick={() => toast.dismiss(t.id)}
          >
            <X size={16} />
          </button>

          <div className="pr-6">
            Please select a chat partner to send messages.
          </div>
        </div>
      ));
      return;
    }

    if (loadingChatHistory || loadingMoreMessages) {
      toast.error((t) => (
        <div className="relative">
          <button
            className="absolute top-0 right-0 text-gray-400 hover:text-gray-600 transition-colors"
            onClick={() => toast.dismiss(t.id)}
          >
            <X size={16} />
          </button>

          <div className="pr-6">
            Chat history is still loading. Please wait a moment.
          </div>
        </div>
      ));
      return;
    }

    if (!socket || !socket.connected) {
      // Attempt to reconnect instead of showing error
      toast.loading("Connecting to chat server...", { id: "socketReconnect" });

      // Try to reconnect the socket
      if (socket) {
        socket.connect();

        // Wait for connection or timeout
        const connectionTimeout = setTimeout(() => {
          if (!socket.connected) {
            toast.error(
              "Failed to connect to chat server. Please refresh the page.",
              {
                id: "socketReconnect",
                duration: 5000,
              }
            );
          }
        }, 5000);

        // Clear timeout if connection is successful
        const onConnect = () => {
          clearTimeout(connectionTimeout);
          toast.success("Connected to chat server!", {
            id: "socketReconnect",
            duration: 2000,
          });
        };

        socket.once("connect", onConnect);

        // Clean up timeout and listener if component unmounts
        return () => {
          clearTimeout(connectionTimeout);
          socket.off("connect", onConnect);
        };
      } else {
        toast.error("Socket not available. Please refresh the page.", {
          id: "socketReconnect",
          duration: 3000,
        });
      }
      // return;
    }

    if (!hasSentFirstMessage && input === "I am interested in your profile.") {
      setHasSentFirstMessage(true);
      setInput("");
    }

    // Check premium status from database
    setIsCheckingPremium(true);
    let isPremium = false;
    try {
      const premiumResponse = await fetch("/api/user/premium-status", {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (premiumResponse.ok) {
        const premiumData = await premiumResponse.json();
        isPremium = premiumData.isPremium;
        localStorage.setItem("userPremium", isPremium);
      } else {
        console.error("Failed to fetch premium status");
        toast.error("Unable to verify premium status. Please try again.");
        setIsCheckingPremium(false);
        return;
      }
    } catch (error) {
      console.error("Error checking premium status:", error);
      toast.error("Unable to verify premium status. Please try again.");
      setIsCheckingPremium(false);
      return;
    } finally {
      setIsCheckingPremium(false);
    }

    if (!isPremium && hasSentFirstMessage) {
      setIsModalOpen(true);
      return;
    }

    const currentRoomId = [currentUserId, selectedPartner._id].sort().join("-");

    if (!currentRoomId) {
      toast.error("Chat room not established. Please re-select the chat.");
      return;
    }

    const messageData = {
      senderId: currentUserId,
      receiverId: selectedPartner._id,
      roomId: currentRoomId,
      timestamp: new Date().toISOString(),
    };

    let messageToSend = null;

    if (imageToUpload) {
      toast.loading("Sending image...", { id: "imageUpload" });
      const formData = new FormData();
      formData.append("file", imageToUpload);
      formData.append("userId", currentUserId);

      try {
        const uploadResponse = await axios.post(
          "/api/chat/uploadImage",
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
              Authorization: `Bearer ${localStorage.getItem("matToken")}`,
            },
          }
        );

        if (
          uploadResponse.data.success &&
          uploadResponse.data.paths &&
          uploadResponse.data.paths.length > 0
        ) {
          const imageUrl = uploadResponse.data.paths[0];
          messageData.imageUrl = imageUrl;
          messageData.messageType = "image";
          messageToSend = { ...messageData, message: null };
          toast.success("Image sent!", { id: "imageUpload" });
        } else {
          toast.error(
            uploadResponse.data.message ||
              "Failed to upload image. No valid URL returned.",
            { id: "imageUpload" }
          );
          return;
        }
      } catch (error) {
        toast.error("Error uploading image.", { id: "imageUpload" });
        return;
      }
    } else if (input.trim()) {
      messageData.message = input;
      messageData.messageType = "text";
      messageToSend = { ...messageData, imageUrl: null };
    } else {
      toast.error("Message cannot be empty.");
      return;
    }

    const clientMessageId = `client-${Date.now()}-${Math.floor(
      Math.random() * 1000000
    )}`;

    const optimisticMessage = {
      _id: clientMessageId,
      ...messageToSend,
      clientMessageId,
      sender: currentUserId,
      receiver: selectedPartner._id,
      seen: true,
      status: "sending",
    };

    // Optimistic UI update for immediate feedback
    setChatHistory((prev) => ({
      ...prev,
      messages: [...(prev.messages || []), optimisticMessage],
    }));

    // Clear input and image state
    setInput("");
    setImageToUpload(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setShowEmojiPicker(false);

    try {
      socket.emit("sendMessage", { ...messageToSend, clientMessageId });
    } catch (error) {
      toast.error("Failed to send message via socket.");
      setChatHistory((prev) => ({
        ...prev,
        messages: prev.messages.filter(
          (msg) => msg._id !== optimisticMessage._id
        ),
      }));
    }
  };

  // 1. Join the room when chat partner changes
  useEffect(() => {
    if (!socket || !selectedPartner) return;
    socket.emit("joinRoom", { otherUserId: selectedPartner._id });
  }, [selectedPartner]);

  // 2. Listen for new messages in real time
  useEffect(() => {
    if (!socket || !selectedPartner) return;

    const handleNewMessage = (msg) => {
      const chatRoomId = [currentUserId, selectedPartner?._id].sort().join("-");
      const msgRoomId = msg.roomId;

      // If the message is for the currently open chat, show in chat window
      if (selectedPartner && msgRoomId === chatRoomId) {
        setChatHistory((prev) => {
          const messages = prev.messages || [];

          if (msg.clientMessageId) {
            const exists = messages.find(
              (m) => m.clientMessageId === msg.clientMessageId
            );

            if (exists) {
              const updatedMessages = messages.map((m) =>
                m.clientMessageId === msg.clientMessageId ? msg : m
              );

              return {
                ...prev,
                messages: updatedMessages,
              };
            }
          }

          // Add new message to the end of the array
          return {
            ...prev,
            messages: [...messages, msg],
          };
        });
      } else {
        // Message is for another chat, increment unread count
        const otherUserId =
          msg.sender === currentUserId ? msg.receiver : msg.sender;
        setUnreadCounts((prev) => ({
          ...prev,
          [otherUserId]: (prev[otherUserId] || 0) + 1,
        }));
      }
    };

    socket.on("newMessage", handleNewMessage);

    return () => {
      socket.off("newMessage", handleNewMessage);
    };
  }, [socket, selectedPartner, currentUserId]);

  useEffect(() => {
    if (selectedPartner) {
      setUnreadCounts((prev) => ({
        ...prev,
        [selectedPartner._id]: 0,
      }));
    }
  }, [selectedPartner]);

  const handleBackToPartners = () => {
    setIsMobileChatOpen(false);
    setSelectedPartner(null);
    setChatHistory({ messages: [] });
    setCurrentPage(0);
    setHasMoreMessages(true);
    router.replace(pathname);
    localStorage.removeItem("openChatUserId");
  };

  const handleViewProfile = async (profileId) => {
    console.log("profileId", profileId);
    if (!profileId) {
      return toast.error("Unable to fetch User Profile.");
    }

    // Notify backend for profile view
    try {
      await fetch("/api/notifications/profile-view", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ viewedUserId: profileId }),
      });
    } catch (err) {
      // Optionally handle error
    }
    router.push(`/userDetails/${profileId}`);
  };

  const handleDownloadImage = async (imageUrl) => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `chat-image-${Date.now()}.jpg`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success("Image downloaded successfully!");
    } catch (error) {
      console.error("Download error:", error);
      toast.error("Failed to download image");
    }
  };

  if (isLoading) {
    return <Flip />;
  }

  return (
    <div className="flex h-[80vh] bg-white">
      {/* Desktop: Side-by-side layout */}
      <div className="hidden md:flex w-full">
        {/* Left: Partner List */}
        <div className="w-[340px] border-r border-gray-200 flex flex-col bg-white">
          <div className="p-4 font-bold text-xl text-pink-700 border-b border-pink-100">
            Your Chats
          </div>
          <ul className="flex-1 overflow-y-auto">
            {uniquePartners.map((partner) => (
              <li
                key={partner._id || partner.id}
                className={`ph-chat-list-item flex items-center p-4 border-b border-gray-100 cursor-pointer hover:bg-pink-50 transition-colors ${
                  selectedPartner?._id === partner._id ? "bg-pink-50" : ""
                }`}
                onClick={() => handleSelectPartner(partner)}
              >
                <img
                  src={partner.image ? `${partner.image}` : "/uploads/user.png"}
                  alt={partner.firstName || partner.name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-pink-200"
                />

                <div className="ml-4 flex-1">
                  <div className="font-semibold text-gray-900">
                    {partner.firstName
                      ? `${partner.firstName} ${partner.lastName || ""}`
                      : partner.name}
                  </div>
                  <div className="text-gray-500 text-sm">
                    {partner.lastMessage || "No messages yet."}
                  </div>
                </div>
                <div className="ml-auto flex items-center">
                  {unreadCounts[partner._id] > 0 && (
                    <span className="ml-2 bg-pink-500 text-white text-xs font-bold rounded-full px-2 py-0.5">
                      {unreadCounts[partner._id]}
                    </span>
                  )}
                </div>
                <div className="text-xs text-gray-400 ml-2">
                  {getLastMessageTime(partner)}
                </div>
              </li>
            ))}
          </ul>
        </div>
        {/* Right: Chat Panel */}
        <div className="flex-1 flex flex-col bg-gray-50">
          {/* Top Bar */}
          {selectedPartner && (
            <div className="flex items-center sticky top-32 px-8 py-4 bg-pink-600">
              <img
                src={
                  selectedPartner.image
                    ? `${selectedPartner.image}`
                    : "/uploads/user.png"
                }
                alt={selectedPartner.firstName || selectedPartner.name}
                className="w-12 h-12 rounded-full object-cover border-2 border-pink-200"
              />
              <span
                className="ml-4 text-white text-lg font-semibold cursor-pointer"
                onClick={() => handleViewProfile(selectedPartner._id)}
              >
                {selectedPartner.firstName
                  ? `${selectedPartner.firstName} ${
                      selectedPartner.lastName || ""
                    }`
                  : selectedPartner.name}
              </span>
            </div>
          )}
          {/* Chat Area */}
          <div
            className="flex-1 overflow-y-auto px-8 py-4"
            style={{ minHeight: 0 }}
            onScroll={handleScroll}
            ref={chatContainerRef}
          >
            {loadingChatHistory ? (
              <div className="flex justify-center items-center h-full">
                <Flip />
              </div>
            ) : chatHistory?.messages?.length === 0 ? (
              <div className="text-gray-400 text-lg flex justify-center items-center h-full">
                No messages yet. Start the conversation!
              </div>
            ) : (
              <div>
                {isLoadingOlderMessages && (
                  <div className="flex justify-center items-center py-4">
                    <div className="text-gray-500 text-sm">Loading older messages...</div>
                  </div>
                )}
                {!hasMoreMessages && chatHistory?.messages?.length > 0 && (
                  <div className="flex justify-center items-center py-4">
                    <div className="text-gray-400 text-sm">No more messages to load</div>
                  </div>
                )}
                {groupMessagesByDate(chatHistory?.messages || []).map((dateGroup, groupIndex) => (
                  <div key={dateGroup.date}>
                    {/* Date Separator */}
                    <div className="flex justify-center my-4">
                      <div className="bg-gray-200 text-gray-600 text-xs px-3 py-1 rounded-full">
                        {dateGroup.formattedDate}
                      </div>
                    </div>
                    
                    {/* Messages for this date */}
                    {dateGroup.messages.map((msg, idx) => {
                      const isSender = msg.sender === currentUserId;
                      return (
                        <div
                          key={`${groupIndex}-${idx}`}
                          className={`mb-2 flex ${
                            isSender ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`max-w-[70%] px-4 py-2 rounded-2xl shadow-sm ${
                              isSender
                                ? "bg-pink-600 text-white rounded-br-none"
                                : "bg-pink-300 text-gray-900 rounded-bl-none"
                            }`}
                            style={{
                              wordBreak: "break-word",
                              borderBottomRightRadius: isSender ? 0 : undefined,
                              borderBottomLeftRadius: !isSender ? 0 : undefined,
                            }}
                          >
                            {msg.messageType === "image" && msg.imageUrl ? (
                              <div className="relative inline-block">
                                <img
                                  src={msg.imageUrl}
                                  alt="sent"
                                  className="max-w-xs max-h-60 rounded-lg mb-1 cursor-pointer"
                                  onClick={() => setModalImage(msg.imageUrl)}
                                />
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDownloadImage(msg.imageUrl);
                                  }}
                                  className="absolute bottom-2 right-2 bg-black bg-opacity-50 hover:bg-opacity-70 text-white rounded-full p-1.5 transition-all duration-200"
                                  title="Download image"
                                >
                                  <Download size={14} />
                                </button>
                              </div>
                            ) : null}
                            {msg.message}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
            )}
          </div>

          {imageToUpload && (
            <div className="w-full flex justify-start items-center mb-2 px-6">
              <div className="relative inline-block">
                <img
                  src={URL.createObjectURL(imageToUpload)}
                  alt="preview"
                  className="max-h-24 rounded shadow border"
                />
                <button
                  onClick={() => setImageToUpload(null)}
                  className="absolute top-1 right-1 bg-white bg-opacity-80 rounded-full p-1 text-red-500 hover:bg-red-100"
                  type="button"
                  aria-label="Remove image"
                >
                  ×
                </button>
              </div>
            </div>
          )}
          {/* Input Bar */}
          <div className="p-6 border-t border-gray-100 flex items-center bg-white">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 border border-gray-300 rounded-full px-5 py-3 focus:outline-none text-gray-700"
              placeholder="Type a message..."
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
            />
            {/* Custom Emoji Picker */}
            <div className="relative">
              <button
                className="ml-2 text-yellow-600 hover:text-yellow-700"
                onClick={() => setShowEmojiPicker((v) => !v)}
                type="button"
              >
                <Smile size={22} />
              </button>
              {showEmojiPicker && (
                <div className="absolute bottom-12 right-0 z-50 bg-white border rounded shadow p-2 flex flex-wrap w-56">
                  {emojis.map((emoji) => (
                    <button
                      key={emoji}
                      className="text-2xl m-1 hover:bg-gray-100 rounded"
                      onClick={() => {
                        setInput((prev) => prev + emoji);
                      }}
                      type="button"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {/* Image Upload */}
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: "none" }}
              accept="image/*"
              onChange={(e) => setImageToUpload(e.target.files[0])}
            />
            <button
              className="ml-3 text-gray-500 hover:text-pink-500"
              onClick={() =>
                fileInputRef.current && fileInputRef.current.click()
              }
              type="button"
            >
              <Paperclip size={22} />
            </button>
            <button
              onClick={handleSendMessage}
              className="ml-4 bg-pink-400 hover:bg-pink-500 text-white rounded-full w-12 h-12 flex items-center justify-center transition-colors"
            >
              <Send size={24} />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile: Partner List View */}
      <div
        className={`md:hidden w-full h-full overflow-y-scroll ${
          isMobileChatOpen && selectedPartner ? "hidden" : "block"
        }`}
      >
        <div className="p-4 font-bold text-xl text-pink-700 border-b border-pink-100">
          Your Chats
        </div>
        <ul className="flex-1 overflow-y-auto">
          {uniquePartners.map((partner) => (
            <li
              key={partner._id || partner.id}
              className="ph-chat-list-item flex items-center p-4 border-b border-gray-100 cursor-pointer hover:bg-pink-50 transition-colors"
              onClick={() => handleSelectPartner(partner)}
            >
              <img
                src={partner.image ? `${partner.image}` : "/uploads/user.png"}
                alt={partner.firstName || partner.name}
                className="w-12 h-12 rounded-full object-cover border-2 border-pink-200"
              />
              <div className="ml-4 flex-1">
                <div className="font-semibold text-gray-900">
                  {partner.firstName
                    ? `${partner.firstName} ${partner.lastName || ""}`
                    : partner.name}
                </div>
                <div className="text-gray-500 text-sm">
                  {partner.lastMessage || "No messages yet."}
                </div>
              </div>
              <div className="ml-auto flex items-center">
                {unreadCounts[partner._id] > 0 && (
                  <span className="ml-2 bg-pink-500 text-white text-xs font-bold rounded-full px-2 py-0.5">
                    {unreadCounts[partner._id]}
                  </span>
                )}
              </div>
              <div className="text-xs text-gray-400 ml-2">
                {getLastMessageTime(partner)}
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Mobile: Chat View */}
      <div
        className={`md:hidden h-full w-full ${
          isMobileChatOpen && selectedPartner ? "block" : "hidden"
        } relative`}
      >
        {selectedPartner && (
          <div className="sticky top-31 left-0 right-0 z-10 flex items-center px-4 py-3 bg-pink-600">
            <button
              onClick={handleBackToPartners}
              className="mr-3 text-white hover:text-pink-200"
              type="button"
            >
              <ArrowLeft size={24} />
            </button>
            <img
              src={
                selectedPartner.image
                  ? `${selectedPartner.image}`
                  : "/uploads/user.png"
              }
              alt={selectedPartner.firstName || selectedPartner.name}
              className="w-10 h-10 rounded-full object-cover border-2 border-pink-200"
            />
            <span
              className="ml-3 text-white text-lg font-semibold cursor-pointer"
              // onClick={() => router.push(`/userDetails/${selectedPartner._id}`)}
              onClick={() => handleViewProfile(selectedPartner._id)}
            >
              {selectedPartner.firstName
                ? `${selectedPartner.firstName} ${
                    selectedPartner.lastName || ""
                  }`
                : selectedPartner.name}
            </span>
          </div>
        )}

        <div
          className="w-full h-full overflow-y-scroll px-4 py-10"
          style={{
            paddingTop: selectedPartner ? "80px" : "16px",
            paddingBottom: "140px",
          }}
          onScroll={handleScroll}
          ref={chatContainerRef}
        >
          {!selectedPartner ? (
            <div className="text-gray-400 text-lg flex items-center h-full">
              Select a partner to start chatting
            </div>
          ) : loadingChatHistory ? (
            <div className="flex justify-center items-center h-full">
              <Flip />
            </div>
          ) : chatHistory?.messages?.length === 0 ? (
            <div className="text-gray-400 text-lg flex items-center h-full">
              No messages yet. Start the conversation!
            </div>
          ) : (
            <div>
              {isLoadingOlderMessages && (
                <div className="flex justify-center items-center py-4">
                  <div className="text-gray-500 text-sm">Loading older messages...</div>
                </div>
              )}
              {!hasMoreMessages && chatHistory?.messages?.length > 0 && (
                <div className="flex justify-center items-center py-4">
                  <div className="text-gray-400 text-sm">No more messages to load</div>
                </div>
              )}
              {groupMessagesByDate(chatHistory?.messages || []).map((dateGroup, groupIndex) => (
                <div key={dateGroup.date}>
                  {/* Date Separator */}
                  <div className="flex justify-center my-4">
                    <div className="bg-gray-200 text-gray-600 text-xs px-3 py-1 rounded-full">
                      {dateGroup.formattedDate}
                    </div>
                  </div>
                  
                  {/* Messages for this date */}
                  {dateGroup.messages.map((msg, idx) => {
                    const isSender = msg.sender === currentUserId;
                    return (
                      <div
                        key={`${groupIndex}-${idx}`}
                        className={`mb-2 flex ${
                          isSender ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[80%] px-4 py-2 rounded-2xl shadow-sm ${
                            isSender
                              ? "bg-pink-600 text-white rounded-br-none"
                              : "bg-pink-300 text-gray-900 rounded-bl-none"
                          }`}
                          style={{
                            wordBreak: "break-word",
                            borderBottomRightRadius: isSender ? 0 : undefined,
                            borderBottomLeftRadius: !isSender ? 0 : undefined,
                          }}
                        >
                          {msg.messageType === "image" && msg.imageUrl ? (
                            <div className="relative inline-block">
                              <img
                                src={msg.imageUrl}
                                alt="sent"
                                className="max-w-full max-h-60 rounded-lg mb-1 cursor-pointer"
                                onClick={() => setModalImage(msg.imageUrl)}
                              />
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDownloadImage(msg.imageUrl);
                                }}
                                className="absolute bottom-2 right-2 bg-black bg-opacity-50 hover:bg-opacity-70 text-white rounded-full p-1.5 transition-all duration-200"
                                title="Download image"
                              >
                                <Download size={14} />
                              </button>
                            </div>
                          ) : null}
                          {msg.message}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
          )}
        </div>

        {imageToUpload && (
          <div className="w-full flex justify-start items-center mb-2 px-4">
            <div className="relative inline-block">
              <img
                src={URL.createObjectURL(imageToUpload)}
                alt="preview"
                className="max-h-20 rounded shadow border"
              />
              <button
                onClick={() => setImageToUpload(null)}
                className="absolute top-1 right-1 bg-white bg-opacity-80 rounded-full p-1 text-red-500 hover:bg-red-100"
                type="button"
                aria-label="Remove image"
              >
                ×
              </button>
            </div>
          </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 z-10 p-4 border border-gray-100 flex items-center bg-white translate-y-5">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 border border-gray-300 rounded-full px-4 py-2 focus:outline-none text-gray-700 text-sm"
            placeholder="Type a message..."
            onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
          />
          <div className="relative">
            <button
              className="ml-2 text-yellow-600 hover:text-yellow-700"
              onClick={() => setShowEmojiPicker((v) => !v)}
              type="button"
            >
              <Smile size={20} />
            </button>
            {showEmojiPicker && (
              <div className="absolute bottom-12 right-0 z-50 bg-white border rounded shadow p-2 flex flex-wrap w-48">
                {emojis.map((emoji) => (
                  <button
                    key={emoji}
                    className="text-xl m-1 hover:bg-gray-100 rounded"
                    onClick={() => {
                      setInput((prev) => prev + emoji);
                    }}
                    type="button"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>
          <input
            type="file"
            ref={fileInputRef}
            style={{ display: "none" }}
            accept="image/*"
            onChange={(e) => setImageToUpload(e.target.files[0])}
          />
          <button
            className="ml-2 text-gray-500 hover:text-pink-500"
            onClick={() => fileInputRef.current && fileInputRef.current.click()}
            type="button"
          >
            <Paperclip size={20} />
          </button>
          <button
            onClick={handleSendMessage}
            className="ml-3 bg-pink-400 hover:bg-pink-500 text-white rounded-full w-10 h-10 flex items-center justify-center transition-colors"
          >
            <Send size={18} />
          </button>
        </div>
      </div>

      {modalImage && (
        <div className="fixed inset-0 bg-black bg-opacity-80 z-50 flex items-center justify-center p-4">
          <div className="relative max-w-full max-h-full">
            {/* <Image
              src={modalImage}
              alt="Full View"
              width={800}
              height={600}
              className="rounded-lg shadow-xl w-auto h-auto max-w-full max-h-[80vh] object-contain"
            /> */}
            <img
              src={modalImage}
              alt="Full View"
              width={800}
              height={600}
              className="rounded-lg shadow-xl w-auto h-auto max-w-full max-h-[80vh] object-contain"
            />
            <button
              onClick={() => setModalImage(null)}
              className="absolute top-2 right-2 bg-white text-black rounded-full p-1 hover:bg-gray-200"
            >
              <X size={20} />
            </button>
          </div>
        </div>
      )}

      <SubscriptionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default ChatV2;
