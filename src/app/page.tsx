"use client";
import FloatingElements from "../components/FloatingElements";
import Link from "next/link";
import Image from "next/image";

export default function Home() {
  return (
    <div className="relative">
      <FloatingElements />
      <section className="mx-auto max-w-6xl px-6 pt-16 pb-12">
        {/* Hero */}
        <div className="grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 leading-tight text-primary">
              Understanding Your Child,{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                Together
              </span>
            </h1>
            <p className="text-secondary mb-6">
              DetectiKid offers a compassionate and data-driven approach for
              parents to understand ADHD. Start our interactive assessment to
              gain clarity and access resources tailored to your child.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/parent-questionnaire"
                className="inline-block bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-3 rounded-full font-semibold shadow hover:shadow-md hover:scale-[1.02] transition text-center"
              >
                Parents Questionnaire
              </Link>

              <Link
                href="/games"
                className="inline-block bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-3 rounded-full font-semibold shadow hover:shadow-md hover:scale-[1.02] transition text-center"
              >
                Start the Test
              </Link>
            </div>
          </div>
          <div className="flex justify-center">
            <Image
              src="/Selection.png"
              alt="Family"
              width={384} // matches w-96 (384px)
              height={384}
              className="rounded-xl shadow-sm"
            />
          </div>
        </div>

        {/* Why DetectiKid */}
        <div className="mt-20 text-center">
          <h2 className="text-3xl font-bold mb-10 text-primary">
            Why DetectiKid?
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: "What is ADHD?",
                body: "Clear, concise explanations about ADHD and how it may impact children.",
                icon: "💡"
              },
              {
                title: "Interactive Quizzes",
                body: "Playful, age-appropriate tasks that surface potential attention patterns.",
                icon: "🎮"
              },
              {
                title: "Parent Resources",
                body: "Curated tips, routines, and school strategies for everyday support.",
                icon: "🚀"
              },
            ].map((c) => (
              <div
                key={c.title}
                className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300 group"
              >
                <div className="text-3xl mb-4">{c.icon}</div>
                <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {c.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 mb-4 leading-relaxed">
                  {c.body}
                </p>
                <button className="text-blue-600 dark:text-blue-400 font-semibold hover:underline hover:text-blue-700 dark:hover:text-blue-300 transition-colors">
                  Learn More
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}