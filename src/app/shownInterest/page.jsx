"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useMatAppContext } from "@/context/MatAppContext";
import axios from "axios";
import toast from "react-hot-toast";
import Loader from "@/components/Loader/Loader";

const InterestsPage = () => {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [myInterests, setMyInterests] = useState([]);
  const [interestedInMe, setInterestedInMe] = useState([]);
  const [expandMyInterests, setExpandMyInterests] = useState(false);
  const [expandInterestedInMe, setExpandInterestedInMe] = useState(true);

  useEffect(() => {
    const fetchInterests = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("matToken");

        const res = await axios.get("/api/user/myInterest", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const { success, message, data } = res.data;
        // console.log("DATA " , data)

        if (success) {
          setMyInterests(data.myInterests);
          setInterestedInMe(data.interestedInMe);
        } else {
          toast.error(message || "Something went wrong");
        }
      } catch (err) {
        console.error(err);
        toast.error("Failed to load interests.");
      } finally {
        setLoading(false);
      }
    };

    fetchInterests();
  }, []);

  const handleViewProfile = (userId) => {
    router.push(`/userDetails/${userId}`);
  };

  const handleRemoveInterest = async (userId) => {
    try {
      setLoading(true);
      const token = localStorage.getItem("matToken");

      await axios.delete(`/api/user/myInterest`, {
        headers: { Authorization: `Bearer ${token}` },
        data :{targetUserId : userId}
      });

      setMyInterests((prev) => prev.filter((item) => item._id !== userId));
      toast.success("Interest removed successfully!");
    } catch (err) {
      toast.error("Failed to remove interest.");
    } finally {
      setLoading(false);
    }
  };

  // console.log({"My Intrests" : myInterests , "Int in Me " : interestedInMe})

  const renderTable = (
    title,
    profiles,
    expand,
    toggleExpand,
    showAction = false
  ) => (
    <div className="md:mb-8 mb-2 p-4 border border-pink-200 bg-white rounded-xl shadow-lg">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg md:text-xl font-semibold text-pink-700">
          {title}
        </h3>
        <button
          className="text-3xl md:text-4xl text-pink-600 hover:text-pink-800 font-bold w-8 h-8 flex items-center justify-center"
          onClick={toggleExpand}
        >
          {expand ? "−" : "+"}
        </button>
      </div>

      {expand && (
        <>
          {profiles.length === 0 ? (
            <div className="text-center text-gray-500 py-4 text-xs md:text-base">
              No data available
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full table-auto text-xs md:text-base">
                <thead className="bg-pink-100 text-pink-800">
                  <tr>
                    <th className="py-2 px-2 sm:px-4">Name</th>
                    <th className="py-2 px-2 sm:px-4">Caste</th>
                    <th className="py-2 px-2 sm:px-4">Action</th>
                    {showAction && (
                      <th className="py-2 px-2 sm:px-4">Action</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {profiles.map((profile) => (
                    <tr
                      key={profile._id}
                      className="border-b hover:bg-pink-50 text-center"
                    >
                      <td className="py-2 px-2 sm:px-4">{profile.firstName} {profile.lastName}</td>
                      <td className="py-2 px-2 sm:px-4">
                        {profile.personalDetails?.caste || "-"}
                      </td>
                      <td className="py-2 px-2 sm:px-4">
                        <button
                          className="text-pink-600 hover:underline"
                          onClick={() => handleViewProfile(profile._id)}
                        >
                          View Profile
                        </button>
                      </td>
                      {showAction && (
                        <td className="py-2 px-2 sm:px-4">
                          <button
                            className="text-red-600 hover:underline"
                            onClick={() => handleRemoveInterest(profile._id)}
                          >
                            Remove Interest
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-pink-50 md:py-10 py-4">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl md:text-3xl font-bold text-center text-pink-800 mb-8">
          Your Interests
        </h2>

        {loading ? (
          <div className="flex justify-center items-center">
           <Loader/>
          </div>
        ) : (
          <>
            {renderTable(
              "Profiles You Are Interested In",
              myInterests,
              expandMyInterests,
              () => setExpandMyInterests((prev) => !prev),
              true
            )}
            {renderTable(
              "Profiles Interested In You",
              interestedInMe,
              expandInterestedInMe,
              () => setExpandInterestedInMe((prev) => !prev)
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default InterestsPage;
