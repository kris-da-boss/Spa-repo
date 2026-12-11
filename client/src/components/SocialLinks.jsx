import { FaInstagram, FaTiktok, FaFacebookF, FaWhatsapp } from "react-icons/fa6";
import { business } from "../config/business.js";

// Matches each social name in business.js to its icon component.
const icons = {
  Instagram: FaInstagram,
  TikTok: FaTiktok,
  Facebook: FaFacebookF,
};

function SocialLinks({ className = "" }) {
  const circle =
    "flex h-10 w-10 items-center justify-center rounded-full border border-gold/60 transition hover:bg-gold hover:text-brown focus:outline-none focus-visible:ring-2 focus-visible:ring-gold";

  return (
    <div className={`flex gap-3 ${className}`}>
      {business.socials.map((s) => {
        const Icon = icons[s.name];
        return (
          <a
            key={s.name}
            href={s.url}
            target="_blank"
            rel="noreferrer"
            aria-label={s.name}
            className={circle}
          >
            <Icon size={18} />
          </a>
        );
      })}
      <a
        href={business.whatsappLink}
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp"
        className={circle}
      >
        <FaWhatsapp size={20} />
      </a>
    </div>
  );
}

export default SocialLinks;
