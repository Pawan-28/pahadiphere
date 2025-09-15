import Image from "next/image";
import { Trash2, Upload, X, MoreVertical, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import UploadImageModal from "@/components/Profile/UploadImageModal";
import { useState } from "react";
import { Card } from "../ui/card";
import { toast } from "react-hot-toast";

export default function ImageGallery({ profile, setProfile }) {
  const [modalImage, setModalImage] = useState(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [mobileMenuIndex, setMobileMenuIndex] = useState(null);
  const maxImages = 2;
  const uploadedCount = profile?.media?.images?.length || 0;
  const remainingUploads = Math.max(maxImages - uploadedCount, 0);

  const handleImageUpload = (uploadedUrls) => {
    const flatUrls = uploadedUrls.flat();
    setProfile((prev) => ({
      ...prev,
      media: {
        ...(prev.media || {}),
        images: [...(prev.media?.images || []), ...flatUrls],
      },
    }));
  };

  const makeProfilePicture = async (index) => {
    const token = localStorage.getItem("matToken");
    try {
      const response = await fetch("/api/user/myProfile/changeProfilePic", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ selectedImageIndex: index }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update profile picture");
      }

      setProfile(data.data);
      toast.success("Profile picture updated successfully");
    } catch (err) {
      console.error("Error updating profile picture:", err);
      toast.error("Error updating profile picture");
    }
  };

  const deleteImage = async (imageUrl, idx) => {
    const token = localStorage.getItem("matToken");

    try {
      const response = await fetch("/api/user/profile/deleteImage", {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ imageUrl }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete image");
      }

      setProfile((prev) => ({
        ...prev,
        media: {
          ...(prev.media || {}),
          images: prev.media?.images.filter((_, i) => i !== idx),
        },
      }));

      toast.success("Image deleted successfully!");
    } catch (err) {
      console.error("Error deleting image:", err);
      toast.error("Error deleting image.");
    }
  };

  return (
    <>
      <Card className="mb-4 p-4 shadow-xl bg-white border border-gray-200 rounded-2xl">
        <div className="flex flex-row justify-between items-start sm:items-center gap-2 mb-4">
          <h2 className="text-xl font-bold text-pink-600">
            📸 Image Gallery{" "}
            <span className="text-sm font-semibold-">
              (atleast 1 image should be uploaded)
            </span>
          </h2>
          <Button
            className="bg-pink-600 text-white hover:bg-pink-700 disabled:opacity-50"
            onClick={() => setShowUploadModal(true)}
            disabled={remainingUploads === 0}
          >
            <span className="hidden md:inline">Upload Image</span>
            <Upload size={16} className="ml-1" />
          </Button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 justify-items-center">
          {uploadedCount > 0 ? (
            profile.media.images.map((img, idx) => (
              <div
                key={idx}
                className="group relative w-full max-w-[140px] aspect-square flex items-center justify-center border border-pink-600 rounded bg-pink-100 overflow-hidden"
              >
                {/* <Image
                  src={`${img}`}
                  alt={`Gallery ${idx}`}
                  width={140}
                  height={140}
                  onClick={() => setModalImage(img)}
                  className="object-cover w-full h-full cursor-pointer transition duration-300"
                /> */}

                <img
                  src={`${img}`}
                  alt={`Gallery ${idx}`}
                  onClick={() => setModalImage(img)}
                  className="object-cover w-full h-full cursor-pointer transition duration-300"
                />

                {/* Desktop Hover Buttons */}
                <div className="absolute bottom-0 left-0 w-full bg-white/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300  flex-col gap-1 hidden md:flex">
                  <button
                    onClick={() => makeProfilePicture(idx)}
                    className="bg-pink-500 text-white text-xs px-2 py-1 opacity-50 hover:opacity-100"
                  >
                    Set As Profile Pic
                  </button>
                  <button
                    onClick={() => deleteImage(img, idx)}
                    className="bg-red-500 text-white text-xs px-2 py-1 opacity-50 hover:opacity-100 flex items-center justify-center gap-1"
                  >
                    Delete <Trash2 size={14} />
                  </button>
                </div>

                {/* Mobile Three-dot Menu */}
                <div className="absolute top-1 right-1 md:hidden z-10">
                  <button
                    onClick={() =>
                      setMobileMenuIndex((prev) => (prev === idx ? null : idx))
                    }
                    className="bg-white/80 text-black rounded-full p-1 shadow-sm"
                  >
                    <MoreVertical size={18} />
                  </button>

                  {mobileMenuIndex === idx && (
                    <div className="absolute right-0 top-8 w-32 flex flex-col items-stretch gap-1 p-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                      <button
                        onClick={() => {
                          makeProfilePicture(idx);
                          setMobileMenuIndex(null);
                        }}
                        className="flex items-center justify-center gap-1 text-xs text-white bg-pink-300 px-2 py-1 rounded hover:bg-pink-400 transition"
                      >
                        <Star size={14} /> Set Profile Pic
                      </button>
                      <button
                        onClick={() => {
                          deleteImage(img, idx);
                          setMobileMenuIndex(null);
                        }}
                        className="flex items-center justify-center gap-1 text-xs text-white bg-red-500 px-2 py-1 rounded hover:bg-red-600 transition"
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  )}
                </div>

                {/* Badge */}
                {profile.media?.selectedImageIndex === idx && (
                  <div className="absolute top-1 left-1 bg-pink-600 text-white text-xs px-2 py-0.5 rounded shadow-md">
                    Profile Pic
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-gray-500 col-span-full text-center italic">
              No images uploaded yet.
            </div>
          )}
        </div>

        {/* Upload Modal with upload limit */}
        <UploadImageModal
          open={showUploadModal}
          onClose={() => setShowUploadModal(false)}
          onUpload={handleImageUpload}
          maxUploads={remainingUploads}
        />
      </Card>

      {/* Fullscreen Modal View */}
      {modalImage && (
        <div className="fixed inset-0 bg-black bg-opacity-80 z-50 flex items-center justify-center p-4">
          <div className="relative max-w-full max-h-full">
            {/* <Image
              src={modalImage}
              alt="Full View"
              width={800}
              height={600}
              className="rounded-lg shadow-xl w-auto h-auto max-w-full max-h-[80vh] object-contain"
            /> */}
            <img
              src={modalImage}
              alt="preview"
              className="rounded-lg shadow-xl w-auto h-auto max-w-full max-h-[80vh] object-contain"
            />
            <button
              onClick={() => setModalImage(null)}
              className="absolute top-2 right-2 bg-white text-black rounded-full p-1 hover:bg-gray-200"
            >
              <X size={20} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
