"use client";
import RecommendedMatches from "@/components/Homepage/RecommendedMatches";
import ProfileCard from "@/components/ProfileCard/ProfileCard";
import SuccessStories from "@/components/SuccessStories/SuccessStories";
import { useEffect, useState } from "react";
import { Plus, Minus } from "lucide-react";
import { useMatAppContext } from "@/context/MatAppContext";
import SubFooter from "@/components/SubFooter/SubFooter";
import { useRouter, useSearchParams } from "next/navigation";
import Loader from "@/components/Loader/Loader";

function Page() {
  const [isEditProfileOpen, setEditProfileOpen] = useState(false);
  const { profileComplete, checkProfileCompletion } = useMatAppContext();
  const router = useRouter();
   const searchParams = useSearchParams();

   const dev = process.env.NODE_ENV !== 'production';
console.log(process.env.NODE_ENV, 'devdddd==========');

  // This ensures redirection only happens once data is available
  useEffect(() => {
    // if (profileComplete === false) {
    //   router.replace("/profile/2");
    // }
    const premium = searchParams.get("premium");

    if (premium === "1") {
      localStorage.setItem("userPremium", "true");
      const url = new URL(window.location);
      url.searchParams.delete("premium");
      window.history.replaceState({}, "", url);
      window.location.reload()
    }

    checkProfileCompletion();
  }, [ router]);

  // if (profileComplete === undefined) {
  //   return <Loader />;
  // }

  return (
    <>
      <div className="px-4 lg:px-20 mt-5">
        {/* Desktop layout */}
        <div className="hidden lg:flex gap-4 justify-between items-start min-h-[70vh] px-6">
          <div className="flex-1/4 sticky top-20">
            <ProfileCard />
          </div>
          <div className="sm:flex-1/5 lg:flex-3/4 flex-1">
            <RecommendedMatches />
          </div>
        </div>

        {/* Mobile layout */}
        <div className="block lg:hidden">
          <div className="space-y-4">
            {/* Edit Profile Section */}
            <div
              className="flex justify-between items-center p-2 bg-white border border-pink-200 rounded-lg shadow cursor-pointer"
              onClick={() => setEditProfileOpen((prev) => !prev)}
            >
              <h3 className="text-sm text-pink-700 mx-1">My Profile</h3>
              <button className="text-pink-600 hover:text-pink-800">
                {isEditProfileOpen ? <Minus size={24} /> : <Plus size={24} />}
              </button>
            </div>

            {/* Profile Completion Card */}
            {isEditProfileOpen && (
              <div className="p-4 rounded-lg shadow-sm mt-2 mx-auto">
                <ProfileCard />
              </div>
            )}

            {/* Suggested Matches */}
            <div className="mt-4">
              <RecommendedMatches />
            </div>
          </div>
        </div>

        {/* Success Stories Section */}
        <div className="mt-8">
          <SuccessStories />
        </div>
      </div>
      <SubFooter />
    </>
  );
}

export default Page;
