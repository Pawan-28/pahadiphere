"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useState } from "react";
import { CheckCircle, X } from "lucide-react";

const UploadImageModal = ({ open, onClose, onUpload, maxUploads = 2 }) => {
  const [selectedImages, setSelectedImages] = useState([]);
  const [progress, setProgress] = useState({});
  const [uploaded, setUploaded] = useState({});
  const [uploadError, setUploadError] = useState({});
  const [warning, setWarning] = useState("");

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    const totalImages = selectedImages.length + files.length;

    if (totalImages > maxUploads) {
      setWarning(`You can only upload up to ${maxUploads} images.`);
      return;
    }

    const allowedFiles = files.slice(0, maxUploads - selectedImages.length);
    const previews = allowedFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setSelectedImages((prev) => [...prev, ...previews]);
    setProgress({});
    setUploaded({});
    setWarning("");
  };

  const handleRemoveImage = (indexToRemove) => {
    setSelectedImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
    setProgress((prev) => {
      const newProgress = { ...prev };
      delete newProgress[indexToRemove];
      return newProgress;
    });
    setUploaded((prev) => {
      const newUploaded = { ...prev };
      delete newUploaded[indexToRemove];
      return newUploaded;
    });
    setUploadError((prev) => {
      const newError = { ...prev };
      delete newError[indexToRemove];
      return newError;
    });
    setWarning("");
  };

  const uploadImageToServer = async (file, index) => {
    const formData = new FormData();
    formData.append("file", file);
    const token = localStorage.getItem("matToken");

    try {
      setProgress((prev) => ({ ...prev, [index]: 10 }));
      const res = await fetch("/api/user/profile/addImages", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      setProgress((prev) => ({ ...prev, [index]: 20 }));
      if (!res.ok) throw new Error("Upload failed");
      setProgress((prev) => ({ ...prev, [index]: 40 }));
      const data = await res.json();
      setProgress((prev) => ({ ...prev, [index]: 80 }));
      return data.paths;
    } catch (err) {
      console.error("Upload error:", err);
      throw err;
    }
  };

  const handleUploadClick = async () => {
    const uploadedUrls = [];

    for (let i = 0; i < selectedImages.length; i++) {
      const img = selectedImages[i];

      try {
        const imageUrl = await uploadImageToServer(img.file, i);
        setProgress((prev) => ({ ...prev, [i]: 100 }));
        setUploaded((prev) => ({ ...prev, [i]: true }));
        setUploadError((prev) => ({ ...prev, [i]: null }));
        uploadedUrls.push(imageUrl);
      } catch (err) {
        setProgress((prev) => ({ ...prev, [i]: 0 }));
        setUploaded((prev) => ({ ...prev, [i]: false }));
        setUploadError((prev) => ({ ...prev, [i]: "Failed to upload" }));
      }
    }

    if (uploadedUrls.length > 0) {
      onUpload(uploadedUrls);
      setSelectedImages([]);
      setProgress({});
      setUploaded({});
      onClose();
    }
  };

  const handleClose = () => {
    setSelectedImages([]);
    setProgress({});
    setUploaded({});
    setWarning("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-xl p-6 bg-white rounded-xl shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-pink-600 text-xl">Upload Images</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          {/* Upload Button */}
          <div className="flex flex-col gap-2 mt-2">
            <label
              htmlFor="fileUpload"
              className={`cursor-pointer flex items-center justify-center gap-2 p-3 border-2 border-dashed rounded-lg transition ${
                selectedImages.length >= maxUploads
                  ? "border-gray-300 bg-gray-100 cursor-not-allowed text-gray-400"
                  : "border-pink-400 bg-pink-50 hover:bg-pink-100 text-pink-600"
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1M4 12l4-4m0 0l4 4m-4-4v12"
                />
              </svg>
              <span className="font-medium">
                {selectedImages.length >= maxUploads
                  ? `Max ${maxUploads} images reached`
                  : `Click to upload images (max ${maxUploads})`}
              </span>
            </label>

            <input
              id="fileUpload"
              type="file"
              accept="image/*"
              multiple
              disabled={selectedImages.length >= maxUploads}
              onChange={handleImageChange}
              className="hidden"
            />

            {warning && <p className="text-sm text-red-500 text-center">{warning}</p>}
          </div>

          {/* Previews */}
          <div className="grid grid-cols-2 gap-4">
            {selectedImages.map((img, idx) => (
              <div key={idx} className="relative border rounded-lg p-2 shadow bg-pink-50">
                <button
                  type="button"
                  onClick={() => handleRemoveImage(idx)}
                  className="absolute top-1 right-1 bg-white rounded-full p-1 shadow hover:bg-red-100 transition"
                >
                  <X className="h-4 w-4 text-red-500" />
                </button>

                <img
                  src={img.preview}
                  alt={`Preview ${idx}`}
                  className="w-full h-32 object-contain rounded"
                />

                {progress[idx] >= 0 && !uploaded[idx] && (
                  <div className="mt-2">
                    <Progress value={progress[idx]} />
                    <p className="text-xs text-center mt-1 text-pink-600">{progress[idx]}%</p>
                  </div>
                )}

                {uploaded[idx] && (
                  <div className="flex items-center justify-center gap-1 mt-2 text-green-600 text-sm">
                    <CheckCircle size={16} />
                    Uploaded successfully!
                  </div>
                )}

                {uploadError[idx] && (
                  <p className="text-red-500 text-xs mt-1 text-center">{uploadError[idx]}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        <DialogFooter className="mt-6">
          <Button variant="ghost" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            onClick={handleUploadClick}
            disabled={selectedImages.length === 0}
            className="bg-pink-600 hover:bg-pink-700 text-white"
          >
            Upload
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default UploadImageModal;
