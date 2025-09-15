import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import User from "@/lib/models/User";
import { withCORS } from "@/lib/cors";

async function handler(req) {
  if (req.method !== "GET") {
    return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const imageIndex = searchParams.get("index");

    if (!userId || imageIndex === null) {
      return NextResponse.json(
        { error: "userId and index are required" },
        { status: 400 }
      );
    }

    await connectDb();

    const user = await User.findById(userId);
    if (!user || !user.media || !user.media.images) {
      return NextResponse.json(
        { error: "User or images not found" },
        { status: 404 }
      );
    }

    const imageIndexNum = parseInt(imageIndex);
    if (imageIndexNum < 0 || imageIndexNum >= user.media.images.length) {
      return NextResponse.json(
        { error: "Image index out of range" },
        { status: 404 }
      );
    }

    const image = user.media.images[imageIndexNum];
    
    if (!image || !image.data) {
      return NextResponse.json(
        { error: "Image data not found" },
        { status: 404 }
      );
    }

    // Return the image as a response with proper content type
    return new NextResponse(image.data, {
      headers: {
        "Content-Type": image.contentType || "image/jpeg",
        "Cache-Control": "public, max-age=31536000", // Cache for 1 year
      },
    });
  } catch (err) {
    console.error("Get image error:", err);
    return NextResponse.json(
      { error: "Failed to retrieve image", details: err.message },
      { status: 500 }
    );
  }
}

export const GET = withCORS(handler);
export const OPTIONS = withCORS(() => new Response(null, { status: 204 })); 