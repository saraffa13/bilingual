import type { Metadata } from "next";
import localFont from "next/font/local";
import "./site.css";
const ubuntu = localFont({ src: [{ path: "../public/fonts/Ubuntu-Regular.ttf", weight: "400" }, { path: "../public/fonts/Ubuntu-Bold.ttf", weight: "700" }, { path: "../public/fonts/Ubuntu-Light.ttf", weight: "300" }], variable: "--font-ubuntu", display: "swap" });
export const metadata: Metadata = { title: "Bilingual — A world of words", description: "Discover new words, build your confidence, and make a little progress every day.", icons: { icon: "/apk/icons/ic_launcher.png" } };
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="en" className={ubuntu.variable}><body>{children}</body></html>; }
