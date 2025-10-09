export default function UnderstandingADHD() {
  const cards = [
    "What is ADHD?",
    "Common Signs",
    "How Teachers Can Help",
    "Home Routines",
    "Diagnosis Basics",
    "FAQs for Parents",
  ];

  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      {/* Header Box */}
      <div className="bg-background border border-gray-200 dark:border-gray-700 rounded-2xl p-8 mb-10">
        <h1 className="text-3xl font-bold mb-2 text-text-primary">
          Understanding ADHD: A Parent’s Guide
        </h1>
        <p className="text-text-secondary">
          Simple, practical explanations to help you feel confident.
        </p>
      </div>

      {/* Cards Grid */}
      <div className="grid md:grid-cols-3 gap-6">
        {cards.map((t) => (
          <div
            key={t}
            className="bg-background border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow hover:shadow-lg transition"
          >
            <h3 className="font-semibold mb-2 text-text-primary">{t}</h3>
            <p className="text-text-secondary text-sm">
              Brief summary text goes here. Link to a detailed article or resource.
            </p>
          </div>
        ))}
      </div>

      {/* CTA Box */}
      <div className="mt-10 bg-background border border-green-300 dark:border-green-600 rounded-2xl p-8 text-center">
        <h3 className="font-semibold mb-2 text-text-primary">
          Ready to Take the Next Step?
        </h3>
        <p className="text-text-secondary mb-4">Try our fun discovery games.</p>
        <a
          href="/games"
          className="inline-block bg-green-500 text-white px-5 py-2 rounded-full hover:bg-green-600 transition"
        >
          Go to Games
        </a>
      </div>
    </section>
  );
}
