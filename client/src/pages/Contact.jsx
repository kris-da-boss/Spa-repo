import {
  LuMapPin,
  LuClock,
  LuPhone,
  LuMail,
  LuNavigation,
} from "react-icons/lu";
import { FaWhatsapp } from "react-icons/fa6";
import Container from "../components/Container.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import SocialLinks from "../components/SocialLinks.jsx";
import Button from "../components/Button.jsx";
import Reveal from "../components/Reveal.jsx";
import { business } from "../config/business.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";

const details = [
  { Icon: LuPhone, label: "Phone", value: business.phone, href: business.phoneLink },
  { Icon: LuMail, label: "Email", value: business.email, href: `mailto:${business.email}` },
  { Icon: LuMapPin, label: "Address", value: business.address },
];

function Contact() {
  useDocumentTitle("Contact");
  // 0 = Sunday ... 6 = Saturday, read from the visitor's own clock
  const today = new Date().getDay();

  return (
    <main className="py-16">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Get in touch"
            title="Contact Us"
            subtitle="We'd love to hear from you. Call, message or visit us."
          />
        </Reveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {/* Left: phone, email, address */}
          <div className="space-y-6">
            {details.map(({ Icon, label, value, href }, index) => (
              <Reveal key={label} delay={index * 0.1}>
                <div className="flex items-start gap-4 rounded-2xl border border-gold/30 bg-warm-white p-6">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-beige text-sage-dark">
                    <Icon size={22} />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-xl font-semibold">{label}</p>
                    {href ? (
                      <a className="break-words hover:underline" href={href}>
                        {value}
                      </a>
                    ) : (
                      <p>{value}</p>
                    )}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Right: opening hours */}
          <Reveal delay={0.15}>
            <div className="h-full rounded-2xl border border-gold/30 bg-warm-white p-6">
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-beige text-sage-dark">
                  <LuClock size={22} />
                </span>
                <p className="font-display text-xl font-semibold">
                  Opening Hours
                </p>
              </div>

              <ul className="mt-5 divide-y divide-gold/20">
                {business.openingHours.map((h) => {
                  const isToday = h.day === today;
                  return (
                    <li
                      key={h.name}
                      className={`flex items-center justify-between py-3 ${
                        isToday ? "font-semibold text-sage-dark" : ""
                      }`}
                    >
                      <span>
                        {h.name}
                        {isToday && (
                          <span className="ml-2 rounded-full bg-sage-dark px-2 py-0.5 text-xs font-medium text-warm-white">
                            Today
                          </span>
                        )}
                      </span>
                      <span>{h.time}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Reveal>
        </div>

        {/* Map */}
        <Reveal className="mt-10">
          <div className="overflow-hidden rounded-3xl border border-gold/40">
            <iframe
              title={`Map showing ${business.name}`}
              src={business.mapEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-80 w-full border-0 md:h-96"
            />
          </div>
          <div className="mt-6 text-center">
            <Button
              href={business.mapDirections}
              target="_blank"
              rel="noreferrer"
              variant="outline"
              className="gap-2"
            >
              <LuNavigation size={18} />
              Get directions
            </Button>
          </div>
        </Reveal>

        <Reveal className="mt-10 flex flex-col items-center gap-6">
          <Button
            href={business.whatsappLink}
            target="_blank"
            rel="noreferrer"
            className="gap-2"
          >
            <FaWhatsapp size={20} />
            Chat on WhatsApp
          </Button>
          <SocialLinks />
        </Reveal>
      </Container>
    </main>
  );
}

export default Contact;
