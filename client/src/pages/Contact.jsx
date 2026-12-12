import { LuMapPin, LuClock, LuPhone, LuMail } from "react-icons/lu";
import { FaWhatsapp } from "react-icons/fa6";
import Container from "../components/Container.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import SocialLinks from "../components/SocialLinks.jsx";
import Button from "../components/Button.jsx";
import Reveal from "../components/Reveal.jsx";
import { business } from "../config/business.js";

const details = [
  { Icon: LuPhone, label: "Phone", value: business.phone, href: business.phoneLink },
  { Icon: LuMail, label: "Email", value: business.email, href: `mailto:${business.email}` },
  { Icon: LuMapPin, label: "Address", value: business.address },
  { Icon: LuClock, label: "Opening Hours", value: business.hours },
];

function Contact() {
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

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {details.map(({ Icon, label, value, href }, index) => (
            <Reveal key={label} delay={index * 0.1} className="h-full">
              <div className="flex h-full items-start gap-4 rounded-2xl border border-gold/30 bg-warm-white p-6">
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

        <Reveal className="mt-10 flex flex-col items-center gap-6">
          <Button href={business.whatsappLink} target="_blank" rel="noreferrer" className="gap-2">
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
