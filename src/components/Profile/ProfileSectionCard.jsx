"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Pencil, X } from "lucide-react";
import toast from "react-hot-toast";
import EditableInputField from "./EditableInputField";
import { useMatAppContext } from "@/context/MatAppContext";

export default function ProfileSectionCard({
  profile,
  setProfile,
  fetchProfile,
}) {
  const [tempProfile, setTempProfile] = useState(null);
  const [editSection, setEditSection] = useState(null);
  const [saving, setSaving] = useState(false);
  const { checkProfileCompletion } = useMatAppContext();

  useEffect(() => {
    if (!profile) return;

    setTempProfile({
      basicInfo: {},
      personalDetails: {},
      educationCareer: {},
      familyDetails: {},
      locationContact: {},
      partnerPreferences: {},
      ...profile,
    });
  }, [profile]);

  const handleEditToggle = (section) => {
    if (editSection === section) {
      setTempProfile(profile);
      setEditSection(null);
    } else {
      setTempProfile(profile);
      setEditSection(section);
    }
  };

  const handleUpdateSection = async () => {
    try {
      setSaving(true);

      const token = localStorage.getItem("matToken");
      if (!token) throw new Error("Token missing");

      // Deep clone to avoid mutating original tempProfile
      const updateData = JSON.parse(JSON.stringify(tempProfile));

      // Clean up invalid partnerPreferences.ageRange
      const ageRange = updateData.partnerPreferences?.ageRange;
      if (
        ageRange &&
        (ageRange.min === undefined || ageRange.max === undefined)
      ) {
        delete updateData.partnerPreferences.ageRange;
      }

      // Clean up invalid partnerPreferences.heightRange
      const heightRange = updateData.partnerPreferences?.heightRange;
      if (
        heightRange &&
        (heightRange.feet === undefined || heightRange.inches === undefined)
      ) {
        delete updateData.partnerPreferences.heightRange;
      }

      const res = await fetch("/api/user/myProfile", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ updateData }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to update profile");
      }

      setEditSection(null);
      fetchProfile();
      checkProfileCompletion();
      toast.success("Profile Updated Successfully.");
    } catch (err) {
      console.error("Error updating profile:", err);
      toast.error(`Error: ${err.message || "Unable to Update Profile"}`);
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field, value) => {
    setTempProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handleNestedInputChange = (path, value) => {
    setTempProfile((prev) => {
      const keys = path.split(".");
      const newProfile = { ...prev };
      let obj = newProfile;
      for (let i = 0; i < keys.length - 1; i++) {
        obj[keys[i]] = { ...obj[keys[i]] };
        obj = obj[keys[i]];
      }
      obj[keys[keys.length - 1]] = value;
      return newProfile;
    });
  };

  const sections = [
    {
      key: "basic",
      title: "🔹Basic Information",
      fields: [
        ["Full Name*", "fullName"],
        ["Gender*", "basicInfo.gender", "text", ["Male", "Female", "Other"]],
        ["Date of Birth*", "basicInfo.dob", "date"],
        ["Phone*", "basicInfo.phone"],
      ],
    },
    {
      key: "aboutMe",
      title: "🔹About Me",
      fields: [["Description", "aboutMe"]],
    },
    {
      key: "personal",
      title: "🔹Personal Details",
      fields: [
        [
          "Caste*",
          "personalDetails.caste",
          "text",
          [
            "Brahmin(Kumauni)",
            "Rajput(Kumauni)",
            "Brahmin(Garhwali)",
            "Rajput(Garhwali)",
            "Other",
          ],
        ],
        ["Gotra", "personalDetails.gotra"],
        [
          "Manglik Status",
          "personalDetails.manglik",
          "text",
          ["Yes", "No", "Don't Know"],
        ],
        [
          "Marital Status*",
          "personalDetails.maritalStatus",
          "text",
          ["Unmarried", "Divorced", "Widow", "Widower"],
        ],
        ["Height*", "personalDetails.height", "height"],
        ["Weight", "personalDetails.weight"],
        ["Blood Group", "personalDetails.bloodGroup", "text", ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]],
        [
          "Skin Complexion*",
          "personalDetails.skinColor",
          "text",
          [
            "Very Fair",
            "Fair",
            "Light",
            "Medium",
            "Tan",
            "Brown",
            "Dark Brown",
            "Deep",
          ],
        ],
      ],
    },
    {
      key: "educationCareer",
      title: "🔹Education & Career",
      fields: [
        [
          "Education Qualification*",
          "educationCareer.education",
          "text",
          [
            "Bachelors",
            "Doctorate",
            "Diploma",
            "Masters",
            "Undergraduate",
            "Associates Degree",
            "Honours Degree",
            "Trade School",
            "Intermediate",
            "High School",
            "Less than High School",
            "Illiterate",
          ],
        ],
        ["Education Discipline*", "educationCareer.educationDescription"],
        [
          "Occupation*",
          "educationCareer.occupation",
          "text",
          ["Govt Job", "Private Job", "Business", "Self-employed"],
        ],
        ["Company Name*", "educationCareer.company"],
        ["Job Title*", "educationCareer.jobTitle"],
        ["Job Location*", "educationCareer.jobLocation"],
        ["Hobbies*", "educationCareer.hobbies"],
        ["Annual Income Range*", "educationCareer.incomeRange", "text", ["50000-100000", "100000-150000", "150000-200000", "200000-250000", "250000-300000", "300000-350000", "350000-400000", "400000-450000", "450000-500000", "500000-550000", "550000-600000", "600000-650000", "650000-700000", "700000-750000", "750000-800000", "800000-850000", "850000-900000", "900000-950000", "950000-1000000", "1000000-1050000", "1050000-1100000", "1100000-1150000", "1150000-1200000", "1200000-1250000", "1250000-1300000", "1300000-1350000", "1350000-1400000", "1400000-1450000", "1450000-1500000", "1500000-1550000", "1550000-1600000", "1600000-1650000", "1650000-1700000", "1700000-1750000", "1750000-1800000", "1800000-1850000", "1850000-1900000", "1900000-1950000", "1950000-2000000", "2000000-Above"]],
      ],
    },
    {
      key: "familyDetails",
      title: "🔹Family Details",
      fields: [
        ["Father's Name*", "familyDetails.fatherName"],
        ["Mother's Name*", "familyDetails.motherName"],
        ["Father's Occupation*", "familyDetails.fatherOccupation"],
        ["Number of Brothers*", "familyDetails.siblings.brothers"],
        ["Number of Sisters*", "familyDetails.siblings.sisters"],
      ],
    },
    {
      key: "locationContact",
      title: "🔹Location & Contact",
      fields: [
        ["Current City*", "locationContact.city"],
        ["Native Place*", "locationContact.nativePlace"],
        ["Hometown in Uttarakhand*", "locationContact.hometownUttarakhand"],
        [
          "District in Uttrakhand*",
          "locationContact.districtUttarakhand",
          "text",
          [
            "Almora",
            "Bageshwar",
            "Chamoli",
            "Champawat",
            "Dehradun",
            "Haridwar",
            "Nainital",
            "Pauri Garhwal",
            "Pithoragarh",
            "Rudraprayag",
            "Tehri Garhwal",
            "Udham Singh Nagar",
            "Uttarkashi",
          ],
        ],
        ["Own house location*", "locationContact.ownHouseLocation"],
        ["Time/Place of Birth*", "locationContact.pob"],
      ],
    },
    {
      key: "partner",
      title: "🔹Partner Preferences",
      fields: [
        ["Preferred Age Range*", "partnerPreferences.ageRange", "range"],
        // [
        //   "Preferred Height Range",
        //   "partnerPreferences.heightRange",
        //   "heightRange",
        // ],
        [
          "Looking for*",
          "partnerPreferences.lookingFor",
          "text",
          ["Brahmin", "Rajput", "Any"],
        ],
      ],
    },
  ];

  sections.forEach((section) => {
    section.fields.forEach(([label, field]) => {
      console.log(`Section: ${section.key}, Field: ${field}`);
    });
  });

  return (
    <>
      {sections.map((section, idx) => {
        return (
          <Card
            key={idx}
            className={`mb-4 p-6 shadow-xl bg-white rounded-2xl border transition ${
              editSection === section.key
                ? "border-pink-600"
                : "border-gray-200"
            }`}
          >
            <div className="flex justify-between items-center mb-1 md:mb-3">
              <h2 className="text-lg md:text-xl font-semibold md:font-bold text-pink-600">
                {section.title}
              </h2>
              {editSection === section.key ? (
                <X
                  className="w-5 h-5 cursor-pointer text-pink-600"
                  onClick={() => handleEditToggle(section.key)}
                />
              ) : (
                <Pencil
                  className="w-5 h-5 cursor-pointer text-pink-500"
                  onClick={() => handleEditToggle(section.key)}
                />
              )}
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {section.fields.map(([label, field, type, options]) => (
                <EditableInputField
                  key={field}
                  label={label}
                  field={field}
                  type={type}
                  options={options || []}
                  tempProfile={tempProfile}
                  profile={profile}
                  editSection={editSection}
                  currentSection={section.key}
                  handleInputChange={handleInputChange}
                  handleNestedInputChange={handleNestedInputChange}
                />
              ))}
            </div>
            {editSection === section.key && (
              <Button
                className="mt-4 bg-pink-600 text-white hover:bg-pink-700"
                onClick={handleUpdateSection}
                disabled={saving}
              >
                {saving ? "Saving..." : "Update Section"}
              </Button>
            )}
          </Card>
        );
      })}
    </>
  );
}
