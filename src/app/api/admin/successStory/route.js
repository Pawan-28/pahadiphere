// app/api/success-story/route.ts
import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { SuccessStory } from "@/lib/models/SuccessStory";
import { withCORS } from "@/lib/cors";

// GET all success stories
async function handleGET() {
  try {
    await connectDb();
    const stories = await SuccessStory.find().sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: stories });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch stories", details: err.message },
      { status: 500 }
    );
  }
}

// POST new success story
async function handlePOST(req) {
  try {
    const body = await req.json();
    const { name, story, image } = body;

    if (!name || !story || !image) {
      return NextResponse.json(
        { success: false, error: "All fields are required" },
        { status: 400 }
      );
    }

    await connectDb();
    const newStory = await SuccessStory.create({ name, story, image });

    return NextResponse.json({ success: true, data: newStory });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: "Failed to add story", details: err.message },
      { status: 500 }
    );
  }
}

// Export with CORS wrapper
export const GET = withCORS(handleGET);
export const POST = withCORS(handlePOST);
export const OPTIONS = withCORS(() => new Response(null, { status: 204 }));
