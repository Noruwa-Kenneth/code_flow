"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Braces } from "lucide-react";
import AuthScreen from "@/components/auth/AuthScreen";
import HeroSection from "@/components/HeroSection";
import Navbar from "@/components/Navbar";
export default function LandingPage() {
  const router = useRouter();
  const [authMode, setAuthMode] = useState<"signup" | "login" | null>(null);

  if (authMode)
    return (
      <AuthScreen initialMode={authMode} onBack={() => setAuthMode(null)} />
    );

  return (
    <div className="min-h-screen bg-[#0D1017] text-white flex flex-col">
      <Navbar
        onSignIn={() => setAuthMode("login")}
        onSignUp={() => setAuthMode("signup")}
        onTryFree={() => router.push("/workspace?mode=html-css")}
      />
      <main className="flex-1">
        <HeroSection
          onStart={() => router.push("/workspace?mode=html-css")}
          onSelectMode={(mode) => router.push(`/workspace?mode=${mode}`)}
        />
      </main>
     
<footer className="border-t border-[#1E2732] bg-[#0D1017]">
  <div className="mx-auto max-w-[1220px] px-6 py-6 sm:px-10">

    {/* Main footer content */}
    <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">

      {/* Brand */}
      <div className="lg:col-span-2">
        <Link
            href="#home"
            className="text-[20px] tracking-tight flex items-center select-none"
          >
            <span
              className="mr-2 grid h-8 w-8 place-items-center rounded-[9px] bg-[#b8f27c] text-[15px] font-bold text-[#15200c]"
              aria-hidden="true"
            >
              {" "}
              <span className="auth-brand-icon">
                <Braces size={21} />
              </span>
            </span>
            <span className="font-bold text-white">Code</span>
            <span className="font-normal text-white">Flow</span>
          </Link>

        <p className="max-w-sm text-xs leading-7 text-[#8793A4]">
          Stop guessing what your code does. Learn programming
          by seeing every step, understanding every change, and
          building real confidence.
        </p>

        <p className="mt-2 text-xs font-medium text-[#b8f27c]">
          See what your code is doing.
        </p>
      </div>

      {/* Explore */}
      <div>
        <h3 className="mb-5 text-sm font-bold text-white">
          Explore
        </h3>
        <ul className="space-y-3 text-xs text-[#8793A4]">
          <li><a href="#how-it-works" className="transition hover:text-[#b8f27c]">Overview</a></li>
          <li><a href="#features" className="transition hover:text-[#b8f27c]">Benefits</a></li>
          <li><a href="#get-started" className="transition hover:text-[#b8f27c]">Start Learning</a></li>
        </ul>
      </div>

      {/* Learning */}
      <div>
        <h3 className="mb-5 text-sm font-bold text-white">
          Learning
        </h3>
        <ul className="space-y-3 text-xs text-[#8793A4]">
          <li><a href="#get-started" className="transition hover:text-[#b8f27c]">JavaScript</a></li>
          <li><a href="#get-started" className="transition hover:text-[#b8f27c]">TypeScript</a></li>
          <li><a href="#get-started" className="transition hover:text-[#b8f27c]">React</a></li>
          <li><a href="#get-started" className="transition hover:text-[#b8f27c]">Backend Development</a></li>
        </ul>
      </div>

    </div>

    {/* Footer bottom */}
    <div className="mt-14 flex flex-col gap-4 border-t border-[#1E2732] pt-6 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">

      <p className="text-xs text-[#657287]">
        © {new Date().getFullYear()} CodeFlow. All rights reserved.
      </p>

      <p className="text-xs text-[#657287]">
        Built for developers who love understanding how things work.
      </p>

    </div>

  </div>
</footer>

    </div>
  );
}
