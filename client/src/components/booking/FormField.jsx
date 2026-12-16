import { useId } from "react";

// A label, an input (or textarea) and an error message, wired together
// so screen readers announce them properly.
function FormField({
  label,
  name,
  value,
  onChange,
  onBlur,
  error,
  hint,
  optional = false,
  multiline = false,
  maxLength,
  ...inputProps
}) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  const fieldClass = `mt-2 w-full rounded-xl border bg-cream px-4 py-3 text-brown placeholder:text-brown/40 transition focus:outline-none focus-visible:ring-2 ${
    error
      ? "border-red-700 focus-visible:ring-red-700"
      : "border-gold/50 focus-visible:ring-gold"
  }`;

  const shared = {
    id,
    name,
    value,
    onChange: (e) => onChange(e.target.value),
    onBlur,
    maxLength,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    className: fieldClass,
    ...inputProps,
  };

  return (
    <div>
      <label htmlFor={id} className="font-semibold">
        {label}
        {optional && <span className="ml-2 text-sm font-normal">(optional)</span>}
      </label>

      {multiline ? <textarea rows={4} {...shared} /> : <input {...shared} />}

      {error ? (
        <p id={`${id}-error`} className="mt-1 text-sm font-medium text-red-700">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1 text-sm">
          {hint}
        </p>
      ) : null}

      {multiline && maxLength && (
        <p className="mt-1 text-right text-xs">
          {value.length}/{maxLength}
        </p>
      )}
    </div>
  );
}

export default FormField;
