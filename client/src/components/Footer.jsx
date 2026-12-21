import { Link } from "react-router-dom";
import { LuMapPin, LuClock, LuPhone, LuMail, LuChevronRight } from "react-icons/lu";
import Container from "./Container.jsx";
import SocialLinks from "./SocialLinks.jsx";
import { business } from "../config/business.js";

const quickLinks = [
  { to: "/services", label: "Services" },
  { to: "/booking", label: "Book an Appointment" },
  { to: "/manage-booking", label: "Manage my booking" },
  { to: "/contact", label: "Contact" },
];

function Footer() {
  return (
    <footer className="mt-16 border-t-4 border-gold bg-brown text-beige">
      <Container className="grid gap-10 py-12 md:grid-cols-3">
        <div>
          <h3 className="font-display text-2xl font-semibold text-warm-white">
            {business.name}
          </h3>
          <p className="mt-2">{business.tagline}</p>
          <SocialLinks className="mt-6" />
        </div>

        <div>
          <h4 className="font-display text-xl font-semibold text-warm-white">
            Visit Us
          </h4>
          <ul className="mt-3 space-y-3">
            <li className="flex items-start gap-3">
              <LuMapPin className="mt-1 shrink-0 text-gold" size={18} />
              <span>{business.address}</span>
            </li>
            <li className="flex items-start gap-3">
              <LuClock className="mt-1 shrink-0 text-gold" size={18} />
              <span>{business.hours}</span>
            </li>
            <li className="flex items-center gap-3">
              <LuPhone className="shrink-0 text-gold" size={18} />
              <a className="hover:underline" href={business.phoneLink}>
                {business.phone}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <LuMail className="shrink-0 text-gold" size={18} />
              <a className="break-all hover:underline" href={`mailto:${business.email}`}>
                {business.email}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-xl font-semibold text-warm-white">
            Explore
          </h4>
          <ul className="mt-3 space-y-3">
            {quickLinks.map((l) => (
              <li key={l.to}>
                <Link className="flex items-center gap-2 hover:underline" to={l.to}>
                  <LuChevronRight className="text-gold" size={16} />
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <div className="border-t border-beige/20 py-4 text-center text-sm">
        &copy; {new Date().getFullYear()} {business.name}. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
