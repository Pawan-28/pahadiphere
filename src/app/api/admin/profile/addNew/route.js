// /app/api/admin/add-profile/route.js

import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import User from "@/lib/models/User";
import { verifyAdminToken } from "@/lib/verifyAdminToken";
import { withCORS } from "@/lib/cors";
import bcrypt from "bcryptjs";

// Helper to calculate age
const calculateAge = (dob) => {
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }
  return age;
};

async function handler(req) {
  if (req.method !== "POST") {
    return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
  }

  await connectDb();

  // Authenticate admin using token
  const isAdmin = await verifyAdminToken(req);
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  try {
    const { dob } = body.basicInfo || {};

    console.log(body.basicInfo)

    // Calculate age from dob if provided
    const age = dob ? calculateAge(dob) : null;
    console.log("age " , age)

    const hashedPassword = await bcrypt.hash(body.password, 10);

    const newUser = new User({
      ...body,
      password: hashedPassword,
      basicInfo: {
        ...body.basicInfo,
        age,
      },
    });

    await newUser.save();

    return NextResponse.json({
      status: "success",
      message: "User profile added successfully",
      data: newUser,
    });
  } catch (error) {
    console.error("Error adding user profile:", error);
    return NextResponse.json(
      { error: "Failed to add user profile" },
      { status: 500 }
    );
  }
}

export const POST = withCORS(handler);
export const OPTIONS = withCORS(() => new Response(null, { status: 204 }));
