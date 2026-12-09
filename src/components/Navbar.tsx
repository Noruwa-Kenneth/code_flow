"use client";

import React from "react";
import Link from "next/link";
import { Braces } from "lucide-react";

interface NavItem {
  label: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Overview", href: "#how-it-works" },
{ label: "What You Get", href: "#features" },
{ label: "Explore Learning", href: "#get-started" },
];

function scrollToSection(event: React.MouseEvent<HTMLAnchorElement>, href: string) {
  const target = document.getElementById(href.slice(1));
  if (!target) return;

  event.preventDefault();
  const headerHeight = document.querySelector("header")?.getBoundingClientRect().height ?? 72;
  target.style.scrollMarginTop = `${headerHeight + 12}px`;

  if (window.location.hash !== href) window.history.pushState(null, "", href);
  target.scrollIntoView({ behavior: "smooth", block: "start" });
}
export default function Navbar({
  onSignIn,
  onSignUp,
  onTryFree,
}: {
  onSignIn: () => void;
  onSignUp: () => void;
  onTryFree: () => void;
}) {
  return (
    <header className="sticky top-0 z-50 w-full bg-[#0D1017]/90 backdrop-blur-md border-b border-[#1E2330]">
      <div className="max-w-[1220px] mx-auto px-6 sm:px-10 h-[72px] flex items-center justify-between">
        {/* Left: Brand Logo + Navigation Links */}
        <div className="flex items-center gap-10">
          <Link
            href="/"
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

          <nav className="hidden md:flex items-center gap-7">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(event) => scrollToSection(event, item.href)}
                className="text-[13.5px] font-medium text-[#A3ACBE] hover:text-white transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Right: Primary CTA */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSignIn}
            className="text-[13px] font-medium text-[#A3ACBE] hover:text-white px-3 py-2 transition-colors"
          >
            Log in
          </button>
          <button
            type="button"
            onClick={onSignUp}
            className="inline-flex items-center gap-1.5 bg-[#b8f27c] hover:bg-[#c4eb9b] active:scale-[0.99] text-[#0D1017] font-semibold text-[13.5px] px-4 py-2 rounded-[7px] transition-all shadow-sm"
          >
            Sign up
          </button>
          <button
            type="button"
            onClick={onTryFree}
            className="hidden sm:inline-flex items-center gap-1.5 bg-[#141822] hover:bg-[#1B202E] border border-[#262C3D] text-white font-semibold text-[13px] px-3 py-2 rounded-[7px] transition-all"
          >
            Open workspace <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </header>
  );
}
