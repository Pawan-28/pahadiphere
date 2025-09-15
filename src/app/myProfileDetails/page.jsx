"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import ImageGallery from "@/components/Profile/ImageGallery";
import ProfileSectionCard from "@/components/Profile/ProfileSectionCard";
import Loader from "@/components/Loader/Loader";
import ErrorPage from "@/components/ErrorPage/ErrorPage";
import { useMatAppContext } from "@/context/MatAppContext";

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [tempProfile, setTempProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const hostname = process.env.NEXT_PUBLIC_SERVER;
  const { profileComplete } = useMatAppContext();

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("matToken");

      const res = await fetch("/api/user/myProfile", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) {
        setHasError(true);
        throw {
          code: res.status || 500,
          message: res.statusText || "Server Error",
        };
      }

      const data = await res.json();
      console.log(data.data, "================");

      setProfile(data.data);
      setTempProfile(data.data);
    } catch (err) {
      console.error("Error fetching profile:", err);
      setHasError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);
  console.log(
    profile?.media?.images[profile.media.selectedImageIndex],
    "--------------------------------"
  );

  return (
    <>
      {loading && <Loader />}
      <div className="min-h-screen ">
        {!hasError && !loading && (
          <div className="flex flex-col lg:flex-row max-w-7xl mx-auto p-4 gap-6">
            {/* Sticky Sidebar */}
            <div className="w-[90%] md:w-1/2 lg:w-1/3 mx-auto">
              <div className=" flex flex-col items-center lg:sticky  lg:top-33">
                {profile?.media?.images?.length > 0 ? (
                  // <Image
                  //   src={profile?.media?.images[profile.media.selectedImageIndex]}
                  //   alt="Profile Pic"
                  //   width={400}
                  //   height={400}
                  //   className="rounded-xl shadow-xl object-cover w-[50%] h-[200px] md:w-full md:h-[500px] border-pink-500 border-2"
                  // />
                  <img
                    src={
                      profile?.media?.images
                        ? profile?.media?.images[
                            profile.media.selectedImageIndex
                          ]
                        : "/uploads/user.png"
                    }
                    alt="preview"
                    className="rounded-xl shadow-xl object-cover w-[50%] h-[200px] md:w-full md:h-[500px] border-pink-500 border-2"
                  />
                ) : (
                  <div className="w-[60%] md:w-full h-[200px] md:h-[500px] rounded-xl border-2 border-dashed bg-pink-100 border-pink-300 flex items-center justify-center text-pink-500 text-lg">
                    No image uploaded
                  </div>
                )}
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:w-2/3 pr-2">
              {!profileComplete && (
                <p className="text-pink-500 italic text-sm my-2">
                  {" "}
                  * Please update all fields marked with an asterisk are
                  required to continue.
                </p>
              )}
              <ProfileSectionCard
                profile={profile}
                setProfile={setProfile}
                fetchProfile={fetchProfile}
              />
              <ImageGallery profile={profile} setProfile={setProfile} />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
