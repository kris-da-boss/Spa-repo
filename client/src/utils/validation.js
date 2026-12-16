// Checks the customer's details. It returns an object of problems, e.g.
//   { email: "Please enter a valid email address." }
// An empty object {} means everything is fine.
//
// NOTE: this only helps the visitor fix mistakes quickly. The backend will run
// its own checks again later, because anything in the browser can be bypassed.

export function validateCustomer(customer) {
  const errors = {};

  const name = customer.name.trim();
  if (name.length < 2) {
    errors.name = "Please enter your full name.";
  } else if (!/[A-Za-z]/.test(name)) {
    errors.name = "Your name should contain letters.";
  } else if (name.length > 80) {
    errors.name = "That name is too long.";
  }

  const email = customer.email.trim();
  if (!email) {
    errors.email = "Please enter your email address.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  // Remove spaces, dashes and brackets, then count what is left
  const phone = customer.phone.replace(/[\s\-()]/g, "");
  if (!phone) {
    errors.phone = "Please enter your phone number.";
  } else if (!/^\+?\d{9,15}$/.test(phone)) {
    errors.phone = "Please enter a valid phone number, like 08031234567.";
  }

  if (customer.notes.length > 300) {
    errors.notes = "Please keep notes under 300 characters.";
  }

  return errors;
}
