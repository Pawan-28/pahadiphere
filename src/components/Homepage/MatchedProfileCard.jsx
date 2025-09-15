"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import UserIcon from "../../../public/uploads/user.png";
import { FaCrown } from "react-icons/fa";
import ContactModal from "../ContactModal/ContactModal";
import { useMatAppContext } from "@/context/MatAppContext";
import toast from "react-hot-toast";
import axios from "axios";
import SubscriptionModal from "@/components/SubscriptionModal/SubscriptionModal";

export default function MatchedProfileCard({ profile }) {
  const token = localStorage.getItem("matToken");
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { myInterests, fetchProfile, setMyInterests } = useMatAppContext();

  const profileId = profile.id || profile._id;
  const isAlreadyInterested = myInterests?.includes(profileId);
  // Add local loading state for phone request button
  const [phoneRequestLoading, setPhoneRequestLoading] = useState(false);
  const [phoneDisplay, setPhoneDisplay] = useState(profile.phone);
  // console.log("My Intrest " , myInterests)
  const isPremiumUser =
    typeof window !== "undefined" &&
    localStorage.getItem("userPremium") === "true";
  // Add state for subscription modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const isPremium =
    typeof window !== "undefined" &&
    localStorage.getItem("userPremium") === "true";

  const handeleProfilePic = () => {
    if (!isPremium) {
      setIsModalOpen(true);
      return;
    }
  };

  const handleViewProfile = async () => {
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

  const handleShowInterest = async () => {
    const token = localStorage.getItem("matToken");
    if (!token) return toast.error("You must be logged in to show interest.");

    try {
      setLoading(true);

      const response = await axios.post(
        "/api/user/myInterest",
        { targetUserId: profileId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const { success, message } = response.data;

      if (success) {
        toast.success("Interest shown successfully!");
        setMyInterests((prev) => [...prev, profileId]);
      } else {
        toast.error(message || "Could not show interest.");
      }
    } catch (error) {
      console.error("Error showing interest:", error);
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const redirectToChatWindow = () => {
    router.push(`/chat?userId=${profile.id}`);
  };

  const requestMobileAccess = async (targetUserId) => {
    setPhoneRequestLoading(true);
    try {
      const res = await fetch("/api/requestMobile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ targetUserId }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Request Sent!");
        setPhoneDisplay("Requested"); // Update button to show 'Requested'
      }
    } finally {
      setPhoneRequestLoading(false);
    }
  };

  console.log(profile.isPremiumUser, "profile.isPremiumUser");

  return (
    <>
      {/* <div className="relative bg-white shadow-md border border-pink-200 rounded-xl p-4 w-72 sm:w-72 mx-auto sm:mx-0 flex flex-col justify-between"> */}
      <div
        className="relative bg-white shadow-md border border-pink-200 rounded-xl mb-3 p-4
  w-full md:w-72 flex flex-col justify-between"
      >
        {profile.isPremiumUser && (
          <div className="absolute top-2 right-2 bg-pink-600 text-white text-[10px] font-semibold px-2 py-[2px] rounded-full flex items-center gap-1 shadow-sm z-10">
            <FaCrown className="text-yellow-300 text-[12px]" />
            Premium
          </div>
        )}

        <div className="flex flex-col items-center space-y-3 mt-4">
          <div
            className="w-28 h-28 relative rounded-full overflow-hidden border-4 border-pink-100 shadow-sm cursor-pointer"
            onClick={handeleProfilePic}
          >
            {/* <Image
              src={profile.image?.trim() ? `${profile.image}` : UserIcon}
              alt={profile.name}
              fill
              className={`object-cover ${
                !isPremium
                  ? profile.image?.trim()
                    ? "blur-[3px]"
                    : ""
                  : ""
              }`}
            /> */}

            <img
              src={profile.image?.trim() ? `${profile.image}` : '/uploads/user.png'}
              alt={profile.name}
              fill
              className={`object-cover ${
                !isPremium ? (profile.image?.trim() ? "blur-[3px]" : "") : ""
              }`}
            />
          </div>

          <div className="text-center px-2 w-full">
            <h3 className="text-lg font-semibold text-pink-700 break-words">
              {profile.name} {profile.age ? `(${profile.age})` : ""}
            </h3>
            <p className="text-gray-600">{profile.location}</p>
            <p className="text-gray-500 text-sm mt-1 truncate">
              {profile.caste} | {profile.maritalStatus}
            </p>
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <Button
            variant="outline"
            className="text-pink-700 border-pink-600 hover:bg-pink-100 flex-1"
            onClick={handleViewProfile}
          >
            View Profile
          </Button>

          <Button
            variant="outline"
            className={`border-pink-600 text-pink-700 flex-1 ${
              isAlreadyInterested || loading
                ? "opacity-50 cursor-not-allowed"
                : "hover:bg-pink-100"
            }`}
            disabled={isAlreadyInterested || loading}
            onClick={handleShowInterest}
          >
            {loading
              ? "Loading..."
              : isAlreadyInterested
              ? "Interest Sent"
              : "Show Interest"}
          </Button>
        </div>
        <div className="mt-4 flex gap-2">
          <Button
            variant="outline"
            className="text-pink-700 border-pink-600 hover:bg-pink-100 flex-1"
            onClick={redirectToChatWindow}
          >
            Chat
          </Button>
          <div className="relative group inline-block">
            <Button
              className={`bg-pink-600 text-white ${
                phoneDisplay === "Requested" || !phoneDisplay?.endsWith("*")
                  ? "opacity-60 cursor-not-allowed"
                  : "hover:bg-pink-700"
              }`}
              disabled={
                phoneDisplay === "Requested" ||
                !phoneDisplay?.endsWith("*") ||
                phoneRequestLoading
              }
              onClick={() => {
                if (!isPremiumUser) {
                  setIsModalOpen(true);
                  return;
                }
                if (phoneDisplay?.endsWith("*") && isPremiumUser) {
                  requestMobileAccess(profile.id);
                }
              }}
            >
              {phoneRequestLoading ? "Requesting..." : phoneDisplay}
            </Button>

            {phoneDisplay?.endsWith("*") && (
              <div className="absolute bottom-full mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded py-1 px-2 z-10 whitespace-nowrap">
                Request number
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Subscription modal for non-premium users */}
      <SubscriptionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
      <ContactModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
