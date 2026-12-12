import {
  LuHeartHandshake,
  LuFlower2,
  LuUsers,
  LuShieldCheck,
} from "react-icons/lu";
import Container from "./Container.jsx";
import SectionHeading from "./SectionHeading.jsx";
import Reveal from "./Reveal.jsx";

const reasons = [
  {
    Icon: LuHeartHandshake,
    title: "Professional care",
    text: "Skilled therapists who listen first, then tailor every treatment to you.",
  },
  {
    Icon: LuFlower2,
    title: "Relaxing environment",
    text: "Soft lighting, gentle scents and a peaceful atmosphere from start to finish.",
  },
  {
    Icon: LuUsers,
    title: "Focused on you",
    text: "Unhurried sessions and friendly service, so you never feel rushed.",
  },
  {
    Icon: LuShieldCheck,
    title: "Clean and safe",
    text: "Fresh linens, sanitised rooms and quality products for every visit.",
  },
];

function WhyChooseUs() {
  return (
    <section className="bg-beige/60 py-20">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Why choose us"
            title="Care you can feel"
            subtitle="Little details that make every visit something to look forward to."
          />
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map(({ Icon, title, text }, index) => (
            <Reveal key={title} delay={index * 0.12} className="h-full">
              <div className="h-full rounded-2xl border border-gold/30 bg-warm-white p-6 text-center transition hover:-translate-y-1 hover:shadow-lg">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-beige text-sage-dark">
                  <Icon size={26} />
                </span>
                <h3 className="mt-4 font-display text-2xl font-semibold">
                  {title}
                </h3>
                <p className="mt-2">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default WhyChooseUs;
