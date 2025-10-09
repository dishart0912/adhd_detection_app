export default function Resources() {
  const cats = [
    "Understanding ADHD",
    "Parenting Strategies",
    "School Support",
    "Daily Routines",
    "Common Questions",
    "Expert Insights",
  ];

  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      {/* Header Box */}
      <div className="bg-background border border-blue-200 dark:border-blue-700 rounded-2xl p-8 text-center mb-10 shadow-sm">
        <h1 className="text-3xl font-bold mb-2 text-text-primary">
          Your Guide to Understanding ADHD
        </h1>
        <p className="text-text-secondary">
          Explore curated articles, tips, and strategies.
        </p>
      </div>

      {/* Categories */}
      <h2 className="text-xl font-semibold mb-4 text-text-primary">
        Explore Our Resource Categories
      </h2>
      <div className="grid md:grid-cols-3 gap-6 mb-12">
        {cats.map((c, i) => (
          <div
            key={c}
            className="bg-background border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow hover:shadow-lg hover:-translate-y-1 transition-transform group"
          >
            <h3 className="font-semibold mb-2 text-text-primary group-hover:text-blue-600 dark:group-hover:text-blue-400">
              {c}
            </h3>
            <p className="text-text-secondary text-sm">
              Short blurb. Link to details.
            </p>
          </div>
        ))}
      </div>

      {/* Featured Articles */}
      <h2 className="text-xl font-semibold mb-4 text-text-primary">
        Featured Articles
      </h2>
      <div className="grid md:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <article
            key={i}
            className="bg-background border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow hover:shadow-xl hover:-translate-y-1 transition-transform group"
          >
            <h3 className="font-semibold mb-2 text-text-primary group-hover:text-purple-600 dark:group-hover:text-purple-400">
              Helpful Insight #{i}
            </h3>
            <p className="text-text-secondary text-sm">
              Two-line summary of the article content.
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
