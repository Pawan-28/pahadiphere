import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { SuccessStory } from "@/lib/models/SuccessStory";
import { withCORS } from "@/lib/cors";
import fs from "fs/promises";
import path from "path";

async function handleDelete(_, { params }) {
  try {
    const { id } = params;
    await connectDb();

    const story = await SuccessStory.findById(id);
    if (!story) {
      return NextResponse.json(
        { success: false, error: "Story not found" },
        { status: 404 }
      );
    }

    // Remove the image file
    if (story.image) {
      const imagePath = story.image.startsWith("/")
        ? story.image
        : `/${story.image}`;
      const fullPath = path.join(process.cwd(), "public", imagePath);

      try {
        await fs.unlink(fullPath);
      } catch (fileErr) {
        console.warn("Failed to delete image:", fileErr.message);
        // Safe to continue
      }
    }

    await SuccessStory.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: "Deleted successfully",
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: "Delete failed", details: err.message },
      { status: 500 }
    );
  }
}

async function handlePatch(req, { params }) {
  try {
    const { id } = params;
    await connectDb();

    const body = await req.json();
    const existingStory = await SuccessStory.findById(id);

    if (!existingStory) {
      return NextResponse.json(
        { success: false, error: "Story not found" },
        { status: 404 }
      );
    }

    // Delete old image if a new one is provided and different
    if (
      body.image &&
      body.image !== existingStory.image &&
      existingStory.image
    ) {
      const oldImagePath = existingStory.image.startsWith("/")
        ? existingStory.image
        : `/${existingStory.image}`;
      const fullPath = path.join(process.cwd(), "public", oldImagePath);

      try {
        await fs.unlink(fullPath);
      } catch (fileErr) {
        console.warn("Failed to delete old image:", fileErr.message);
      }
    }

    // Update the story
    const updatedStory = await SuccessStory.findByIdAndUpdate(
      id,
      {
        name: body.name,
        story: body.story,
        image: body.image,
      },
      { new: true }
    );
     console.log("Updated ")
    return NextResponse.json({ success: true, story: updatedStory });
  } catch (err) {
    console.log(err)
    return NextResponse.json(
      { success: false, error: "Update failed", details: err.message },
      { status: 500 }
    );
  }
}

export const DELETE = withCORS(handleDelete);
export const PATCH = withCORS(handlePatch);
export const OPTIONS = withCORS(() => new Response(null, { status: 204 }));
