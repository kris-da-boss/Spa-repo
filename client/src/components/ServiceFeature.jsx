import { LuCheck } from "react-icons/lu";
import AutoVideo from "./AutoVideo.jsx";
import Button from "./Button.jsx";
import Reveal from "./Reveal.jsx";

// One service: a moving video beside a detailed write-up.
// On desktop, `reverse` swaps the sides so the rows alternate.
function ServiceFeature({ service, reverse = false }) {
  return (
    <div className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
      <Reveal className={reverse ? "md:order-2" : ""}>
        <AutoVideo
          src={service.src}
          poster={service.poster}
          label={`${service.title} video`}
        />
      </Reveal>

      <Reveal delay={0.15}>
        <p className="text-sm font-semibold uppercase tracking-widest text-sage-dark">
          {service.tagline}
        </p>
        <h3 className="mt-2 font-display text-3xl font-semibold md:text-4xl">
          {service.title}
        </h3>
        <p className="mt-4 text-lg">{service.description}</p>

        <ul className="mt-5 space-y-3">
          {service.benefits.map((b) => (
            <li key={b} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage-dark text-warm-white">
                <LuCheck size={14} />
              </span>
              {b}
            </li>
          ))}
        </ul>

        <Button to="/booking" className="mt-7">
          Book {service.title}
        </Button>
      </Reveal>
    </div>
  );
}

export default ServiceFeature;
