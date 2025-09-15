"use client";
import { useEffect } from "react";
import { useMatAppContext } from "@/context/MatAppContext";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";

export default function ProfileViewListener() {
  const { socket } = useMatAppContext();
  const router = useRouter();

  useEffect(() => {
    if (!socket) return;

    const handler = (data) => {
      toast(
        (t) => (
          <div className="relative">
            {/* Close button */}
            <button
              className="absolute top-0 right-0 text-gray-400 hover:text-gray-600 transition-colors"
              onClick={() => toast.dismiss(t.id)}
            >
              <X size={16} />
            </button>
            
            <div className="pr-6">{data.message}</div>
            <div className="mt-2 flex justify-center gap-2">
              <button
                className="bg-pink-600 text-white px-3 py-1 rounded text-xs"
                onClick={() => {
                  toast.dismiss(t.id);
                  router.push(`/chat?userId=${data.from}`);
                }}
              >
                Yes
              </button>
              <button
                className="bg-gray-300 text-gray-700 px-3 py-1 rounded text-xs"
                onClick={() => toast.dismiss(t.id)}
              >
                No
              </button>
            </div>
          </div>
        ),
        {
          duration: 4000,
        }
      );
    };

    // const handlerRequest = (data) => {
    //   toast(data.message, {
    //     icon: "👀",
    //     duration: 10000,
    //   });
    // };

    socket.on("profileViewed", handler);
    // socket.on("requestNumber", handlerRequest);

    return () => {
      socket.off("profileViewed", handler);
      // socket.off("requestNumber", handlerRequest);
    };
  }, [socket, router]);

  return null;
}
