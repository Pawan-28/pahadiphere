import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";

// Helper to format time as 'x min ago', '1 hr ago', etc.
function formatTimeAgo(dateString) {
  const now = new Date();
  const date = new Date(dateString);
  const diff = Math.floor((now - date) / 1000); // in seconds
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hr ago`;
  if (diff < 172800) return '1 day ago';
  return `${Math.floor(diff / 86400)} days ago`;
}

const RequestList = ({ req, onAction }) => {
  const router = useRouter();
  const [status, setStatus] = useState(req.status);
  const isPremiumUser = typeof window !== "undefined" && localStorage.getItem("userPremium") === "true";

  const handleProfileClick = () => {
    router.push(`/userDetails/${req.requesterId}`);
  };

  return (
    <>
      <div
        key={req._id}
        className="border-b-1 border-gray-400 p-2 mb-2 shadow-md flex justify-between items-center"
      >
        <div>
          <p
            className="text-lg font-medium cursor-pointer"
            onClick={handleProfileClick}
          >
            {req.requesterName}
          </p>
          <p className="text-sm text-gray-500">
            {formatTimeAgo(req.requestedAt)}
          </p>
        </div>
        {status === "pending" && (
          <div className="flex gap-2">
            <button
              className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600"
              onClick={() => {
                onAction(req._id, "approved");
                // Only update local status if premium
                if (isPremiumUser) setStatus("approved");
              }}
            >
              Approve
            </button>
            <button
              className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
              onClick={() => {
                onAction(req._id, "rejected");
                // Only update local status if premium
                if (isPremiumUser) setStatus("rejected");
              }}
            >
              Reject
            </button>
          </div>
        )}
        {status === "approved" && (
          <button
            className="bg-green-500 text-white px-3 py-1 rounded hover:bg-blue-600"
            disabled={true}
          >
            Approved
          </button>
        )}
        {status === "rejected" && (
          <div className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600">
            Reject
          </div>
        )}
      </div>
    </>
  );
};

export default RequestList;
