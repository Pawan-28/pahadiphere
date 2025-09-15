"use client";

import { useState } from "react";
import { ImagePlus } from "lucide-react";
import UploadImageModal from "../Profile/UploadImageModal";
import { useRouter } from "next/navigation";
import { useMatAppContext } from "@/context/MatAppContext";

export default function MediaUploadForm({ initialData }) {
  const [uploadedImages, setUploadedImages] = useState(
    initialData?.media?.images || []
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const { checkProfileCompletion } = useMatAppContext();

  const handleUpload = (newImages) => {
    setUploadedImages((prev) => [...prev, ...newImages.flat()]);
    setError("");
  };

  const handleSubmitImages = () => {
    if (uploadedImages.length === 0) {
      setError("Please upload at least one image");
      return;
    }
    checkProfileCompletion();
    router.push("/home");
  };

  const remainingUploads = Math.max(0, 2 - uploadedImages.length);

  return (
    <div className="max-w-4xl mx-auto p-6 bg-pink-50 shadow-none lg:shadow-lg rounded-2xl mt-10 lg:border border-0 lg:border-pink-500">
      <h2 className="text-2xl font-semibold text-pink-700 mb-6 text-center">
        Upload Your Images
      </h2>

      <div className="flex gap-5 flex-col lg:flex-row justify-center items-center">
        <button
          onClick={() => remainingUploads > 0 && setIsModalOpen(true)}
          className={`bg-pink-500 px-10 py-2 text-lg flex gap-5 rounded text-white ${
            remainingUploads > 0
              ? "cursor-pointer border-pink-400 hover:bg-pink-100"
              : "cursor-not-allowed border-gray-300 bg-gray-100"
          }`}
        >
          Click Here To Upload!
          <ImagePlus
            className={`w-8 h-8 ${
              remainingUploads > 0 ? "text-white" : "text-gray-400"
            }`}
          />
        </button>
        <p className="italic text-pink-700 mb-6 text-center">
          *User need to upload minimum of one image.
        </p>
      </div>

      {/* Uploaded Images Preview */}
      {uploadedImages.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
          {uploadedImages.map((url, idx) => (
            <img
              key={idx}
              src={url}
              alt={`Uploaded ${idx}`}
              className="w-full h-60 object-cover rounded-lg border border-pink-300"
            />
          ))}
        </div>
      )}

      {error && (
        <p className="text-red-500 text-sm mt-4 text-center">{error}</p>
      )}

      <div className="pt-6 text-right">
        <button
          type="button"
          onClick={handleSubmitImages}
          className="bg-pink-600 hover:bg-pink-700 text-white font-medium py-2 px-6 rounded-md shadow disabled:opacity-50"
          disabled={uploadedImages.length === 0}
        >
          Go to Dashboard
        </button>
      </div>

      {/* Upload Modal */}
      <UploadImageModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onUpload={handleUpload}
        maxUploads={remainingUploads}
      />
    </div>
  );
}
