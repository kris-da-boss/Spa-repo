import DatePicker from "./DatePicker.jsx";
import { formatLongDate } from "../../utils/dates.js";

// Step 2: choose a date.
function StepDate({ selected, onSelect }) {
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

      <div className="mt-6">
        <DatePicker selected={selected} onSelect={onSelect} />
      </div>
    </div>
  );
}

export default StepDate;
