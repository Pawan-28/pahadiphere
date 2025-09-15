// import { NextResponse } from "next/server";
// import { connectDb } from "@/lib/db";
// import User from "@/lib/models/User";

// export async function GET(req, { params }) {
//   try {
//     await connectDb();
//   } catch (err) {
//     console.error("DB connection error:", err);
//     return NextResponse.json(
//       { status: "error", message: "Database connection failed" },
//       { status: 500 }
//     );
//   }

//   const { id } = params;

//   if (!id) {
//     return NextResponse.json(
//       { status: "error", message: "User ID is required" },
//       { status: 400 }
//     );
//   }

//   try {
//     const user = await User.findById(id).select("-password -__v");

//     if (!user) {
//       return NextResponse.json(
//         { status: "error", message: "User not found" },
//         { status: 404 }
//       );
//     }

//     // ✅ Mask the full name (first 2 letters of first name + asterisks + full last name)
//     const firstName = user.firstName || "";
//     const lastName = user.lastName || "";

//     const visiblePart = firstName.slice(0, 2);
//     const hiddenPart = "*".repeat(Math.max(0, firstName.length - 2));
//     const maskedFirstName = visiblePart + hiddenPart;
//     const maskedFullName = `${maskedFirstName} ${lastName}`.trim();

//     const maskedUser = {
//       ...user.toObject(),
//       fullName: maskedFullName,
//     };

//     return NextResponse.json({
//       status: "success",
//       data: maskedUser,
//     });
//   } catch (err) {
//     console.error("Error fetching user:", err);
//     return NextResponse.json(
//       { status: "error", message: "Something went wrong", details: err.message },
//       { status: 500 }
//     );
//   }
// }

// app/api/user/[id]/route.ts

import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import User from "@/lib/models/User";
import Admin from "@/lib/models/Admin";
import { getTokenFromHeader } from "@/lib/getToken";
import { withCORS } from "@/lib/cors";

async function handler(req, { params }) {
  try {
    await connectDb();
  } catch (err) {
    console.error("DB connection error:", err);
    return NextResponse.json(
      { status: "error", message: "Database connection failed" },
      { status: 500 }
    );
  }

  const { id } = params;

  if (!id) {
    return NextResponse.json(
      { status: "error", message: "User ID is required" },
      { status: 400 }
    );
  }

  try {
    const token = getTokenFromHeader(req);
    let isAdmin = false;

    if (!token) {
      return NextResponse.json(
        { status: "error", message: "Unauthorized: No token provided" },
        { status: 401 }
      );
    }

    const admin = await Admin.findById(token.adminId);
    if (admin) {
      isAdmin = true;
    }

    const user = await User.findById(id).select("-password -__v");

    if (!user) {
      return NextResponse.json(
        { status: "error", message: "User not found" },
        { status: 404 }
      );
    }

    if (isAdmin) {
      // Return full data to admin
      return NextResponse.json({
        status: "success",
        data: user,
      });
    } else {
      // Return masked data to users
      const firstName = user.firstName || "";
      const lastName = user.lastName || "";

      const visiblePart = firstName.slice(0, 2);
      const hiddenPart = "*".repeat(Math.max(0, firstName.length - 2));
      const maskedFirstName = visiblePart + hiddenPart;
      const maskedFullName = `${maskedFirstName} ${lastName}`.trim();

      const maskedUser = {
        ...user.toObject(),
        fullName: maskedFullName,
        contact: `#${user._id.toString().slice(-4)}`, // example for obfuscated ID
      };

      return NextResponse.json({
        status: "success",
        data: maskedUser,
      });
    }
  } catch (err) {
    console.error("Error fetching user:", err);
    return NextResponse.json(
      { status: "error", message: "Something went wrong", details: err.message },
      { status: 500 }
    );
  }
}

// Apply CORS to both handler and preflight
export const GET = withCORS(handler);
export const OPTIONS = withCORS(() => new Response(null, { status: 204 }));
