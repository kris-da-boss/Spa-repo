import { LuCheck } from "react-icons/lu";
import { useServices } from "../../context/ServicesContext.jsx";
import { formatPrice, formatDuration } from "../../utils/format.js";

// Step 1: choose a treatment. `selected` is the chosen slug (or null).
function StepService({ selected, onSelect }) {
  const { services } = useServices();

  return (
    <div>
      <h2 className="font-display text-3xl font-semibold">
        Choose your treatment
      </h2>
      <p className="mt-2">Tap the treatment you would like to book.</p>

      <div className="mt-6 space-y-3">
        {services.map((s) => {
          const isSelected = s.slug === selected;
          return (
            <button
              key={s.slug}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(s.slug)}
              className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                isSelected
                  ? "border-sage-dark bg-beige/70 shadow"
                  : "border-gold/30 bg-warm-white hover:border-sage-dark/60"
              }`}
            >
              <span
                className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                  isSelected
                    ? "border-sage-dark bg-sage-dark text-warm-white"
                    : "border-gold/50"
                }`}
              >
                {isSelected && <LuCheck size={14} />}
              </span>

              <span className="flex-1">
                <span className="block font-display text-xl font-semibold">
                  {s.name}
                </span>
                <span className="block text-sm">{s.summary}</span>
                <span className="mt-1 block text-sm font-semibold text-sage-dark">
                  {formatDuration(s.duration)} &middot; {formatPrice(s.price)}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default StepService;
