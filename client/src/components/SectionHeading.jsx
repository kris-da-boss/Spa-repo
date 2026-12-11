// A small label, a big serif title and an optional sentence underneath.
function SectionHeading({ eyebrow, title, subtitle }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      {eyebrow && (
        <p className="text-sm font-semibold uppercase tracking-widest text-sage-dark">
          {eyebrow}
        </p>
      )}
      <h2 className="mt-2 font-display text-3xl font-semibold md:text-5xl">
        {title}
      </h2>
      {subtitle && <p className="mt-4 text-lg">{subtitle}</p>}
    </div>
  );
}

export default SectionHeading;
