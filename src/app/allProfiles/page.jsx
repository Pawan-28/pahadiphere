"use client";

import { useEffect, useState } from "react";
import MatchedProfileCard from "@/components/Homepage/MatchedProfileCard";
import FilterSidebar from "@/components/FilterSidebar/FilterSidebar";
import Loader from "@/components/Loader/Loader";
import ErrorPage from "@/components/ErrorPage/ErrorPage";
import toast from "react-hot-toast";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";
import { useRouter, useSearchParams } from "next/navigation";

export default function AllProfile() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const page = parseInt(searchParams.get("page") || "1");

  const [filters, setFilters] = useState({
    age: "",
    caste: "",
    maritalStatus: "",
    location: "",
  });

  const [filteredProfiles, setFilteredProfiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState({ status: "", message: "" });
  const [paginationData, setPaginationData] = useState({
    totalPages: 1,
    perPage: 100,
  });

  const [goPage, setGoPage] = useState(page);

  const fetchProfiles = async () => {
    setLoading(true);
    setError({ status: "", message: "" });

    try {
      const queryParams = new URLSearchParams();

      if (filters.age) queryParams.append("age", filters.age);
      if (filters.caste) queryParams.append("caste", filters.caste);
      if (filters.maritalStatus) queryParams.append("maritalStatus", filters.maritalStatus);
      if (filters.location) queryParams.append("location", filters.location);

      queryParams.append("page", page.toString());
      queryParams.append("limit", paginationData.perPage.toString());

      const token = localStorage.getItem("matToken");

      const res = await fetch(`/api/allProfiles?${queryParams.toString()}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Failed to fetch profiles");

      const data = await res.json();

      setFilteredProfiles(data.data);
      setPaginationData({
        totalPages: data.pagination.totalPages,
        perPage: data.pagination.perPage,
      });
      setGoPage(data.pagination.currentPage);
    } catch (err) {
      setError({
        status: "Error",
        message: err.message || "Something went wrong",
      });
    } finally {
      setLoading(false);
    }
  };

  // Trigger fetch when URL page param changes
  useEffect(() => {
    fetchProfiles();
  }, [page]);

  const handlePageChange = (newPage) => {
    router.push(`?page=${newPage}`);
  };

  const handleGoPage = () => {
    const pageNum = parseInt(goPage);
    if (isNaN(pageNum) || pageNum < 1 || pageNum > paginationData.totalPages) {
      toast.error(`Page ${goPage} does not exist!`, { position: "top-center" });
      return;
    }
    handlePageChange(pageNum);
  };

  if (loading) return <Loader />;
  if (error.message)
    return <ErrorPage status={error.status} message={error.message} />;

  return (
    <div className="flex flex-col lg:flex-row gap-6 lg:py-6 px-6 py-3 max-w-7xl mx-auto">
      <FilterSidebar filters={filters} setFilters={setFilters} />

      <div className="flex-1">
        <div className="w-full border-b-2 border-pink-200">
          <h2 className="text-xl md:text-2xl font-medium text-pink-700 pb-2">All Profiles</h2>
        </div>

        {filteredProfiles.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-full p-6 shadow-sm">
            <div className="flex flex-col items-center justify-center text-center space-y-6 p-6 max-w-2xl mx-auto bg-white rounded-lg shadow-lg">
              <div className="text-6xl text-pink-500">
                <i className="fas fa-search"></i>
              </div>
              <h2 className="text-2xl font-bold text-pink-500">No Profiles Found</h2>
              <p className="text-lg text-gray-400">
                Sorry, we couldn't find any profiles matching your search criteria.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap w-full min-h-full items-start">
            <div className="sticky top-31 z-20 w-full flex items-center justify-between bg-pink-50 border-pink-200 px-4 py-2 text-sm">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 1}
                className="text-pink-600 border border-pink-600 rounded-md px-1 md:px-4 py-1 disabled:text-pink-200 disabled:border-pink-200"
              >
                <span className="hidden md:inline">Previous</span>
                <FaArrowLeft className="md:hidden" size={12} />
              </button>

              <div className="flex items-center gap-2">
                <span>Page</span>
                <input
                  type="number"
                  value={goPage}
                  onChange={(e) => setGoPage(e.target.value)}
                  className="w-12 px-1 py-1 text-center border border-pink-300 rounded"
                  min={1}
                  max={paginationData.totalPages}
                />
                <span>of {paginationData.totalPages}</span>
                <button
                  onClick={handleGoPage}
                  className="px-3 py-1 bg-pink-600 text-white rounded-md text-xs"
                >
                  Go
                </button>
              </div>

              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page === paginationData.totalPages}
                className="text-pink-600 border border-pink-600 rounded-md px-1 md:px-4 py-1 disabled:text-pink-200 disabled:border-pink-200"
              >
                <span className="hidden md:inline">Next</span>
                <FaArrowRight className="md:hidden" size={12} />
              </button>
            </div>

            <div className="flex flex-wrap md:flex-row lg:justify-start justify-center gap-2 md:gap-4">
              {filteredProfiles.map((profile) => (
                <MatchedProfileCard key={profile.id} profile={profile} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
