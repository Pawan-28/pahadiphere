import User from "@/lib/models/User";
import { getTokenFromHeader } from "@/lib/getToken";
import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";

function maskLast4Digits(number) {
  const str = number.toString();
  if (str.length <= 4) return "*".repeat(str.length);
  const visible = str.slice(0, str.length - 5);
  const masked = "*".repeat(4);
  return `${visible}${masked}`;
}

export async function GET(req) {
  const token = getTokenFromHeader(req);
  let userId = null;

  if (token) userId = token.id;

  const { searchParams } = req.nextUrl;
  const requestedUserId = searchParams.get("userId");

  try {
    await connectDb();

    // If userId param is present, return only the phone for that user
    if (requestedUserId) {
      const profile = await User.findById(requestedUserId)
        .select("basicInfo.phone mobileAccessRequests");

      if (!profile) {
        return NextResponse.json(
          { status: "Error", message: "User not found" },
          { status: 404 }
        );
      }

      // Fetch current user for access requests
      const user = userId ? await User.findById(userId).select("mobileAccessRequests") : null;

      // Check if current user has an approved request for this profile
      const hasApprovedRequest =
        profile.mobileAccessRequests?.some(
          (req) =>
            req.requesterId?.toString() === userId &&
            req.status === "approved"
        ) ||
        user?.mobileAccessRequests?.some(
          (req) =>
            req.requesterId?.toString() === profile._id.toString() &&
            req.status === "approved"
        );

      // Check if current user has a pending request for this profile
      const hasPendingRequest =
        profile.mobileAccessRequests?.some(
          (req) =>
            req.requesterId?.toString() === userId &&
            req.status === "pending"
        ) ||
        user?.mobileAccessRequests?.some(
          (req) =>
            req.requesterId?.toString() === profile._id.toString() &&
            req.status === "pending"
        );

      let phoneDisplay;
      if (hasApprovedRequest) {
        phoneDisplay = profile.basicInfo?.phone;
      } else if (hasPendingRequest) {
        phoneDisplay = "Requested";
      } else {
        phoneDisplay = maskLast4Digits(profile.basicInfo?.phone);
      }

      return NextResponse.json(
        {
          status: "Success",
          message: "Phone fetched successfully",
          phone: phoneDisplay,
        },
        { status: 200 }
      );
    }

    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 6;
    const skip = (page - 1) * limit;

    const filters = {
      gender: searchParams.get("gender"),
      age: searchParams.get("age"),
      caste: searchParams.get("caste"),
      maritalStatus: searchParams.get("maritalStatus"),
      isPremiumUser: searchParams.get("isPremiumUser"),
    };

    let currentUserGender = null;

    if (userId) {
      const currentUser = await User.findById(userId).select(
        "basicInfo.gender"
      );
      currentUserGender = currentUser?.basicInfo?.gender;
    }

    const query = {
      ...(userId && { _id: { $ne: userId } }),
      ...(currentUserGender && {
        "basicInfo.gender": currentUserGender === "Male" ? "Female" : "Male",
      }),
      ...(filters.gender && { "basicInfo.gender": filters.gender }),
      ...(filters.age &&
        (() => {
          const [minAge, maxAge] = filters.age.split("-").map(Number);
          if (!isNaN(minAge) && !isNaN(maxAge)) {
            return {
              "basicInfo.age": { $exists: true, $gte: minAge, $lte: maxAge },
            };
          }
          return {};
        })()),
      ...(filters.caste && { "personalDetails.caste": filters.caste }),
      ...(filters.maritalStatus && {
        "personalDetails.maritalStatus": filters.maritalStatus,
      }),
      ...(filters.isPremiumUser && {
        isPremiumUser: filters.isPremiumUser === "true",
      }),
    };

    const profiles = await User.find(query)
      .skip(skip)
      .limit(limit)
      .select(
        "firstName lastName profileFor isPremiumUser basicInfo.gender basicInfo.dob basicInfo.age basicInfo.phone personalDetails.caste personalDetails.gotra personalDetails.manglik personalDetails.maritalStatus personalDetails.height personalDetails.weight personalDetails.bloodGroup educationCareer.education educationCareer.occupation educationCareer.company educationCareer.jobTitle educationCareer.income familyDetails.fatherName familyDetails.motherName familyDetails.siblings media.images media.selectedImageIndex locationContact.city locationContact.nativePlace partnerPreferences.lookingFor partnerPreferences.ageRange partnerPreferences.heightRange email mobileAccessRequests"
      );

    const user = userId ? await User.findById(userId).select("mobileAccessRequests") : null;

    const totalProfiles = await User.countDocuments(query);
    const totalPages = Math.ceil(totalProfiles / limit);

    return NextResponse.json(
      {
        status: "Success",
        message: "Profiles fetched successfully",
        data: profiles.map((profile) => {
          const selectedImage =
            profile.media.images[profile.media.selectedImageIndex] || "";

          const firstName = profile.firstName || "";
          const lastName = profile.lastName || "";

          const maskedFirstName =
            firstName.length > 2
              ? firstName.slice(0, 2) + "*".repeat(firstName.length - 2)
              : firstName;

          // Check if current user has an approved request for this profile
          const hasApprovedRequest =
            profile.mobileAccessRequests?.some(
              (req) =>
                req.requesterId?.toString() === userId &&
                req.status === "approved"
            ) ||
            user?.mobileAccessRequests?.some(
              (req) =>
                req.requesterId?.toString() === profile._id.toString() &&
                req.status === "approved"
            );

          // Check if current user has a pending request for this profile
          const hasPendingRequest =
            profile.mobileAccessRequests?.some(
              (req) =>
                req.requesterId?.toString() === userId &&
                req.status === "pending"
            ) ||
            user?.mobileAccessRequests?.some(
              (req) =>
                req.requesterId?.toString() === profile._id.toString() &&
                req.status === "pending"
            );

          let phoneDisplay;
          if (hasApprovedRequest) {
            phoneDisplay = profile.basicInfo?.phone;
          } else if (hasPendingRequest) {
            phoneDisplay = "Requested";
          } else {
            phoneDisplay = maskLast4Digits(profile.basicInfo?.phone);
          }

          return {
            id: profile._id.toString(),
            image: selectedImage,
            name: `${maskedFirstName} ${lastName}`,
            age: profile.basicInfo.age,
            caste: profile.personalDetails.caste,
            maritalStatus: profile.personalDetails.maritalStatus,
            isPremiumUser: profile.isPremiumUser,
            gender: profile.basicInfo.gender,
            phone: phoneDisplay,
          };
        }),
        pagination: {
          currentPage: page,
          totalPages,
          perPage: limit,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      {
        status: "Error",
        message: error.message || "Internal Server Error",
      },
      { status: 500 }
    );
  }
}
