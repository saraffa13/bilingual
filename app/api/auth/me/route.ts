import { NextResponse } from "next/server";
import { apiError, currentUser, publicUser } from "@/lib/auth";

export async function GET() {
  try { const user = await currentUser(); return NextResponse.json({ user: user ? publicUser(user) : null }, { headers: { "Cache-Control": "no-store" } }); }
  catch (error) { return apiError(error); }
}
