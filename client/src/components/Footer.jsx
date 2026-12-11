import { Link } from "react-router-dom";
import Container from "./Container.jsx";
import { business } from "../config/business.js";

function Footer() {
  return (
    <footer className="mt-16 border-t-4 border-gold bg-brown text-beige">
      <Container className="grid gap-10 py-12 md:grid-cols-3">
        <div>
          <h3 className="font-display text-2xl font-semibold text-warm-white">
            {business.name}
          </h3>
          <p className="mt-2">{business.tagline}</p>
        </div>

        <div>
          <h4 className="font-display text-xl font-semibold text-warm-white">
            Visit Us
          </h4>
          <ul className="mt-2 space-y-1">
            <li>{business.address}</li>
            <li>{business.hours}</li>
            <li>
              <a className="underline" href={business.phoneLink}>
                {business.phone}
              </a>
            </li>
            <li>
              <a className="underline" href={`mailto:${business.email}`}>
                {business.email}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-xl font-semibold text-warm-white">
            Explore
          </h4>
          <ul className="mt-2 space-y-1">
            <li><Link className="underline" to="/services">Services</Link></li>
            <li><Link className="underline" to="/booking">Book an Appointment</Link></li>
            <li><Link className="underline" to="/contact">Contact</Link></li>
          </ul>
          <div className="mt-4 flex flex-wrap gap-4">
            {business.socials.map((s) => (
              <a
                key={s.name}
                className="underline"
                href={s.url}
                target="_blank"
                rel="noreferrer"
              >
                {s.name}
              </a>
            ))}
          </div>
        </div>
      </Container>

      <div className="border-t border-beige/20 py-4 text-center text-sm">
        &copy; {new Date().getFullYear()} {business.name}. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
