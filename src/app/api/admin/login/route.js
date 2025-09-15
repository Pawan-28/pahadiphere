// import { NextResponse } from "next/server";
// import bcrypt from "bcryptjs";
// import jwt from "jsonwebtoken";
// import { connectDb } from "@/lib/db";
// import Admin from "@/lib/models/Admin";

// export async function POST(req) {
//   await connectDb();
//   const { username, password } = await req.json();

//   if (!username || !password) {
//     return NextResponse.json({ message: "All fields are required" }, { status: 400 });
//   }

//   const admin = await Admin.findOne({ username });

//   if (!admin) {
//     return NextResponse.json({ message: "Invalid username or password" }, { status: 401 });
//   }

//   const isMatch = await bcrypt.compare(password, admin.password);

//   if (!isMatch) {
//     return NextResponse.json({ message: "Invalid username or password" }, { status: 401 });
//   }

//   const token = jwt.sign({ adminId: admin._id }, process.env.ADMIN.JWT_SECRET, {
//     expiresIn: "7d",
//   });

//   return NextResponse.json({
//     status: "success",
//     message: "Login successful",
//     token,
//   });
// }

import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { connectDb } from "@/lib/db";
import Admin from "@/lib/models/Admin";
import { withCORS } from "@/lib/cors";

async function postHandler(req) {
  await connectDb();

  const { username, password } = await req.json();

  if (!username || !password) {
    return NextResponse.json({ message: "All fields are required" }, { status: 400 });
  }

  const admin = await Admin.findOne({ username });

  if (!admin) {
    return NextResponse.json({ message: "Invalid username or password" }, { status: 401 });
  }

  const isMatch = await bcrypt.compare(password, admin.password);

  if (!isMatch) {
    return NextResponse.json({ message: "Invalid username or password" }, { status: 401 });
  }

  const token = jwt.sign({ adminId: admin._id }, process.env.ADMIN_JWT_SECRET, {
    expiresIn: "7d",
  });

  return NextResponse.json({
    status: "success",
    message: "Login successful",
    token,
  });
}

export const POST = withCORS(postHandler);

// Optional OPTIONS handler for preflight
export const OPTIONS = withCORS(() => new Response(null, { status: 204 }));
