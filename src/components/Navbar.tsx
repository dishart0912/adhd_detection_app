"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Brain, Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

const nav = [
  { href: "/", label: "Home" },
  { href: "/adhd", label: "Understanding ADHD" },
  { href: "/games", label: "Kids' Discovery" },
  { href: "/resources", label: "Parent Resources" },
  { href: "/support", label: "Support & Help" },
  { href: "/report", label: "Assessment Report" },
];

export default function Navbar() {
  const pathname = usePathname();

  // Theme state
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <nav className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm shadow-sm sticky top-0 z-50 transition-colors duration-300">
      <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
        
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <Brain className="w-7 h-7 text-blue-600 dark:text-blue-400" />
          <span className="font-bold text-xl bg-gradient-to-r from-blue-600 to-purple-600 text-transparent bg-clip-text">
            DetectiKid
          </span>
        </Link>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-2">
          {nav.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`px-3 py-2 rounded-full text-sm font-medium transition-colors ${
                  active
                    ? "bg-blue-100 text-blue-700 shadow dark:bg-blue-900/50 dark:text-blue-300"
                    : "text-gray-700 hover:text-blue-700 hover:bg-blue-50 dark:text-gray-300 dark:hover:text-blue-300 dark:hover:bg-gray-800"
                }`}
              >
                {label}
              </Link>
            );
          })}

          {/* Theme toggle button */}
          <button
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            className="ml-4 p-2 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            aria-label="Toggle theme"
          >
            {theme === "light" ? (
              <Moon className="w-5 h-5 text-gray-700" />
            ) : (
              <Sun className="w-5 h-5 text-yellow-400" />
            )}
          </button>
        </div>
      </div>
    </nav>
  );
}
