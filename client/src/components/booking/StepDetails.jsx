import { useState } from "react";
import { LuLock } from "react-icons/lu";
import FormField from "./FormField.jsx";
import { validateCustomer } from "../../utils/validation.js";

// Step 4: the customer's details.
// `showAllErrors` becomes true when they press Continue with problems left.
function StepDetails({ customer, onChange, showAllErrors }) {
  // Which fields the visitor has already visited (so we don't shout at them
  // before they have had a chance to type)
  const [touched, setTouched] = useState({});

  const errors = validateCustomer(customer);

  const touch = (field) => setTouched((t) => ({ ...t, [field]: true }));
  const errorFor = (field) =>
    touched[field] || showAllErrors ? errors[field] : undefined;

  return (
    <div>
      <h2 className="font-display text-3xl font-semibold">Your details</h2>
      <p className="mt-2">
        We'll use these to confirm your booking and send a reminder.
      </p>

      <div className="mt-6 space-y-5">
        <FormField
          label="Full name"
          name="name"
          autoComplete="name"
          placeholder="Your full name"
          value={customer.name}
          onChange={(value) => onChange({ name: value })}
          onBlur={() => touch("name")}
          error={errorFor("name")}
          maxLength={80}
        />

        <FormField
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          value={customer.email}
          onChange={(value) => onChange({ email: value })}
          onBlur={() => touch("email")}
          error={errorFor("email")}
          maxLength={120}
        />

        <FormField
          label="Phone number"
          name="phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          placeholder="08031234567"
          hint="We may call or message you about your appointment."
          value={customer.phone}
          onChange={(value) => onChange({ phone: value })}
          onBlur={() => touch("phone")}
          error={errorFor("phone")}
          maxLength={20}
        />

        <FormField
          label="Anything we should know?"
          name="notes"
          optional
          multiline
          placeholder="Allergies, areas to avoid, preferred pressure, special requests..."
          value={customer.notes}
          onChange={(value) => onChange({ notes: value })}
          onBlur={() => touch("notes")}
          error={errorFor("notes")}
          maxLength={300}
        />
      </div>

      <p className="mt-6 flex items-start gap-2 text-sm">
        <LuLock className="mt-0.5 shrink-0 text-sage-dark" size={16} />
        Your details are only used to manage your appointment.
      </p>
    </div>
  );
}

export default StepDetails;
