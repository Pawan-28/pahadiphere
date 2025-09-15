"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useMatAppContext } from "@/context/MatAppContext";
import axios from "axios";
import toast from "react-hot-toast";
import Loader from "@/components/Loader/Loader";
import RequestList from "@/components/RequestList/request";
import SubscriptionModal from "@/components/SubscriptionModal/SubscriptionModal";

const RequestPage = () => {
  const router = useRouter();
  const token =
    typeof window !== "undefined" ? localStorage.getItem("matToken") : "";

  const [loading, setLoading] = useState(true);
  const [myRequestList, setMyRequestList] = useState([]);
  const [sentRequestList, setSentRequestList] = useState([]);
  const [loadingSent, setLoadingSent] = useState(true);
  const [expandReceived, setExpandReceived] = useState(false);
  const [expandSent, setExpandSent] = useState(true);
  const isPremiumUser = typeof window !== "undefined" && localStorage.getItem("userPremium") === "true";
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    // Fetch received requests
    const fetchReceived = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("matToken");
        const res = await axios.get("/api/requestMobile/myMobileRequest", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data) {
          setMyRequestList(res.data);
        } else {
          toast.error("Something went wrong");
        }
      } catch (err) {
        console.error(err);
        toast.error("Failed to load request.");
      } finally {
        setLoading(false);
      }
    };
    // Fetch sent requests
    const fetchSent = async () => {
      try {
        setLoadingSent(true);
        const token = localStorage.getItem("matToken");
        const res = await axios.get("/api/requestMobile/sentRequests", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data) {
          setSentRequestList(res.data);
        }
      } catch (err) {
        toast.error("Failed to load sent requests.");
      } finally {
        setLoadingSent(false);
      }
    };
    fetchReceived();
    fetchSent();
  }, []);

  const handleAction = async (id, action) => {
    try {
      const response = await fetch("/api/requestMobile/updateRequest", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id, action }),
      });
      const data = await response.json();
      if (data.success) {
        setMyRequestList((prev) =>
          prev.map((req) => (req._id === id ? { ...req, status: action } : req))
        );
        toast.success(`Request ${action}`);
      } else {
        toast.error(data.message || "Failed to update request");
      }
    } catch (err) {
      toast.error("Failed to update request");
    }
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

  // Table for received requests
  const renderReceivedTable = () => (
    <div className="md:mb-8 mb-2 p-4 border border-pink-200 bg-white rounded-xl shadow-lg">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg md:text-xl font-semibold text-pink-700">
          Requests You Received
        </h3>
        <button
          className="text-3xl md:text-4xl text-pink-600 hover:text-pink-800 font-bold w-8 h-8 flex items-center justify-center"
          onClick={() => setExpandReceived((prev) => !prev)}
        >
          {expandReceived ? "−" : "+"}
        </button>
      </div>
      {expandReceived && (
        <>
          {loading ? (
            <div className="flex justify-center items-center">
              <Loader />
            </div>
          ) : myRequestList.length === 0 ? (
            <div className="text-center text-gray-500 py-4 text-xs md:text-base">
              No requests received
            </div>
          ) : (
            <div className="overflow-x-auto">
              {myRequestList.map((data) => (
                <RequestList
                  key={data._id}
                  req={data}
                  onAction={(id, action) => {
                    if (!isPremiumUser) {
                      setIsModalOpen(true);
                      return;
                    }
                    handleAction(id, action);
                  }}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );

  // Table for sent requests
  const renderSentTable = () => (
    <div className="md:mb-8 mb-2 p-4 border border-pink-200 bg-white rounded-xl shadow-lg">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg md:text-xl font-semibold text-pink-700">
          Requests You Sent
        </h3>
        <button
          className="text-3xl md:text-4xl text-pink-600 hover:text-pink-800 font-bold w-8 h-8 flex items-center justify-center"
          onClick={() => setExpandSent((prev) => !prev)}
        >
          {expandSent ? "−" : "+"}
        </button>
      </div>
      {expandSent && (
        <>
          {loadingSent ? (
            <div className="flex justify-center items-center">
              <Loader />
            </div>
          ) : sentRequestList.length === 0 ? (
            <div className="text-center text-gray-500 py-4 text-xs md:text-base">
              No sent requests
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full table-auto text-xs md:text-base">
                <thead className="bg-pink-100 text-pink-800">
                  <tr>
                    <th className="py-2 px-2 sm:px-4">Name</th>
                    <th className="py-2 px-2 sm:px-4">Status</th>
                    <th className="py-2 px-2 sm:px-4">Requested At</th>
                    <th className="py-2 px-2 sm:px-4">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {sentRequestList.map((req) => (
                    <tr
                      key={req._id}
                      className="border-b hover:bg-pink-50 text-center"
                    >
                      <td className="py-2 px-2 sm:px-4 font-medium">
                        {req.toUser?.name || "-"}
                      </td>
                      <td className="py-2 px-2 sm:px-4">
                        <span
                          className={
                            req.status === "approved"
                              ? "text-green-600"
                              : req.status === "rejected"
                              ? "text-red-600"
                              : "text-yellow-600"
                          }
                        >
                          {req.status}
                        </span>
                      </td>
                      <td className="py-2 px-2 sm:px-4">
                        {req.requestedAt
                          ? new Date(req.requestedAt).toLocaleDateString()
                          : "-"}
                      </td>
                      <td className="py-2 px-2 sm:px-4">
                        <button
                          className="text-pink-600 hover:underline"
                          onClick={() => handleViewProfile(req.toUser?._id)}
                        >
                          View Profile
                        </button>
                      </td>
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
          All Requests
        </h2>
        {renderSentTable()}
        {renderReceivedTable()}
        <SubscriptionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      </div>
    </div>
  );
};

export default RequestPage;
