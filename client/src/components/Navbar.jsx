import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { LuMenu, LuX, LuCalendarCheck, LuLeaf } from "react-icons/lu";
import Button from "./Button.jsx";
import Container from "./Container.jsx";
import { business } from "../config/business.js";

const links = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services" },
  { to: "/contact", label: "Contact" },
];

function Navbar() {
  const [open, setOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    `py-2 font-medium transition hover:text-sage-dark ${
      isActive ? "text-sage-dark underline underline-offset-8" : ""
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-gold/30 bg-warm-white/90 backdrop-blur">
      <Container className="flex items-center justify-between gap-3 py-4">
        <Link
          to="/"
          className="flex min-w-0 items-center gap-2 font-display text-lg font-semibold leading-tight sm:text-xl md:text-2xl"
        >
          <LuLeaf className="shrink-0 text-sage-dark" size={24} />
          {business.name}
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
          <Button to="/booking" className="gap-2 !px-6 !py-2">
            <LuCalendarCheck size={18} />
            Book Now
          </Button>
        </nav>

        <button
          className="shrink-0 rounded-md p-2 md:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <LuX size={26} /> : <LuMenu size={26} />}
        </button>
      </Container>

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
          <Button
            to="/booking"
            className="mt-2 gap-2"
            onClick={() => setOpen(false)}
          >
            <LuCalendarCheck size={18} />
            Book an Appointment
          </Button>
        </nav>
      )}
    </header>
  );
}

export default Navbar;
