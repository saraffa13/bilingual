import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { Types } from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { AuthLimit, Session, User, type UserRecord } from "@/lib/models";

const COOKIE = "bilingual_session";
const lifetime = 60 * 60 * 24 * 30;
const hashToken = (value: string) => createHash("sha256").update(value).digest("hex");
function derive(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => scrypt(password, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (error, key) => error ? reject(error) : resolve(key)));
}
export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${(await derive(password, salt)).toString("hex")}`;
}
export async function verifyPassword(password: string, encoded: string) {
  const [salt, stored] = encoded.split(":");
  if (!salt || !stored) return false;
  const key = await derive(password, salt);
  const expected = Buffer.from(stored, "hex");
  return key.length === expected.length && timingSafeEqual(key, expected);
}
export function publicUser(user: UserRecord & { _id: unknown }) {
  return { id: String(user._id), name: user.name, email: user.email, nativeLanguage: user.nativeLanguage, learningLanguage: user.learningLanguage, dailyGoal: user.dailyGoal, savedWords: user.savedWords, completedLessons: user.completedLessons, activity: user.activity.map(a => ({ date: a.date, lessons: a.lessons })) };
}
export async function currentUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  await connectDB();
  const session = await Session.findOne({ tokenHash: hashToken(token), expiresAt: { $gt: new Date() } });
  return session ? User.findById(session.userId) : null;
}
export async function createSession(userId: Types.ObjectId) {
  await Session.init();
  const jar = await cookies();
  const old = jar.get(COOKIE)?.value;
  if (old) await Session.deleteOne({ tokenHash: hashToken(old) });
  const token = randomBytes(32).toString("hex");
  await Session.create({ tokenHash: hashToken(token), userId, expiresAt: new Date(Date.now() + lifetime * 1000) });
  jar.set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: lifetime });
}
export async function deleteSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) { await connectDB(); await Session.deleteOne({ tokenHash: hashToken(token) }); }
  jar.set(COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
}
export class ApiError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}
export function checkOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) throw new ApiError("This request is not allowed.", 403);
  if (request.headers.get("sec-fetch-site") === "cross-site") throw new ApiError("This request is not allowed.", 403);
}
export async function readBody(request: Request): Promise<Record<string, unknown>> {
  if (!request.headers.get("content-type")?.includes("application/json")) throw new ApiError("Send a JSON request.", 415);
  const text = await request.text();
  if (text.length > 8192) throw new ApiError("Request is too large.", 413);
  try { const body = JSON.parse(text); if (!body || Array.isArray(body) || typeof body !== "object") throw new Error(); return body; }
  catch { throw new ApiError("Please send valid JSON."); }
}
export async function limitAuth(email: string) {
  await AuthLimit.init();
  const window = Math.floor(Date.now() / (15 * 60 * 1000));
  const key = hashToken(`${email}:${window}`);
  const result = await AuthLimit.findOneAndUpdate({ key }, { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((window + 1) * 15 * 60 * 1000) } }, { upsert: true, returnDocument: "after" });
  if (result.count > 10) throw new ApiError("Too many attempts. Please try again in 15 minutes.", 429);
}
export function apiError(error: unknown) {
  if (error instanceof ApiError) return NextResponse.json({ error: error.message }, { status: error.status });
  // Never return connection strings, database errors, or password material to the browser.
  return NextResponse.json({ error: "We could not reach your account right now. Please try again shortly." }, { status: 503 });
}
