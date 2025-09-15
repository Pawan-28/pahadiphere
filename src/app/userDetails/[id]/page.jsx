"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import Loader from "@/components/Loader/Loader";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import UserIcon from "../../../../public/uploads/user.png";
import {
  FaUser,
  FaBirthdayCake,
  FaPhone,
  FaEnvelope,
  FaTransgender,
  FaWeight,
  FaRulerVertical,
  FaUniversity,
  FaBriefcase,
  FaMoneyBill,
  FaUsers,
  FaCity,
  FaMapMarkedAlt,
  FaHeart,
  FaVenusMars,
  FaSyringe,
  FaChild,
  FaHome,
  FaMobile,
} from "react-icons/fa";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import ContactDetailsModal from "@/components/ContactModal/ContactModal";
import { useMatAppContext } from "@/context/MatAppContext";
import axios from "axios";
import SubscriptionModal from "@/components/SubscriptionModal/SubscriptionModal";

const UserProfilePage = () => {
  const router = useRouter();
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const { myInterests, setMyInterests } = useMatAppContext();
  const dev = process.env.NODE_ENV !== "production";
  const hostname = dev
    ? `http://localhost:${process.env.PORT}`
    : process.env.NEXT_PUBLIC_SERVER;

  const [phoneDisplay, setPhoneDisplay] = useState("*****");
  const [phoneRequestLoading, setPhoneRequestLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const isPremiumUser =
    typeof window !== "undefined" &&
    localStorage.getItem("userPremium") === "true";

  const profileId = user?.id || "";
  const isAlreadyInterested = myInterests?.includes(profileId);
  const token = localStorage.getItem("matToken");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(`/api/user/details/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        if (data.status === "success") {
          setUser(data.data);

          // Fetch phone display
          const phoneRes = await fetch(`/api/allProfiles?userId=${id}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          const phoneData = await phoneRes.json();
          setPhoneDisplay(phoneData.phone || "*****");
        } else {
          toast.error(data.message);
        }
      } catch (err) {
        console.error(err);
        toast.error("Something went wrong!");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id]);

  // console.log(user);

  const handleShowInterest = async () => {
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
        setPhoneDisplay("Requested");
      } else {
        toast.error(data.message || "Request failed.");
      }
    } finally {
      setPhoneRequestLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-10 text-gray-500">No profile found.</div>
    );
  }

  const details = [
    {
      icon: <FaUser />,
      label: "UID",
      value: user.userId,
    },
    {
      icon: <FaBirthdayCake />,
      label: "DOB",
      value: new Date(user.basicInfo?.dob).toLocaleDateString(),
    },
    { icon: <FaChild />, label: "Age", value: user.basicInfo?.age },
    { icon: <FaUsers />, label: "Caste", value: user.personalDetails?.caste },
    { icon: <FaUsers />, label: "Gotra", value: user.personalDetails?.gotra },
    {
      icon: <FaHeart />,
      label: "Manglik",
      value: user.personalDetails?.manglik,
    },
    {
      icon: <FaVenusMars />,
      label: "Marital Status",
      value: user.personalDetails?.maritalStatus,
    },
    {
      icon: <FaRulerVertical />,
      label: "Height",
      value: user.personalDetails?.height
        ? `${user.personalDetails.height.feet} ft ${user.personalDetails.height.inches} in`
        : "-",
    },
    {
      icon: <FaWeight />,
      label: "Weight",
      value: user.personalDetails?.weight,
    },
    {
      icon: <FaSyringe />,
      label: "Blood Group",
      value: user.personalDetails?.bloodGroup,
    },
    {
      icon: <FaUsers />,
      label: "Skin Complexion",
      value: user.personalDetails?.skinColor,
    },
    {
      icon: <FaUniversity />,
      label: "Education",
      value: user.educationCareer?.education,
    },
    {
      icon: <FaBriefcase />,
      label: "Education Description",
      value: user.educationCareer?.educationDescription,
    },
    {
      icon: <FaBriefcase />,
      label: "Occupation",
      value: user.educationCareer?.occupation,
    },
    {
      icon: <FaBriefcase />,
      label: "Hometown in Uttarakhand",
      value: user.locationContact?.hometownUttarakhand,
    },
    {
      icon: <FaBriefcase />,
      label: "District in Uttarakhand",
      value: user.locationContact?.districtUttarakhand,
    },
    {
      icon: <FaBriefcase />,
      label: "Own House Location",
      value: user.locationContact?.ownHouseLocation,
    },
    {
      icon: <FaBriefcase />,
      label: "Time/Place of Birth",
      value: user.locationContact?.pob,
    },
    {
      icon: <FaBriefcase />,
      label: "Hobbies/Interest",
      value: user.educationCareer?.hobbies,
    },
    {
      icon: <FaBriefcase />,
      label: "Job Location",
      value: user.educationCareer?.jobLocation,
    },
    {
      icon: <FaBriefcase />,
      label: "Company",
      value: user.educationCareer?.company,
    },
    {
      icon: <FaBriefcase />,
      label: "Job Title",
      value: user.educationCareer?.jobTitle,
    },
    {
      icon: <FaMoneyBill />,
      label: "Annual Income Range",
      value: user.educationCareer?.incomeRange,
    },
    {
      icon: <FaUsers />,
      label: "Father's Name",
      value: user.familyDetails?.fatherName,
    },
    {
      icon: <FaUsers />,
      label: "Mother's Name",
      value: user.familyDetails?.motherName,
    },
    {
      icon: <FaUsers />,
      label: "Brothers",
      value: user.familyDetails?.siblings?.brothers,
    },
    {
      icon: <FaUsers />,
      label: "Sisters",
      value: user.familyDetails?.siblings?.sisters,
    },
    { icon: <FaCity />, label: "City", value: user.locationContact?.city },
    {
      icon: <FaMapMarkedAlt />,
      label: "Native Place",
      value: user.locationContact?.nativePlace,
    },
  ];

  const preferences = [
    {
      icon: <FaHeart />,
      label: "Looking For",
      value: user.partnerPreferences?.lookingFor,
    },
    {
      icon: <FaChild />,
      label: "Age Range",
      value: user.partnerPreferences?.ageRange
        ? `${user.partnerPreferences.ageRange.min} - ${user.partnerPreferences.ageRange.max}`
        : "-",
    },
    {
      icon: <FaRulerVertical />,
      label: "Height Range",
      value: user.partnerPreferences?.heightRange
        ? `${user.partnerPreferences.heightRange.min} - ${user.partnerPreferences.heightRange.max}`
        : "-",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-2 md:px-20 py-6 space-y-4">
      {/* Profile Header with About Me */}
      <div
        className={`flex flex-col md:flex-row gap-5  ${
          user.aboutMe ? "justify-start" : "justify-center"
        }`}
      >
        <div className="flex flex-col items-center gap-1 rounded-3xl justify-center shadow-lg p-5">
          <div className="w-30 h-30 md:w-40 md:h-40 relative rounded-full  overflow-hidden border-4 border-pink-500 shadow-md">
            {/* <Image
              src={
                user?.media?.images?.[user.media.selectedImageIndex ?? 0]
                  ? `${user.media.images[user.media.selectedImageIndex ?? 0]}`
                  : "/uploads/user.png"
              }
              alt="Profile"
              layout="fill"
              objectFit="cover"
            /> */}
            <img
              src={
                user?.media?.images?.[user.media.selectedImageIndex ?? 0]
                  ? `${user.media.images[user.media.selectedImageIndex ?? 0]}`
                  : "/uploads/user.png"
              }
              alt="Profile"
              layout="fill"
              objectFit="cover"
            />
          </div>
          <div className="text-center">
            <h2 className="text-2xl font-bold text-pink-500">
              {user.fullName}
            </h2>
            <div>
              <h3 className="text-base font-semibold text-gray-500">
                {user.basicInfo?.gender}
              </h3>
            </div>
          </div>
          <Button
            variant="outline"
            className="text-pink-700 border-pink-600 hover:bg-pink-100 flex-1"
            onClick={() => router.push(`/chat?userId=${user._id}`)}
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
                  requestMobileAccess(user.id);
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
        {user.aboutMe && (
          <div className="min-h-full w-full border border-pink-200 rounded-3xl bg-white p-5">
            <h2 className=" text-xl font-bold text-pink-400">About Me</h2>
            <div className="p-3 ">
              <p className="mt-2 text-gray-700 max-w-xl">{user.aboutMe}</p>
            </div>
          </div>
        )}
      </div>
      {/* Profile Details */}
      <div className="rounded-3xl shadow p-6 bg-white">
        {details.map((item, index) => (
          <div
            key={index}
            className="flex justify-between items-center px-2 md:px-4 py-2 border-b border-pink-200"
          >
            <div className="flex items-center gap-2 text-pink-600 text-sm md:text-base font-medium">
              {item.icon}
              {item.label}
            </div>
            <div className="text-gray-700 text-sm md:text-base font-semibold">
              {item.value || "-"}
            </div>
          </div>
        ))}
      </div>

      {/* Partner Preferences */}
      <div className="rounded-3xl shadow p-6 bg-white">
        <h2 className="text-xl font-semibold text-center text-pink-600 mb-4">
          Partner Preferences
        </h2>
        {preferences.map((item, index) => (
          <div
            key={index}
            className="flex justify-between items-center px-2 md:px-4 py-2 border-b border-pink-300"
          >
            <div className="flex items-center gap-2 text-pink-600 text-sm md:text-base font-medium">
              {item.icon}
              {item.label}
            </div>
            <div className="text-gray-700 text-sm md:text-base font-semibold">
              {item.value || "-"}
            </div>
          </div>
        ))}
      </div>

      {/* Image Gallery */}
      <div className="bg-white rounded-3xl shadow-lg p-6">
        <h2 className="text-xl font-semibold text-center text-pink-600 mb-4">
          Photo Gallery
        </h2>
        {user.media?.images?.length > 0 ? (
          <Swiper
            modules={[Navigation, Pagination]}
            navigation
            pagination={{ clickable: true }}
            loop
            spaceBetween={10}
            slidesPerView={1}
            className="w-full md:w-[30%] h-full"
          >
            {user.media.images.map((img, index) => (
              <SwiperSlide key={index}>
                {/* <Image
                  src={img ? `${img}` : ""}
                  alt={`User photo ${index + 1}`}
                  width={800}
                  height={800}
                  className="object-cover w-full h-full rounded-lg border"
                /> */}
                <img
                  src={img ? `${img}` : ""}
                  alt={`User photo ${index + 1}`}
                  className="object-cover rounded-lg border"
                />
              </SwiperSlide>
            ))}
          </Swiper>
        ) : (
          <div className="text-center text-gray-500 p-4 border border-pink-300 rounded-md">
            No photos added by the user yet.
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-center gap-4 pt-6">
        <button
          onClick={handleShowInterest}
          className={`bg-pink-500 text-white px-4 py-2 rounded-lg shadow ${
            isAlreadyInterested || loading
              ? "opacity-50 cursor-not-allowed border border-pink-200"
              : "hover:bg-pink-700"
          }`}
          disabled={isAlreadyInterested || loading}
        >
          Show Interest
        </button>

        <button
          onClick={() => setModalOpen(true)}
          className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg shadow"
        >
          Get Contact Details
        </button>
      </div>

      <ContactDetailsModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
      <SubscriptionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default UserProfilePage;
