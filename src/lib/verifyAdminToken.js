import jwt from "jsonwebtoken";
import Admin from "./models/Admin";


export async function verifyAdminToken(req) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.ADMIN_JWT_SECRET);

    // Check if this user is a valid admin in the database
    const admin = await Admin.findById(decoded.adminId).lean();
    if (!admin) return null;

    return admin; 
  } catch (err) {
    console.error("Admin token verification failed verifyAdminToken:", err.message);
    return null;
  }
}
