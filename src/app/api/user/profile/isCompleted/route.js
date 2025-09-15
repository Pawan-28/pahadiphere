import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import User from "@/lib/models/User";
import { getTokenFromHeader } from "@/lib/getToken";

export async function GET(req) {
  try {
    await connectDb();

    const decoded = getTokenFromHeader(req);

    if (!decoded || decoded.role !== "user") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const user = await User.findById(decoded.id);

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    const isProfileComplete =
      !!user.familyDetails?.fatherName &&
      !!user.familyDetails?.motherName &&
      !!user.familyDetails?.fatherOccupation &&
      typeof user.familyDetails?.siblings?.brothers === "number" &&
      typeof user.familyDetails?.siblings?.sisters === "number" &&
      !!user.educationCareer?.education &&
      !!user.educationCareer?.occupation &&
      !!user.personalDetails?.caste &&
      !!user.personalDetails?.skinColor &&
      !!user.partnerPreferences?.lookingFor&&
      !!user.locationContact?.city&&
      !!user.locationContact?.nativePlace&&
      typeof user.personalDetails?.height?.feet === "number" &&
      typeof user.personalDetails?.height?.inches === "number" &&
      user.partnerPreferences?.ageRange?.min != null &&
      user.partnerPreferences?.ageRange?.max != null &&
      Array.isArray(user.media?.images) &&
      user.media.images.length > 0;

    return NextResponse.json(
      {
        success: true,
        profileCompleted: isProfileComplete,
        message: isProfileComplete
          ? "Profile is complete"
          : "Profile is incomplete",
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Error in /api/user/isProfileComplete:", err);
    return NextResponse.json(
      { success: false, message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
