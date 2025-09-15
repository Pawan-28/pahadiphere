import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { connectDb } from "@/lib/db";
import User from "@/lib/models/User";
import Admin from "@/lib/models/Admin";
import { getTokenFromHeader } from "@/lib/getToken";
import { withCORS } from "@/lib/cors";

async function handler(req) {
  if (req.method !== "POST") {
    return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    const formData = await req.formData();
    const files = formData.getAll("file");
    const userIdFromBody = formData.get("userId");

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

    await connectDb();

    // Check if token belongs to an admin first
    let tokenOwner = await Admin.findById(token.adminId).select("-password");
    let isAdmin = false;

    if (tokenOwner) {
      isAdmin = true;
    } else {
      // Otherwise, check if token belongs to a normal user
      tokenOwner = await User.findById(token.id).select("-password");
    }

    if (!tokenOwner) {
      return NextResponse.json(
        { success: false, message: "User or Admin not found", data: null },
        { status: 404 }
      );
    }

    // By default, targetUserId is the token owner's id
    let targetUserId = tokenOwner._id.toString();

    if (isAdmin) {
      // Admin can upload for any user by passing userId
      if (userIdFromBody) {
        const targetUser = await User.findById(userIdFromBody.toString());
        if (!targetUser) {
          return NextResponse.json(
            {
              success: false,
              message: "Target user not found",
              data: null,
            },
            { status: 404 }
          );
        }
        targetUserId = userIdFromBody.toString();
      }
    } else {
      // Normal users cannot upload images for others
      if (userIdFromBody && userIdFromBody.toString() !== targetUserId) {
        return NextResponse.json(
          {
            success: false,
            message: "Unauthorized to upload images for other users",
            data: null,
          },
          { status: 403 }
        );
      }
    }

    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: "Images are required" },
        { status: 400 }
      );
    }

    const uploadedPaths = [];

    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const filename = `${Date.now()}-${file.name.replace(/\s+/g, "_")}`;
      const uploadDir = path.join(process.cwd(), "public/chatImages");
      const uploadPath = path.join(uploadDir, filename);
      const fileUrl = `/chatImages/${filename}`;

      await fs.mkdir(uploadDir, { recursive: true });
      await fs.writeFile(uploadPath, buffer);
      uploadedPaths.push(fileUrl);
    }

    // For chat images, we don't store them in the user's profile gallery
    // They are just uploaded to a separate directory and returned as URLs

    return NextResponse.json({ success: true, paths: uploadedPaths });
  } catch (err) {
    console.error("Chat image upload error:", err);
    return NextResponse.json(
      { error: "Chat image upload failed", details: err.message },
      { status: 500 }
    );
  }
}

export const POST = withCORS(handler);
export const OPTIONS = withCORS(() => new Response(null, { status: 204 })); 