// import jwt from "jsonwebtoken";

// export function getTokenFromHeader(req) {
//   const authHeader = req.headers.get("authorization");
//   // console.log("Auth Header:", authHeader);

//   if (!authHeader || !authHeader.startsWith("Bearer ")) return null;

//   const token = authHeader.split(" ")[1];

//   // Try verifying as admin first
//   try {
//     const decodedAdmin = jwt.verify(token, process.env.ADMIN_JWT_SECRET);
//     if (decodedAdmin) {
//       // console.log("Verified as admin:", decodedAdmin);
//       return { ...decodedAdmin, role: "admin" };
//     }
//   } catch (err) {
//     console.warn("Admin token verification failed:", err.message);
//   }

//   // Then try verifying as user
//   try {
//     const decodedUser = jwt.verify(token, process.env.JWT_SECRET);
//     if (decodedUser) {
//       // console.log("Verified as user:", decodedUser);
//       return { ...decodedUser, role: "user" };
//     }
//   } catch (err) {
//     console.warn("User token verification failed:", err.message);
//   }

//   console.error("JWT verification failed: token is invalid");
//   return null;
// }

import jwt from "jsonwebtoken";

export function getTokenFromHeader(req) {
  const authHeader = req.headers.get("authorization");
  // console.log("Auth Header:", authHeader);

  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;

  const token = authHeader.split(" ")[1];
  // console.log("Token:", token);

  // Try verifying as admin first
  try {
    const decodedAdmin = jwt.verify(token, process.env.ADMIN_JWT_SECRET);
    if (decodedAdmin) {
      // console.log("Verified as admin:", decodedAdmin);
      return { ...decodedAdmin, role: "admin" };
    }
  } catch (err) {
    console.warn("Admin token verification failed getTokenFromHeader:", err.message);
  }

  // Then try verifying as user
  try {
    const decodedUser = jwt.verify(token, process.env.JWT_SECRET);
    if (decodedUser) {
      // console.log("Verified as user:", decodedUser);
      return { ...decodedUser, role: "user" };
    }
  } catch (err) {
    console.warn("User token verification failed:", err.message);
  }

  console.error("JWT verification failed: token is invalid");
  return null;
}
