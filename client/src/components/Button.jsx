import { Link } from "react-router-dom";

// One button for the whole site. It becomes:
//  - a page link when you pass `to`        (inside our website)
//  - an external link when you pass `href` (WhatsApp, social media)
//  - a normal <button> otherwise           (forms and clicks)
const base =
  "inline-flex items-center justify-center rounded-full px-8 py-3 font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

const variants = {
  primary: "bg-sage-dark text-warm-white hover:bg-brown",
  outline:
    "border border-sage-dark text-sage-dark hover:bg-sage-dark hover:text-warm-white",
  // The two below are for dark backgrounds (like the call-to-action banner)
  light: "bg-warm-white text-sage-dark hover:bg-beige",
  "outline-light":
    "border border-warm-white text-warm-white hover:bg-warm-white hover:text-sage-dark",
};

function Button({ to, href, variant = "primary", className = "", children, ...rest }) {
  const classes = `${base} ${variants[variant]} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <button className={classes} {...rest}>
      {children}
    </button>
  );
}

export default Button;
