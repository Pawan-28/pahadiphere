import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import User from "@/lib/models/User";
import { getTokenFromHeader } from "@/lib/getToken";

export async function GET(req) {
  try {
    await connectDb();

    const token = getTokenFromHeader(req);
    if (!token) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Token missing or invalid" },
        { status: 401 }
      );
    }

    const user = await User.findById(token.id).lean();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    const profileSections = [];

    // Basic Information
    const basicCompletedFields = [
      user.firstName,
      user.lastName,
      user.profileFor,
      user.basicInfo?.gender,
      user.basicInfo?.dob,
      user.basicInfo?.phone,
    ].filter(Boolean).length;

    profileSections.push({
      title: "Basic Information",
      percent: Math.round((basicCompletedFields / 6) * 100),
    });

    // Personal Details
    const personalCompletedFields = [
      user.personalDetails?.caste,
      user.personalDetails?.gotra,
      user.personalDetails?.manglik,
      user.personalDetails?.maritalStatus,
      user.personalDetails?.height,
      user.personalDetails?.weight,
      user.personalDetails?.bloodGroup,
    ].filter(Boolean).length;

    profileSections.push({
      title: "Personal Details",
      percent: Math.round((personalCompletedFields / 7) * 100),
    });

    // Education and Career
    const educationCompletedFields = [
      user.educationCareer?.education,
      user.educationCareer?.occupation,
      user.educationCareer?.company,
      user.educationCareer?.jobTitle,
      user.educationCareer?.income,
    ].filter(Boolean).length;

    profileSections.push({
      title: "Education and Career",
      percent: Math.round((educationCompletedFields / 5) * 100),
    });

    // Family Details
    const familyCompletedFields = [
      user.familyDetails?.fatherName,
      user.familyDetails?.motherName,
      user.familyDetails?.siblings?.brothers,
      user.familyDetails?.siblings?.sisters,
    ].filter((val) => val !== undefined && val !== null).length;

    profileSections.push({
      title: "Family Details",
      percent: Math.round((familyCompletedFields / 4) * 100),
    });

    // Photos and Media
    const numberOfImages = user.media?.images?.length || 0;
    let photosPercent = 0;

    if (numberOfImages >= 4) photosPercent = 100;
    else if (numberOfImages === 3) photosPercent = 75;
    else if (numberOfImages === 2) photosPercent = 50;
    else if (numberOfImages === 1) photosPercent = 25;

    profileSections.push({
      title: "Photos and Media",
      percent: photosPercent,
    });

    // Get profile picture URL using selectedImageIndex
    let profilePicUrl = null;
    const selectedIndex = user.media?.selectedImageIndex ?? 0;

    if (Array.isArray(user.media?.images) && user.media.images[selectedIndex]) {
      profilePicUrl = user.media.images[selectedIndex];
    }

    return NextResponse.json(
      {
        success: true,
        message: "Profile completion calculated successfully",
        data: {
          profileSections,
          profilePicUrl,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error calculating profile completion:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Server error while calculating profile completion",
        error: error.message,
      },
      { status: 500 }
    );
  }
}
