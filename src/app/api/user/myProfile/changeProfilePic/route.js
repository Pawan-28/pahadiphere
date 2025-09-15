import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import User from "@/lib/models/User";
import { getTokenFromHeader } from "@/lib/getToken";

export async function PUT(req) {
  try {
    await connectDb();

    const token = getTokenFromHeader(req);
    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized: Token missing or invalid",
          data: null,
        },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { selectedImageIndex } = body;

    if (
      selectedImageIndex === undefined ||
      typeof selectedImageIndex !== "number" ||
      selectedImageIndex < 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid or missing selectedImageIndex",
          data: null,
        },
        { status: 400 }
      );
    }

    // Update only the media.selectedImageIndex field
    const updatedUser = await User.findByIdAndUpdate(
      token.id,
      { $set: { "media.selectedImageIndex": selectedImageIndex } },
      { new: true }
    ).select("-password");

    if (!updatedUser) {
      return NextResponse.json(
        { success: false, message: "User not found", data: null },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Profile picture updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    console.error("Error updating profile picture:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
        data: null,
      },
      { status: 500 }
    );
  }
}
