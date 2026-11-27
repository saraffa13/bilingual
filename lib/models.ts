import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const userSchema = new Schema({
  name: { type: String, required: true, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  nativeLanguage: { type: String, default: "en" },
  learningLanguage: { type: String, default: "en" },
  dailyGoal: { type: Number, default: 1, min: 1, max: 5 },
  savedWords: { type: [String], default: [] },
  completedLessons: { type: [String], default: [] },
  activity: { type: [{ date: { type: String, required: true }, lessons: { type: [String], default: [] }, _id: false }], default: [] },
}, { timestamps: true });
const sessionSchema = new Schema({
  tokenHash: { type: String, unique: true, required: true },
  userId: { type: Schema.Types.ObjectId, ref: "BilingualUser", required: true, index: true },
  expiresAt: { type: Date, required: true, expires: 0 },
}, { timestamps: true });
const limitSchema = new Schema({
  key: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, expires: 0 },
});
export type UserRecord = InferSchemaType<typeof userSchema>;
export const User = (mongoose.models.BilingualUser as Model<UserRecord>) || mongoose.model("BilingualUser", userSchema);
export const Session = (mongoose.models.BilingualSession as Model<InferSchemaType<typeof sessionSchema>>) || mongoose.model("BilingualSession", sessionSchema);
export const AuthLimit = (mongoose.models.BilingualAuthLimit as Model<InferSchemaType<typeof limitSchema>>) || mongoose.model("BilingualAuthLimit", limitSchema);
