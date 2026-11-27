import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes, createHash } from "node:crypto";
import nextEnv from "@next/env";
import mongoose from "mongoose";

nextEnv.loadEnvConfig(process.cwd());
const base = process.env.TEST_BASE_URL || "http://localhost:3100";

test("accounts, sessions, ownership, and persistent learning progress", { timeout: 120000 }, async t => {
  const email = `bilingual-test-${randomBytes(10).toString("hex")}@example.invalid`;
  const password = randomBytes(24).toString("hex");
  let cookie = "", userId;
  const tokenHashes = [];
  async function request(path, body, method = "POST", headers = {}) {
    const response = await fetch(`${base}${path}`, { method: body === undefined ? "GET" : method, headers: { ...(body === undefined ? {} : { "Content-Type": "application/json" }), ...(cookie ? { Cookie: cookie } : {}), ...headers }, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(25000) });
    return { response, data: await response.json() };
  }
  try {
    await t.test("anonymous profile is empty and writes are protected", async () => {
      const me = await request("/api/auth/me"); assert.equal(me.response.status, 200); assert.equal(me.data.user, null);
      const write = await request("/api/profile", { action: "save-word", wordId: "hello", saved: true }, "PATCH"); assert.equal(write.response.status, 401);
      const origin = await request("/api/auth/signup", { name: "Test Learner", email, password }, "POST", { Origin: "https://unrelated.invalid" }); assert.equal(origin.response.status, 403);
    });
    await t.test("signup validates input", async () => {
      const invalid = await request("/api/auth/signup", { name: "Test Learner", email, password: "short" }); assert.equal(invalid.response.status, 400);
    });
    await t.test("signup stores a hashed password and sets an HttpOnly session", async () => {
      const signup = await request("/api/auth/signup", { name: "Test Learner", email, password });
      assert.equal(signup.response.status, 201, signup.data.error);
      userId = signup.data.user.id;
      assert.equal(signup.data.user.email, email); assert.equal(signup.data.user.passwordHash, undefined);
      const header = signup.response.headers.get("set-cookie"); assert.match(header, /HttpOnly/i); assert.match(header, /SameSite=lax/i);
      cookie = header.split(";")[0];
      tokenHashes.push(createHash("sha256").update(cookie.split("=")[1]).digest("hex"));
      await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
      const record = await mongoose.connection.collection("bilingualusers").findOne({ email });
      assert.ok(record); assert.notEqual(record.passwordHash, password); assert.match(record.passwordHash, /^[a-f0-9]{32}:[a-f0-9]{128}$/);
      assert.equal(await mongoose.connection.collection("bilingualsessions").countDocuments({ tokenHash: tokenHashes[0] }), 1);
    });
    if (!userId) return;
    await t.test("duplicate accounts and incorrect passwords are rejected", async () => {
      const duplicate = await request("/api/auth/signup", { name: "Test Learner", email, password }); assert.equal(duplicate.response.status, 409);
      const wrong = await request("/api/auth/login", { email, password: "incorrect-password" }); assert.equal(wrong.response.status, 401);
    });
    await t.test("saved words are idempotent and progress merges concurrent completions", async () => {
      const saved = await request("/api/profile", { action: "save-word", wordId: "hello", saved: true }, "PATCH"); assert.equal(saved.response.status, 200);
      await request("/api/profile", { action: "save-word", wordId: "hello", saved: true }, "PATCH");
      const responses = await Promise.all(["everyday-essentials", "around-the-world", "everyday-essentials"].map(lessonId => request("/api/profile", { action: "complete-lesson", lessonId }, "PATCH")));
      responses.forEach(r => assert.equal(r.response.status, 200, r.data.error));
      const me = await request("/api/auth/me");
      assert.deepEqual(me.data.user.savedWords, ["hello"]); assert.equal(me.data.user.completedLessons.length, 2);
      const today = me.data.user.activity.find(d => d.date === new Date().toISOString().slice(0, 10)); assert.equal(today.lessons.length, 2);
      const bad = await request("/api/profile", { action: "complete-lesson", lessonId: "not-a-real-lesson" }, "PATCH"); assert.equal(bad.response.status, 400);
    });
    await t.test("preferences persist and logout revokes the server session", async () => {
      const prefs = await request("/api/profile", { action: "preferences", name: "Updated Learner", nativeLanguage: "hi", dailyGoal: 3 }, "PATCH"); assert.equal(prefs.response.status, 200); assert.equal(prefs.data.user.dailyGoal, 3);
      const oldCookie = cookie;
      const out = await request("/api/auth/logout", {}); assert.equal(out.response.status, 200);
      cookie = oldCookie;
      const revoked = await request("/api/auth/me"); assert.equal(revoked.data.user, null);
      cookie = "";
      const login = await request("/api/auth/login", { email: email.toUpperCase(), password }); assert.equal(login.response.status, 200, login.data.error);
      assert.equal(login.data.user.name, "Updated Learner"); assert.equal(login.data.user.nativeLanguage, "hi"); assert.deepEqual(login.data.user.savedWords, ["hello"]); assert.equal(login.data.user.completedLessons.length, 2);
      cookie = login.response.headers.get("set-cookie").split(";")[0];
      tokenHashes.push(createHash("sha256").update(cookie.split("=")[1]).digest("hex"));
      const removed = await request("/api/profile", { action: "save-word", wordId: "hello", saved: false }, "PATCH"); assert.deepEqual(removed.data.user.savedWords, []);
      await request("/api/auth/logout", {});
    });
  } finally {
    // Only remove records belonging to this randomly named disposable test account.
    if (mongoose.connection.readyState === 1) {
      const record = await mongoose.connection.collection("bilingualusers").findOne({ email });
      if (record) { await mongoose.connection.collection("bilingualsessions").deleteMany({ userId: record._id }); await mongoose.connection.collection("bilingualusers").deleteOne({ _id: record._id, email }); }
      const window = Math.floor(Date.now() / (15 * 60 * 1000));
      const keys = [window, window - 1].map(w => createHash("sha256").update(`${email}:${w}`).digest("hex"));
      await mongoose.connection.collection("bilingualauthlimits").deleteMany({ key: { $in: keys } });
    }
    await mongoose.disconnect();
  }
});
