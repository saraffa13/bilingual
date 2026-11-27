import { NextResponse } from "next/server";
import { apiError, checkOrigin, deleteSession } from "@/lib/auth";

export async function POST(request: Request) {
  try { checkOrigin(request); await deleteSession(); return NextResponse.json({ ok: true }); }
  catch (error) { return apiError(error); }
}
