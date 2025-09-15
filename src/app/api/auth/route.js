import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "@/lib/models/User";
import { connectDb } from "@/lib/db";

const JWT_SECRET = process.env.JWT_SECRET;

function generateToken(user) {
  return jwt.sign(
    { id: user._id, phone: user.basicInfo.phone, name: user.firstName },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

export async function POST(req) {
  try {
    await connectDb();
  } catch (err) {
    console.error("DB connection error:", err);
    return NextResponse.json(
      { status: "error", message: "Database connection failed" },
      { status: 500 }
    );
  }

  const {
    action,
    firstName,
    lastName,
    profileFor,
    maritalStatus,
    caste,
    gender,
    dob,
    phone,
    email,
    password,
  } = await req.json();

  if (!action) {
    return NextResponse.json(
      { status: "error", message: "Action is required" },
      { status: 400 }
    );
  }

  // ✅ REGISTER
  if (action === "register") {
    if (
      !firstName ||
      !lastName ||
      !phone ||
      !password ||
      !dob ||
      !profileFor ||
      !maritalStatus ||
      !caste ||
      !gender
    ) {
      return NextResponse.json(
        { status: "error", message: "All fields are required" },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({ "basicInfo.phone": phone });
    const hashedPassword = await bcrypt.hash(password, 10);

    const calculateAge = (dob) => {
      const birthDate = new Date(dob);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      return age;
    };
    const age = calculateAge(dob);

    if (existingUser) {
      if (!existingUser.verified) {
        existingUser.firstName = firstName;
        existingUser.lastName = lastName;
        existingUser.profileFor = profileFor;
        existingUser.basicInfo.gender = gender;
        existingUser.basicInfo.dob = new Date(dob);
        existingUser.basicInfo.age = age;
        existingUser.personalDetails.caste = caste;
        existingUser.personalDetails.maritalStatus = maritalStatus;
        existingUser.email = email;
        existingUser.password = hashedPassword;
        existingUser.verified = true;

        await existingUser.save();

        const token = generateToken(existingUser);
        const userObj = existingUser.toObject();
        delete userObj.password;

        return NextResponse.json({
          status: "success",
          message: "User updated and logged in",
          data: { token, user: userObj },
        });
      }

      return NextResponse.json(
        { status: "error", message: "Phone already registered" },
        { status: 400 }
      );
    }

    // ✅ Create new user
    const newUser = new User({
      firstName,
      lastName,
      profileFor,
      isPremiumUser: false,
      basicInfo: {
        gender,
        dob: new Date(dob),
        phone,
        age,
      },
      personalDetails: {
        caste,
        maritalStatus,
      },
      email,
      password: hashedPassword,
      verified: true,
    });

    try {
      await newUser.save();
    } catch (err) {
      console.error("Error saving user:", err);
      return NextResponse.json(
        { status: "error", message: "Validation failed", details: err.message },
        { status: 500 }
      );
    }

    const token = generateToken(newUser);
    const userObj = newUser.toObject();
    delete userObj.password;

    return NextResponse.json({
      status: "success",
      message: "Registration successful",
      data: { token, user: userObj },
    });
  }

  // ✅ LOGIN
  if (action === "login") {
    if (!phone || !password) {
      return NextResponse.json(
        { status: "error", message: "Phone and password are required" },
        { status: 400 }
      );
    }

    const user = await User.findOne({ "basicInfo.phone": phone });
    if (!user) {
      return NextResponse.json(
        { status: "error", message: "User not found" },
        { status: 404 }
      );
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return NextResponse.json(
        { status: "error", message: "Invalid credentials" },
        { status: 401 }
      );
    }

    const token = generateToken(user);
    const userObj = user.toObject();
    delete userObj.password;

    return NextResponse.json({
      status: "success",
      message: "Login successful",
      data: { token, user: userObj },
    });
  }

  return NextResponse.json(
    { status: "error", message: "Invalid action" },
    { status: 400 }
  );
}
