import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import User from "@/lib/models/User";
import { getTokenFromHeader } from "@/lib/getToken";

function maskName(firstName, lastName) {
  if (!firstName || !lastName) return "";
  const visible = firstName.slice(0, 2);
  const masked = "*".repeat(Math.max(firstName.length - 2, 3));
  return `${visible}${masked} ${lastName}`;
}

function maskLast4Digits(number) {
  const str = number.toString();
  if (str.length <= 4) return '*'.repeat(str.length);
  const visible = str.slice(0, str.length - 5);
  const masked = '*'.repeat(4);
  return `${visible}${masked}`;
}

export async function GET(req) {
  try {
    await connectDb();

    const token = getTokenFromHeader(req);
    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized: Token not found",
          data: [],
          pagination: null,
        },
        { status: 401 }
      );
    }

    const currentUser = await User.findById(token.id);
    if (!currentUser) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found",
          data: [],
          pagination: null,
        },
        { status: 404 }
      );
    }

    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get("limit") || "100", 10);

    const oppositeGender =
      currentUser.basicInfo?.gender === "Male" ? "Female" : "Male";

    const matchQuery = {
      "basicInfo.gender": oppositeGender,
      _id: { $ne: currentUser._id },
    };

    const users = await User.aggregate([
      { $match: matchQuery },
      { $sort: { createdAt: 1 } }, // Sort by oldest first
      { $limit: limit },
      {
        $project: {
          firstName: 1,
          lastName: 1,
          personalDetails: 1,
          caste: "$personalDetails.caste",
          maritalStatus: "$personalDetails.maritalStatus",
          isPremiumUser: 1,
          media: 1,
          basicInfo:1,
          mobileAccessRequests: 1,
        },
      },
    ]);

    // Fetch current user's mobileAccessRequests for cross-checking
    const currentUserFull = await User.findById(currentUser._id).select("mobileAccessRequests");

    const formattedData = users.map((user) => {
      const selectedIndex = user.media?.selectedImageIndex ?? 0;
      const profileImage = Array.isArray(user.media?.images)
        ? user.media.images[selectedIndex] || ""
        : "";

      // Check if current user has an approved request for this profile
      const hasApprovedRequest =
        user.mobileAccessRequests?.some(
          (req) =>
            req.requesterId?.toString() === currentUser._id.toString() &&
            req.status === "approved"
        ) ||
        currentUserFull?.mobileAccessRequests?.some(
          (req) =>
            req.requesterId?.toString() === user._id.toString() &&
            req.status === "approved"
        );

      // Check if current user has a pending request for this profile
      const hasPendingRequest =
        user.mobileAccessRequests?.some(
          (req) =>
            req.requesterId?.toString() === currentUser._id.toString() &&
            req.status === "pending"
        ) ||
        currentUserFull?.mobileAccessRequests?.some(
          (req) =>
            req.requesterId?.toString() === user._id.toString() &&
            req.status === "pending"
        );

      let phoneDisplay;
      if (hasApprovedRequest) {
        phoneDisplay = user.basicInfo?.phone;
      } else if (hasPendingRequest) {
        phoneDisplay = "Requested";
      } else {
        phoneDisplay = maskLast4Digits(user.basicInfo?.phone);
      }

      return {
        id: user._id,
        image: profileImage,
        name: maskName(user.firstName, user.lastName),
        caste: user.personalDetails?.caste || "",
        maritalStatus: user.personalDetails?.maritalStatus || "",
        isPremiumUser: user.isPremiumUser || false,
        phone: phoneDisplay,
      };
    });

    return NextResponse.json({
      success: true,
      message: "Profiles fetched successfully",
      data: formattedData,
      pagination: {
        currentPage: 1,
        totalPages: 1,
        perPage: limit,
      },
    });
  } catch (error) {
    console.error("Suggestions API error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Internal Server Error",
        data: [],
        pagination: null,
      },
      { status: 500 }
    );
  }
}
