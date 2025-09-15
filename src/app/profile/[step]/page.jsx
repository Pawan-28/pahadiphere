// app/profile/[step]/page.jsx
"use client";

import { useRouter, useParams } from "next/navigation";
import { profileSteps, getStepPath } from "@/lib/utils/profileSteps";
import PersonalDetailsForm from "@/components/ProfileSteps/PersonalDetailsForm";
import { useMatAppContext } from "@/context/MatAppContext";
import EducationCareerForm from "@/components/ProfileSteps/EducationCareerForm";
import FamilyDetailsForm from "@/components/ProfileSteps/FamilyDetailsForm";
import LocationContactForm from "@/components/ProfileSteps/LocationContactForm";
import MediaUploadForm from "@/components/ProfileSteps/MediaUploadForm";
import PartnerPreferencesForm from "@/components/ProfileSteps/PartnerPreferencesForm";
import Loader from "@/components/Loader/Loader";
import { useState } from "react";
import { useEffect } from "react";

// props: totalSteps (number), currentStep (number, 0-based)
const Stepper = ({ totalSteps, currentStep }) => {
  return (
    <div className="flex items-center justify-between w-full py-6">
      {Array.from({ length: totalSteps }).map((_, idx) => (
        <div key={idx} className="flex items-center">
          {/* Step circle */}
          <div className="relative flex items-center justify-center">
            {idx < currentStep ? (
              // Completed step
              <div className="w-6 h-6 rounded-full bg-emerald-600 flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
            ) : idx === currentStep ? (
              // Current step
              <div className="w-6 h-6 rounded-full border-2 border-pink-500 bg-white flex items-center justify-center">
                <div className="w-3 h-3 rounded-full bg-pink-500 opacity-30" />
              </div>
            ) : (
              // Upcoming step
              <div className="w-6 h-6 rounded-full bg-pink-200" />
            )}
          </div>
          {/* Line between steps */}
          {idx < totalSteps - 1 && (
            <div
              className={`h-1 w-8 mx-1 ${
                idx < currentStep
                  ? "bg-emerald-600"
                  : idx === currentStep
                  ? "bg-pink-400"
                  : "bg-pink-200"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
};

export default function StepPage() {
  const token = localStorage.getItem("matToken");
  
  const { profileData, setProfileData } = useMatAppContext();
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const params = useParams();
  const currentStep = Number(params.step);

  useEffect(() => {
    if (!token) {
      router.push("/");
    }
  }, [token, router]);

  const handleNext = async (data) => {
    const token = localStorage.getItem("matToken");
    setLoading(true); // Start loading

    try {
      setProfileData((prev) => ({ ...prev, ...data }));

      const res = await fetch("/api/user/myProfile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ updateData: { ...profileData, ...data } }),
      });

      const json = await res.json();

      if (!json.success) {
        alert(json.message || "Something went wrong");
        return;
      }

      const nextStep = currentStep + 1;
      if (nextStep <= profileSteps.length) {
        router.push(getStepPath(nextStep));
      } else {
        router.push("/");
      }
    } catch (err) {
      console.error("Error updating profile:", err);
      alert("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="h-[80vh]"><Loader /></div>;
  }

  const stepComponentMap = {
    2: <PersonalDetailsForm onNext={handleNext} initialData={profileData} />,
    3: <EducationCareerForm onNext={handleNext} initialData={profileData} />,
    4: <FamilyDetailsForm onNext={handleNext} initialData={profileData} />,
    5: <LocationContactForm onNext={handleNext} initialData={profileData} />,
    6: <PartnerPreferencesForm onNext={handleNext} initialData={profileData} />,
    7: <MediaUploadForm onNext={handleNext} initialData={profileData} />,
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 min-h-[65vh]">
      {/* Stepper at the top */}
      <Stepper totalSteps={profileSteps.length} currentStep={currentStep - 1} />
      {/* Render the current step's form/component */}
      {stepComponentMap[currentStep] || <div>Invalid Step</div>}
    </div>
  );
}
