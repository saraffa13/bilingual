import { NextResponse } from "next/server";
import { ApiError, apiError, checkOrigin, currentUser, publicUser, readBody } from "@/lib/auth";
import { User } from "@/lib/models";
import { dictionary, lessons } from "@/lib/catalog";
import languages from "@/public/apk/config/native-languages.json";

export async function PATCH(request: Request) {
  try {
    checkOrigin(request);
    const user = await currentUser();
    if (!user) throw new ApiError("Please log in to save your progress.", 401);
    const body = await readBody(request);
    if (body.action === "save-word") {
      if (typeof body.wordId !== "string" || !dictionary.some(w => w.id === body.wordId) || typeof body.saved !== "boolean") throw new ApiError("Choose a valid word.");
      await User.updateOne({ _id: user._id }, body.saved ? { $addToSet: { savedWords: body.wordId } } : { $pull: { savedWords: body.wordId } });
    } else if (body.action === "complete-lesson") {
      if (typeof body.lessonId !== "string" || !lessons.some(l => l.id === body.lessonId)) throw new ApiError("Choose a valid lesson.");
      // Atomic pipeline keeps repeated/concurrent completions idempotent and merges daily activity.
      const today = new Date().toISOString().slice(0, 10);
      await User.updateOne({ _id: user._id }, [{ $set: {
        completedLessons: { $setUnion: ["$completedLessons", [body.lessonId]] },
        activity: { $cond: [
          { $in: [today, "$activity.date"] },
          { $map: { input: "$activity", as: "day", in: { $cond: [{ $eq: ["$$day.date", today] }, { date: today, lessons: { $setUnion: ["$$day.lessons", [body.lessonId]] } }, "$$day"] } } },
          { $concatArrays: ["$activity", [{ date: today, lessons: [body.lessonId] }]] }
        ] }
      } }], { updatePipeline: true });
    } else if (body.action === "preferences") {
      if (typeof body.name !== "string" || body.name.trim().length < 2 || body.name.trim().length > 60) throw new ApiError("Enter a name between 2 and 60 characters.");
      if (![1, 2, 3, 5].includes(Number(body.dailyGoal))) throw new ApiError("Choose a valid daily goal.");
      if (typeof body.nativeLanguage !== "string" || !languages.some(l => l.id === body.nativeLanguage)) throw new ApiError("Choose a valid native language.");
      await User.updateOne({ _id: user._id }, { $set: { name: body.name.trim(), dailyGoal: Number(body.dailyGoal), nativeLanguage: body.nativeLanguage } }, { runValidators: true });
    } else throw new ApiError("Unknown profile action.");
    const updated = await User.findById(user._id);
    return NextResponse.json({ user: publicUser(updated!) });
  } catch (error) { return apiError(error); }
}
