import LearningApp from "@/components/learning-app";
import { Suspense } from "react";
export default function Home() { return <Suspense fallback={<div className="app-loading">Opening your learning space…</div>}><LearningApp /></Suspense>; }
