"use client";

import { useEffect, useState } from "react";
import { Card, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";
import { Button } from "../ui/button";
import Loader from "../Loader/Loader";
import ErrorPage from "../ErrorPage/ErrorPage";

export default function ProfileCard() {
  const [profileSections, setProfileSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [overallProgress, setOverallProgress] = useState(0);
  const [profilePicUrl, setProfilePicUrl] = useState(null);

  useEffect(() => {
    const fetchProfileSections = async () => {
      try {
        const token = localStorage.getItem("matToken");
        const response = await fetch("/api/profileCompletion", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch profile data");
        }

        const sections = data.data.profileSections || [];
        setProfileSections(sections);
        setProfilePicUrl(data.data.profilePicUrl);

        // Calculate overall progress
        if (sections.length > 0) {
          const total = sections.reduce((acc, curr) => acc + curr.percent, 0);
          const average = Math.round(total / sections.length);
          setOverallProgress(average);
        }
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileSections();
  }, []);

  if (loading) {
    return <Loader />;
  }

  if (error) {
    return (
      <ErrorPage
        status={error.status}
        message="Something Went Wromg"
        btnShow={false}
      />
    );
  }

  return (
    <Card className="m-auto p-6 w-full max-w-sm bg-white shadow-p-6 rounded-2xl border border-pink-200">
      <div className="flex flex-col items-center gap-3">
        {/* <Image
          src={profilePicUrl ? `${profilePicUrl}` : UserIcon}
          alt="User Avatar"
          className="rounded-full border-4 border-pink-500 w-[100px] h-[100px] object-cover"
          width={100}
          height={100}
        /> */}
        <img
          src={profilePicUrl ? profilePicUrl : "/uploads/user.png"}
          alt="preview"
          className="rounded-full border-4 border-pink-500 w-[100px] h-[100px] object-cover"
        />
        <h2 className="text-lg font-semibold text-pink-700">
          Your Profile Progress
        </h2>
      </div>

      {/* Section wise Progress */}
      <div className="mt-6 space-y-4">
        {profileSections.map((section) => (
          <div key={section.title} className="space-y-1">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">
                {section.title}
              </span>
              <span className="text-sm font-semibold text-pink-600">
                {section.percent}%
              </span>
            </div>
            <Progress value={section.percent} className="h-2 bg-pink-100" />
          </div>
        ))}
      </div>

      <CardFooter className="justify-center mt-4">
        <Link href="/myProfileDetails" passHref>
          <Button className="w-full bg-pink-600 text-white hover:bg-pink-700">
            Edit Profile
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
