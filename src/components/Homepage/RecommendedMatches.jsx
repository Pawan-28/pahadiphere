"use client";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import MatchedProfileCard from "./MatchedProfileCard";
import Loader from "../Loader/Loader";
import ErrorPage from "../ErrorPage/ErrorPage";
import { useMatAppContext } from "@/context/MatAppContext";
import { useRouter } from "next/navigation";
import SubscriptionModal from "../SubscriptionModal/SubscriptionModal";

export default function RecommendedMatches() {
  const [matchedProfiles, setMatchedProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [emptyState, setEmptyState] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false); // 👈 Modal visibility state

  const { user } = useMatAppContext();
  const router = useRouter();

  const fetchSuggestions = async (pageNumber = 1) => {
    try {
      const token = localStorage.getItem("matToken");
      const limit = 100;
      const skip = (pageNumber - 1) * limit;

      const response = await fetch(
        `/api/user/suggestions?skip=${skip}&limit=${limit}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = await response.json();

      if (data.success && data.data.length > 0) {
        setMatchedProfiles((prev) =>
          pageNumber === 1 ? data.data : [...prev, ...data.data]
        );
        setHasMore(data.data.length === limit);
        setEmptyState(false);
      } else {
        if (pageNumber === 1) setEmptyState(true);
        setHasMore(false);
      }
    } catch (err) {
      console.log(err);
      setError("Failed to fetch suggestions.");
      toast.error("Failed to fetch suggestions.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchSuggestions();
  }, []);

  const handleSeeAll = () => {
    if (user?.user?.isPremiumUser === false) {
      setIsModalOpen(true);
      return;
    }
    router.push("/allProfiles");
  };

  return (
    <div className="bg-pink-50 space-y-6 border-pink-200 rounded-xl px-6 justify-center">
      {/* Subscription Modal */}
      <SubscriptionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

      <div className="w-full border-b-2 border-pink-200 mb-4">
        <h2 className="text-2xl font-medium text-pink-700 pb-2">
          Suggestions For You
        </h2>
      </div>

      {loading && <Loader />}
      {error && <ErrorPage status="Error" message={error} />}

      {emptyState && !loading && !error && (
        <div className="flex flex-col items-center justify-center py-16 bg-white rounded-lg shadow-md h-full">
          <h3 className="text-xl font-semibold text-pink-600 mb-2">
            No Suggestions Found
          </h3>
          <p className="text-gray-500">Please check back later!</p>
        </div>
      )}

      {!loading && !error && !emptyState && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 md:justify-items-center lg:grid-cols-3 lg:justify-items-start gap-6 ">
            {matchedProfiles.map((profile) => (
              <MatchedProfileCard key={profile.id} profile={profile} />
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center mt-4">
              <button
                onClick={handleSeeAll}
                disabled={loadingMore}
                className="hover:underline mx-auto cursor-pointer bg-pink-600 hover:bg-pink-700 text-white py-2 px-4 rounded-md font-medium transition disabled:opacity-60"
              >
                {loadingMore ? "Loading..." : "See More"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
