import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import User from "@/lib/models/User";
import { getTokenFromHeader } from "@/lib/getToken";

export const GET = async (req) => {
  try {
    await connectDb();

    // Get logged-in user ID from token
    const token = getTokenFromHeader(req);
    if (!token || !token.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const currentUserId = token.id;

    // Find users who have shown interest in the current user
    const usersInterestedInMe = await User.find({
      "interests.myInterests": currentUserId,
    }).select("_id fullName basicInfo.phone");

    return NextResponse.json(
      {
        success: true,
        message: "Profiles interested in you fetched successfully",
        data: usersInterestedInMe,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching profiles interested in me:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch profiles interested in you",
        error: error.message,
      },
      { status: 500 }
    );
  }
};
