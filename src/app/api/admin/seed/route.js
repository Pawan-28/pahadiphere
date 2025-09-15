import bcrypt from "bcryptjs";
import { connectDb } from "@/lib/db";
import Admin from "@/lib/models/Admin";

export async function GET() {
  try {
    await connectDb();

    const existing = await Admin.findOne({ username: "admin" });
    if (existing) {
      return new Response("Admin already exists", { status: 400 });
    }

    const hashedPassword = await bcrypt.hash("000000", 10);
    await Admin.create({ username: "admin", password: hashedPassword });

    return new Response("Admin created successfully", { status: 201 });
  } catch (error) {
    console.error(error);
    return new Response("Error creating admin", { status: 500 });
  }
}
