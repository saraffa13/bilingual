import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";
import { ApiError, apiError, checkOrigin, createSession, limitAuth, publicUser, readBody, verifyPassword } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    checkOrigin(request);
    const { email: rawEmail, password } = await readBody(request);
    const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
    if (!email || email.length > 254 || typeof password !== "string" || !password.length || password.length > 128) throw new ApiError("Enter your email and password.");
    await connectDB();
    await limitAuth(email);
    const user = await User.findOne({ email }).select("+passwordHash");
    // Do the same expensive work for unknown accounts to reduce timing differences.
    const valid = await verifyPassword(password, user?.passwordHash ?? `${"0".repeat(32)}:${"0".repeat(128)}`);
    if (!user || !valid) throw new ApiError("Email or password is incorrect.", 401);
    await createSession(user._id);
    return NextResponse.json({ user: publicUser(user) });
  } catch (error) { return apiError(error); }
}
