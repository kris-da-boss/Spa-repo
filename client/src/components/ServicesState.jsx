import { LuLoader, LuTriangleAlert } from "react-icons/lu";
import Button from "./Button.jsx";
import { useServices } from "../context/ServicesContext.jsx";

// A pulsing grey block that stands in for content that is still arriving
function Pulse({ className }) {
  return <div className={`animate-pulse rounded-2xl bg-beige ${className}`} />;
}

function Skeleton({ variant }) {
  if (variant === "cards") {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Pulse key={i} className="h-96" />
        ))}
      </div>
    );
  }
  if (variant === "list") {
    return (
      <div className="space-y-3">
        {[0, 1, 2, 3].map((i) => (
          <Pulse key={i} className="h-24" />
        ))}
      </div>
    );
  }
  return <Pulse className="h-[28rem]" />; // "page"
}

// Wrap anything that needs the services list:
//   <ServicesState variant="cards"> ...content that uses services... </ServicesState>
// While loading it shows placeholders, if it fails it shows a Try again box,
// and once the data is ready it shows the content.
function ServicesState({ variant = "cards", children }) {
  const { status, slow, reload } = useServices();

  if (status === "ready") return children ?? null;

  if (status === "error") {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-gold/40 bg-warm-white p-8 text-center"
      >
        <LuTriangleAlert className="mx-auto text-brown" size={32} />
        <p className="mt-3 font-display text-2xl font-semibold">
          We couldn't load our treatments
        </p>
        <p className="mt-2">Please check your connection and try again.</p>
        <Button onClick={reload} className="mt-5">
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div aria-live="polite">
      <p className="mb-4 flex items-center justify-center gap-3 text-center">
        <LuLoader className="shrink-0 animate-spin text-sage-dark" size={20} />
        {slow
          ? "Our server is waking up. The first visit can take up to a minute. Thank you for your patience."
          : "Loading treatments..."}
      </p>
      <Skeleton variant={variant} />
    </div>
  );
}

export default ServicesState;
