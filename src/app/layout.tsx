import type { Metadata } from "next";
import "./globals.css";
import "./sql.css";
import "./trace.css";
import "./readers.css";
import "./sql-join.css";
import "./workspace-viewport.css";
import { Plus_Jakarta_Sans } from "next/font/google";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: "CodeFlow — see what your code is doing",
  description: "Step through JavaScript and understand every change.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className="dark scroll-smooth"><body className={ `${plusJakarta.variable} font-sans bg-[#0D1017] text-white antialiased selection:bg-[#F5B027]/30 selection:text-[#F5B027]` }>{children}</body></html>;
}
