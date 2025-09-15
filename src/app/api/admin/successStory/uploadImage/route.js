// app/api/success-story/upload-image/route.ts
import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { withCORS } from "@/lib/cors";

export async function handlePost(req) {
  try {
    const formData = await req.formData();
    const files = formData.getAll("file");

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "Image is required" }, { status: 400 });
    }

    const uploadedPaths = [];

    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const filename = `${Date.now()}-${file.name.replace(/\s+/g, "_")}`;
      const uploadDir = path.join(process.cwd(), "public/SuccessStoriesImages");
      const uploadPath = path.join(uploadDir, filename);
      const fileUrl = `/SuccessStoriesImages/${filename}`;

      await fs.mkdir(uploadDir, { recursive: true });
      await fs.writeFile(uploadPath, buffer);
      uploadedPaths.push(fileUrl);
    }

    return NextResponse.json({ success: true, paths: uploadedPaths }, { status: 200 });
  } catch (err) {
    console.error("Success story upload error:", err);
    return NextResponse.json(
      { error: "Image upload failed", details: err.message },
      { status: 500 }
    );
  }
}

export const OPTIONS = withCORS(() => new Response(null, { status: 204 }));
export const POST = withCORS(handlePost);
