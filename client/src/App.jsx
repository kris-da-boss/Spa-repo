const swatches = [
  { name: "cream", className: "bg-cream" },
  { name: "beige", className: "bg-beige" },
  { name: "warm-white", className: "bg-warm-white" },
  { name: "sage", className: "bg-sage" },
  { name: "sage-dark", className: "bg-sage-dark" },
  { name: "brown", className: "bg-brown" },
  { name: "gold", className: "bg-gold" },
];

function App() {
  return (
    <main className="min-h-screen px-6 py-12 text-center">
      <h1 className="font-display text-4xl font-semibold md:text-6xl">
        Serenity Wellness and Relaxation
      </h1>
      <p className="mx-auto mt-4 max-w-md text-lg">
        Our new website is coming soon.
      </p>

      <button className="mt-8 rounded-full bg-sage-dark px-8 py-3 font-medium text-warm-white transition hover:bg-brown">
        Book an Appointment
      </button>

      <h2 className="mt-14 font-display text-2xl">Colour palette test</h2>
      <div className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-4">
        {swatches.map((s) => (
          <div key={s.name}>
            <div
              className={`h-16 rounded-xl border border-gold/40 ${s.className}`}
            />
            <p className="mt-1 text-xs">{s.name}</p>
          </div>
        ))}
      </div>
    </main>
  );
}

export default App;
