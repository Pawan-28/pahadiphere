// import { NextResponse } from "next/server";
// import { connectDb } from "@/lib/db";
// import User from "@/lib/models/User";
// import { getTokenFromHeader } from "@/lib/getToken";

// export async function DELETE(req) {
//   await connectDb();

//   try {
//     const token = getTokenFromHeader(req); // your custom method
//     if (!token) {
//       return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
//     }

//     const { imageUrl } = await req.json();
//     if (!imageUrl) {
//       return NextResponse.json({ message: "Image URL is required" }, { status: 400 });
//     }

//     const user = await User.findById(token.id);
//     if (!user) {
//       return NextResponse.json({ message: "User not found" }, { status: 404 });
//     }

//     const images = user.media?.images || [];
//     const indexToRemove = images.indexOf(imageUrl);

//     if (indexToRemove === -1) {
//       return NextResponse.json({ message: "Image not found in profile" }, { status: 400 });
//     }

//     // Remove image from array
//     images.splice(indexToRemove, 1);

//     // Update selectedImageIndex if necessary
//     let selectedImageIndex = user.media?.selectedImageIndex || 0;
//     if (selectedImageIndex === indexToRemove) {
//       selectedImageIndex = 0;
//     } else if (selectedImageIndex > indexToRemove) {
//       selectedImageIndex -= 1;
//     }

//     user.media.images = images;
//     user.media.selectedImageIndex = selectedImageIndex;

//     await user.save();

//     // TODO: Optional - Delete image from your storage (Cloudinary/S3)

//     return NextResponse.json({ message: "Image deleted successfully", data: user }, { status: 200 });

//   } catch (err) {
//     console.error("Delete image error:", err);
//     return NextResponse.json({ message: "Server error" }, { status: 500 });
//   }
// }

import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import User from "@/lib/models/User";
import { getTokenFromHeader } from "@/lib/getToken";
import { withCORS } from "@/lib/cors";
import fs from "fs";
import path from "path";

async function handler(req) {
  if (req.method !== "DELETE") {
    return NextResponse.json(
      { message: "Method not allowed" },
      { status: 405 }
    );
  }

  await connectDb();

  try {
    const token = getTokenFromHeader(req);
    if (!token) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { imageUrl, userId } = await req.json();
    if (!imageUrl) {
      return NextResponse.json(
        { message: "Image URL is required" },
        { status: 400 }
      );
    }

    const targetUserId = token.role === "admin" ? userId : token.id;
    const user = await User.findById(targetUserId);
    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    const images = user.media?.images || [];
    const indexToRemove = images.indexOf(imageUrl);
    if (indexToRemove === -1) {
      return NextResponse.json(
        { message: "Image not found in profile" },
        { status: 400 }
      );
    }

    // Remove image from array
    images.splice(indexToRemove, 1);

    // Update selectedImageIndex if necessary
    let selectedImageIndex = user.media?.selectedImageIndex || 0;
    if (selectedImageIndex === indexToRemove) {
      selectedImageIndex = 0;
    } else if (selectedImageIndex > indexToRemove) {
      selectedImageIndex -= 1;
    }

    user.media.images = images;
    user.media.selectedImageIndex = selectedImageIndex;

    await user.save();

    // Delete image from server folder
    const filePath = path.join(process.cwd(), "public", imageUrl); 
    fs.unlink(filePath, (err) => {
      if (err) {
        console.error("File delete error:", err.message);
      } else {
        console.log("Deleted file from disk:", filePath);
      }
    });

    return NextResponse.json(
      { message: "Image deleted successfully", data: user },
      { status: 200 }
    );
  } catch (err) {
    console.error("Delete image error:", err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}

export const DELETE = withCORS(handler);
export const OPTIONS = withCORS(() => new Response(null, { status: 204 }));
