import { LuCheck } from "react-icons/lu";

export const bookingSteps = ["Service", "Date", "Time", "Details", "Review"];

// The row of numbered circles at the top of the booking page.
// `current` is the step number the visitor is on (1 to 5).
function BookingStepper({ current }) {
  return (
    <ol className="flex items-start" aria-label="Booking progress">
      {bookingSteps.map((label, index) => {
        const number = index + 1;
        const done = number < current;
        const active = number === current;
        const isLast = number === bookingSteps.length;

        return (
          <li
            key={label}
            className={`flex items-start ${isLast ? "" : "flex-1"}`}
            aria-current={active ? "step" : undefined}
          >
            <div className="flex flex-col items-center gap-1">
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-full border-2 font-semibold transition ${
                  done
                    ? "border-sage-dark bg-sage-dark text-warm-white"
                    : active
                    ? "border-sage-dark bg-warm-white text-sage-dark"
                    : "border-gold/40 bg-warm-white text-brown/60"
                }`}
              >
                {done ? <LuCheck size={18} /> : number}
              </span>
              {/* On phones only the current label shows, to save space */}
              <span
                className={`text-xs ${
                  active ? "font-semibold" : "hidden sm:block"
                }`}
              >
                {label}
              </span>
            </div>

            {!isLast && (
              <span
                aria-hidden="true"
                className={`mx-2 mt-5 h-0.5 flex-1 ${
                  done ? "bg-sage-dark" : "bg-gold/30"
                }`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

export default BookingStepper;
