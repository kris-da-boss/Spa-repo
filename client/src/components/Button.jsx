import { Link } from "react-router-dom";

// One button for the whole site. Pass `to` to make it a page link,
// or leave it out to get a normal <button> (for forms and clicks).
const base =
  "inline-flex items-center justify-center rounded-full px-8 py-3 font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2";

const variants = {
  primary: "bg-sage-dark text-warm-white hover:bg-brown",
  outline:
    "border border-sage-dark text-sage-dark hover:bg-sage-dark hover:text-warm-white",
};

function Button({ to, variant = "primary", className = "", children, ...rest }) {
  const classes = `${base} ${variants[variant]} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} {...rest}>
      {children}
    </button>
  );
}

export default Button;
