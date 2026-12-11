import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import Button from "./Button.jsx";
import Container from "./Container.jsx";
import { business } from "../config/business.js";

const links = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services" },
  { to: "/contact", label: "Contact" },
];

function Navbar() {
  // `open` remembers whether the mobile menu is showing.
  const [open, setOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    `py-2 font-medium transition hover:text-sage-dark ${
      isActive ? "text-sage-dark underline underline-offset-8" : ""
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-gold/30 bg-warm-white/90 backdrop-blur">
      <Container className="flex items-center justify-between py-4">
        <Link to="/" className="font-display text-xl font-semibold md:text-2xl">
          {business.name}
        </Link>

        {/* Desktop menu: hidden on small screens, visible from md upwards */}
        <nav className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
          <Button to="/booking" className="!px-6 !py-2">
            Book Now
          </Button>
        </nav>

        {/* Hamburger button: only on small screens */}
        <button
          className="rounded-md p-2 md:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </Container>

      {/* Mobile menu: only rendered while `open` is true */}
      {open && (
        <nav className="flex flex-col gap-2 border-t border-gold/30 px-6 pb-6 pt-4 md:hidden">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={linkClass}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </NavLink>
          ))}
          <Button to="/booking" className="mt-2" onClick={() => setOpen(false)}>
            Book an Appointment
          </Button>
        </nav>
      )}
    </header>
  );
}

export default Navbar;
