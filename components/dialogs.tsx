"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { X, Eye, EyeOff, LoaderCircle, Volume2, RotateCcw, Check, BookOpen, LockKeyhole } from "lucide-react";
import { type Lesson, type Profile } from "@/lib/catalog";

export async function api(path: string, body?: unknown, method = "POST") {
  const response = await fetch(path, { method: body === undefined ? "GET" : method, headers: body === undefined ? undefined : { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(18000), cache: "no-store" });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data;
}
export const message = (error: unknown) => error instanceof Error && error.name === "TimeoutError" ? "That took a little too long. Please try again." : error instanceof Error ? error.message : "Please try again.";

export function Modal({ children, onClose, label, wide = false }: { children: ReactNode; onClose: () => void; label: string; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const old = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    function key(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;
      const items = ref.current?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input:not(:disabled), select, [tabindex="0"]');
      if (!items?.length) return;
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || document.activeElement === ref.current)) { event.preventDefault(); first.focus(); }
    }
    document.addEventListener("keydown", key);
    return () => { document.body.style.overflow = overflow; document.removeEventListener("keydown", key); old?.focus(); };
  }, [onClose]);
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}><div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={label} className={`modal ${wide ? "modal-wide" : ""}`}><button className="icon-button modal-close" aria-label="Close dialog" onClick={onClose}><X size={21} /></button>{children}</div></div>;
}

export function AuthDialog({ mode, setMode, onClose, onSuccess }: { mode: "login" | "signup"; setMode: (mode: "login" | "signup") => void; onClose: () => void; onSuccess: (user: Profile) => Promise<void> }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), [visible, setVisible] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    const form = new FormData(event.currentTarget);
    try { const data = await api(`/api/auth/${mode}`, { name: form.get("name"), email: form.get("email"), password: form.get("password") }); await onSuccess(data.user); }
    catch (error) { setError(message(error)); } finally { setBusy(false); }
  }
  return <Modal label={mode === "signup" ? "Create your account" : "Log in to your account"} onClose={onClose}><div className="auth-top"><img src="/apk/icons/ic_logo.svg" alt="Bilingual" /><span>YOUR NEXT CHAPTER</span><h2>{mode === "signup" ? "A world of possibilities." : "Lovely to see you again."}</h2><p>{mode === "signup" ? "Your own space to learn, discover, and grow." : "Your words, your progress, your little discoveries."}</p></div><div className="auth-tabs">{(["signup", "login"] as const).map(m => <button type="button" className={mode === m ? "selected" : ""} disabled={busy} key={m} onClick={() => { setMode(m); setError(""); }}>{m === "signup" ? "Sign up" : "Log in"}</button>)}</div><form onSubmit={submit} className="auth-form" key={mode}>{mode === "signup" && <label>Your name<input name="name" placeholder="What should we call you?" required minLength={2} maxLength={60} autoComplete="name" disabled={busy} /></label>}<label>Email address<input name="email" type="email" placeholder="you@example.com" required maxLength={254} autoComplete="email" disabled={busy} /></label><label>Password<div className="password-wrap"><input name="password" type={visible ? "text" : "password"} placeholder={mode === "signup" ? "At least 8 characters" : "Your password"} required minLength={mode === "signup" ? 8 : 1} maxLength={128} autoComplete={mode === "signup" ? "new-password" : "current-password"} disabled={busy} /><button type="button" className="icon-button" aria-label={visible ? "Hide password" : "Show password"} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>{error && <p className="form-error" role="alert">{error}</p>}<button className="button auth-submit" disabled={busy}>{busy ? <><LoaderCircle className="spin" size={19} /> One moment…</> : mode === "signup" ? "Create my account" : "Welcome back"}</button></form><p className="auth-footnote"><LockKeyhole size={12} /> Your progress, safely in your own space.</p></Modal>;
}

export function LessonPlayer({ lesson, onClose, onComplete, user, speak }: { lesson: Lesson; onClose: () => void; onComplete: () => Promise<void>; user: Profile | null; speak: (term: string) => void }) {
  const [stage, setStage] = useState<"intro" | "cards" | "quiz" | "result">("intro");
  const [index, setIndex] = useState(0), [flipped, setFlipped] = useState(false), [answer, setAnswer] = useState<number | null>(null), [score, setScore] = useState(0), [busy, setBusy] = useState(false), [error, setError] = useState(""), [recorded, setRecorded] = useState(false);
  const word = lesson.words[index], count = lesson.words.length;
  const options = Array.from({ length: Math.min(4, count) }, (_, i) => lesson.words[(index + i) % count]);
  const shuffled = [...options.slice(index % options.length), ...options.slice(0, index % options.length)];
  const passed = score >= Math.ceil(count * 0.6);
  async function finish() { setBusy(true); setError(""); try { await onComplete(); setRecorded(true); } catch (error) { setError(message(error)); } finally { setBusy(false); } }
  function reset() { setStage("cards"); setIndex(0); setScore(0); setAnswer(null); setFlipped(false); setRecorded(false); }
  return <Modal label={lesson.title} onClose={onClose} wide><div className="player-heading"><span className={`tag ${lesson.color}`}>{lesson.category} · {lesson.level}</span><h2>{lesson.title}</h2><p>{lesson.subtitle}</p></div>
    {stage === "intro" && <><div className={`player-cover ${lesson.color}`}><img src={`/apk/${lesson.image}`} alt="" /><span>{count} {lesson.category === "Grammar" ? "examples" : "words"} · {lesson.minutes} min</span></div><div className="lesson-article">{lesson.article ? lesson.article.map((p, i) => <p key={i}>{p}</p>) : <><h3>A few new words. A little more confidence.</h3><p>Explore each flashcard, listen to the pronunciation, and try a short quiz. Take your time — this is your journey.</p></>}</div><button className="button player-primary" onClick={() => setStage("cards")}>Let’s practice <BookOpen size={18} /></button></>}
    {stage === "cards" && <><div className="player-progress"><span>Discover & remember</span><span>{index + 1} / {count}</span></div><div className="progress-bar"><span style={{ width: `${(index + 1) / count * 100}%` }} /></div><div className={`flashcard ${flipped ? "flipped" : ""}`}><span className="eyebrow">{flipped ? "THE MEANING" : "YOUR NEXT DISCOVERY"}</span><h3>{word.term}</h3>{!flipped ? <><p className="phonetic">{word.pronunciation || word.type}</p><button className="listen-button" onClick={() => speak(word.term)}><Volume2 size={23} /> Listen</button></> : <><p className="flashcard-meaning">{word.meaning}</p><p className="word-example">“{word.example}”</p></>}<button className="text-button" onClick={() => setFlipped(!flipped)}><RotateCcw size={16} /> {flipped ? "See word" : "Reveal meaning"}</button></div><div className="player-controls"><button className="button button-outline" disabled={index === 0} onClick={() => { setIndex(index - 1); setFlipped(false); }}>Previous</button><button className="button" onClick={() => { if (index === count - 1) { setStage("quiz"); setIndex(0); } else { setIndex(index + 1); setFlipped(false); } }}>{index === count - 1 ? "Try the quiz" : "Next word"}</button></div></>}
    {stage === "quiz" && <><div className="player-progress"><span>A little check-in</span><span>Question {index + 1} / {count}</span></div><div className="progress-bar"><span style={{ width: `${(index + 1) / count * 100}%` }} /></div><div className="quiz-question"><span className="eyebrow">WHAT DOES THIS MEAN?</span><h3>{word.term}</h3><button className="icon-button" aria-label="Listen to the question" onClick={() => speak(word.term)}><Volume2 size={22} /></button></div><div className="quiz-options">{shuffled.map((option, i) => <button disabled={answer !== null} key={option.id} className={answer !== null ? option.id === word.id ? "correct" : answer === i ? "incorrect" : "" : ""} onClick={() => { setAnswer(i); if (option.id === word.id) setScore(score + 1); }}><span>{String.fromCharCode(65 + i)}</span>{option.meaning}{answer !== null && option.id === word.id && <Check size={20} />}</button>)}</div>{answer !== null && <div className="quiz-feedback"><p>{shuffled[answer].id === word.id ? "That’s it. Nicely done!" : "Every attempt is progress. The green answer is the one to remember."}</p><button className="button" onClick={() => { if (index === count - 1) setStage("result"); else { setIndex(index + 1); setAnswer(null); } }}>{index === count - 1 ? "See how you did" : "Next question"}</button></div>}</>}
    {stage === "result" && <div className="lesson-result"><img src={`/apk/badges/${passed ? "vocabulary_gold.svg" : "vocabulary_bronze.svg"}`} alt="" /><span className="eyebrow">{passed ? "A LITTLE WIN WORTH CELEBRATING" : "YOU’RE GETTING THERE"}</span><h3>{passed ? "One step further. Well done!" : "Let’s give it another go."}</h3><p>You remembered <strong>{score} of {count}</strong> meanings.{!passed && " Review the cards and aim for at least 60%."}</p>{passed && <p>{recorded ? "Your progress is saved. Keep that curiosity going." : user ? "Save this little win to your learning journey." : "Create a free account to keep this little win."}</p>}{error && <p className="form-error" role="alert">{error}</p>}<div className="result-buttons">{passed ? <button className="button" disabled={busy} onClick={recorded ? onClose : finish}>{busy ? <LoaderCircle className="spin" size={18} /> : recorded ? "Keep exploring" : user ? "Save my progress" : "Create an account to save"}</button> : <button className="button" onClick={reset}>Practice again</button>}<button className="text-button" onClick={passed ? reset : onClose}>{passed ? "Practice again" : "Back to exploring"}</button></div></div>}
  </Modal>;
}
