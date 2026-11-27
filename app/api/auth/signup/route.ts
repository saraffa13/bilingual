import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";
import { ApiError, apiError, checkOrigin, createSession, hashPassword, limitAuth, publicUser, readBody } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    checkOrigin(request);
    const { name, email: rawEmail, password } = await readBody(request);
    if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 60) throw new ApiError("Enter a name between 2 and 60 characters.");
    const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError("Enter a valid email address.");
    if (typeof password !== "string" || password.length < 8 || password.length > 128) throw new ApiError("Use a password between 8 and 128 characters.");
    await connectDB();
    await limitAuth(email);
    await User.init();
    if (await User.exists({ email })) throw new ApiError("An account with this email already exists. Please log in.", 409);
    const user = await User.create({ name: name.trim(), email, passwordHash: await hashPassword(password) });
    await createSession(user._id);
    return NextResponse.json({ user: publicUser(user) }, { status: 201 });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === 11000) return NextResponse.json({ error: "An account with this email already exists. Please log in." }, { status: 409 });
    return apiError(error);
  }
}
