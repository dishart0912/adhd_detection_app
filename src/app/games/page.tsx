"use client";
import Link from "next/link";

export default function Games() {
  const games = [
    { emoji: "🐼", title: "Animal Memory Game", href: "/game4", color: "text-blue-700" },
    { emoji: "🔍", title: "Find the Different One", href: "/game1", color: "text-purple-700" },
    { emoji: "🚦", title: "Traffic Light Challenge", href: "/game2", color: "text-green-700" },
    { emoji: "⭐", title: "Space Clicker", href: "/game3", color: "text-indigo-700" },
  ];

  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      <h1 className="text-4xl font-bold mb-8">Let’s Explore Together!</h1>
      <div className="grid md:grid-cols-3 gap-6">
        {games.map((g) => (
          <Link key={g.title} href={g.href} className="bg-white rounded-2xl p-6 shadow hover:shadow-lg transition block">
            <div className="text-4xl mb-3">{g.emoji}</div>
            <h3 className={`text-xl font-semibold mb-2 ${g.color}`}>{g.title}</h3>
            <p className="text-gray-600 text-sm">
              Short description of the task and what it measures.
            </p>
          </Link>
        ))}
      </div>
      <p className="mt-6 text-gray-600">Complete all three to generate your report.</p>
    </section>
  );
}
