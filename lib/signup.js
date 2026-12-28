const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Shared by the form and the API route so both apply the same rules. */
export function validateSignup(input) {
  const text = (value) => (typeof value === "string" ? value.trim() : "");
  const values = {
    email: text(input?.email),
    city: text(input?.city),
    role: input?.role === "business" ? "business" : "worker",
  };
  const errors = {};
  if (!EMAIL.test(values.email) || values.email.length > 254) {
    errors.email = "Enter an email address like name@example.ca.";
  }
  if (!values.city || values.city.length > 80) {
    errors.city = "Enter your city, for example Mississauga.";
  }
  return { values, errors };
}
