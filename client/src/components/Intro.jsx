import { LuCheck, LuImage } from "react-icons/lu";
import Container from "./Container.jsx";
import SectionHeading from "./SectionHeading.jsx";
import Reveal from "./Reveal.jsx";
import { business } from "../config/business.js";

const points = [
  "Personalised treatments for your body and your mood",
  "A quiet, clean and welcoming space",
  "Easy online booking that fits your day",
];

function Intro() {
  return (
    <section className="py-20">
      <Container className="grid items-center gap-12 md:grid-cols-2">
        <Reveal>
          <SectionHeading
            eyebrow="Welcome"
            title="A calm space made just for you"
          />
          <p className="mt-6 text-lg">
            At {business.name}, we believe rest is not a luxury. It is part of
            looking after yourself. From the moment you walk in, we want you to
            feel unhurried, cared for and completely at ease.
          </p>
          <ul className="mt-6 space-y-3">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage-dark text-warm-white">
                  <LuCheck size={14} />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </Reveal>

        {/* Placeholder until the business owner supplies a real photo */}
        <Reveal delay={0.2}>
          <div className="flex aspect-[4/3] flex-col items-center justify-center gap-3 rounded-3xl border border-gold/40 bg-gradient-to-br from-beige to-sage/30 text-center">
            <LuImage size={40} className="text-sage-dark" />
            <p className="px-6 text-sm">
              Placeholder: spa interior photo goes here
            </p>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

export default Intro;
