import { LuLoader, LuTriangleAlert } from "react-icons/lu";
import DatePicker from "./DatePicker.jsx";
import Button from "../Button.jsx";
import { formatLongDate } from "../../utils/dates.js";

// Step 2: choose a date.
// `settingsState` is { status, settings, reload } from useBookingSettings().
function StepDate({ selected, onSelect, settingsState }) {
  const { status, settings, reload } = settingsState;

  return (
    <div>
      <h2 className="font-display text-3xl font-semibold">Pick a date</h2>
      <p className="mt-2">
        {selected ? (
          <>
            You chose <strong>{formatLongDate(selected)}</strong>.
          </>
        ) : (
          "Choose the day you would like to visit."
        )}
      </p>

      <div className="mt-6" aria-live="polite">
        {status === "loading" && (
          <p className="flex items-center gap-3 py-8">
            <LuLoader className="animate-spin text-sage-dark" size={22} />
            Loading the calendar...
          </p>
        )}

        {status === "error" && (
          <div role="alert" className="rounded-2xl border border-gold/40 bg-beige/50 p-6 text-center">
            <LuTriangleAlert className="mx-auto text-brown" size={30} />
            <p className="mt-3 font-semibold">We couldn't load the calendar</p>
            <p className="mt-1 text-sm">Please check your connection and try again.</p>
            <Button onClick={reload} className="mt-4">
              Try again
            </Button>
          </div>
        )}

        {status === "ready" && (
          <DatePicker selected={selected} onSelect={onSelect} settings={settings} />
        )}
      </div>
    </div>
  );
}

export default StepDate;
