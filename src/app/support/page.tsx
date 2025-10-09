export default function Support() {
  const items = [
    { title: "Chat with our Assistant", body: "Get quick answers about ADHD and our tools." },
    { title: "Browse FAQs", body: "Short answers to common questions from parents." },
    { title: "Email our Support Team", body: "We’ll respond within 24–48 hours." },
  ];

  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      {/* Page Title */}
      <h1 className="text-3xl font-bold mb-8 text-text-primary">
        How Can We Help You?
      </h1>

      {/* Quick Support Options */}
      <div className="grid md:grid-cols-3 gap-6">
        {items.map((x) => (
          <div
            key={x.title}
            className="bg-background border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow hover:shadow-xl hover:-translate-y-1 transition-transform group"
          >
            <h3 className="font-semibold mb-2 text-text-primary group-hover:text-blue-600 dark:group-hover:text-blue-400">
              {x.title}
            </h3>
            <p className="text-text-secondary text-sm">{x.body}</p>
            <button className="mt-4 text-blue-600 dark:text-blue-400 font-semibold hover:underline">
              Learn More
            </button>
          </div>
        ))}
      </div>

      {/* Contact Support Section */}
      <div className="mt-12 grid md:grid-cols-2 gap-8 items-center">
        <img
          src="/support.png"
          alt="Support"
          className="rounded-xl shadow-sm"
        />
        <div className="bg-background border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow">
          <h3 className="font-semibold mb-2 text-text-primary">Need a human?</h3>
          <p className="text-text-secondary">
            Send us a message and we’ll connect you to a specialist.
          </p>
          <button className="mt-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-5 py-2 rounded-full shadow-md hover:opacity-90 transition">
            Contact Support
          </button>
        </div>
      </div>
    </section>
  );
}
