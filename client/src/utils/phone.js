// A phone number as WhatsApp wants it: digits only, with the country code.
//   "08031234567"    -> "2348031234567"
//   "+234 803 123 4567" -> "2348031234567"
export function toWhatsAppNumber(phone) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("234")) return digits;
  if (digits.startsWith("0")) return `234${digits.slice(1)}`;
  return digits;
}
