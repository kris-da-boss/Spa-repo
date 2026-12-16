import {
  LuClock,
  LuHeartHandshake,
  LuFlame,
  LuSparkles,
  LuDroplets,
  LuFootprints,
  LuHand,
} from "react-icons/lu";
import Button from "./Button.jsx";
import AutoVideo from "./AutoVideo.jsx";
import { formatPrice, formatDuration } from "../utils/format.js";

// Icon shown on the placeholder tile when a service has no photo yet.
const icons = {
  "full-body-massage": LuHeartHandshake,
  "swedish-massage": LuHeartHandshake,
  "deep-tissue-massage": LuHeartHandshake,
  "hot-stone-massage": LuFlame,
  "facial-treatment": LuSparkles,
  "body-scrub": LuDroplets,
  pedicure: LuFootprints,
  manicure: LuHand,
};

function ServiceCard({ service }) {
  const Icon = icons[service.slug] || LuSparkles;

  let media;
  if (service.video) {
    // Moving picture: plays by itself while the card is on screen
    media = (
      <AutoVideo
        bare
        src={service.video}
        poster={service.poster || service.image}
        label={`${service.name} video`}
      />
    );
  } else if (service.image) {
    media = (
      <img
        src={service.image}
        alt={service.name}
        loading="lazy"
        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
    );
  } else {
    media = (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-beige to-sage/30 text-center">
        <Icon size={40} className="text-sage-dark" />
        <p className="text-sm">Photo placeholder</p>
      </div>
    );
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gold/30 bg-warm-white transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden">
        {media}
        <span className="absolute right-3 top-3 rounded-full bg-warm-white/95 px-3 py-1 text-sm font-semibold text-sage-dark shadow">
          {formatPrice(service.price)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-2xl font-semibold">{service.name}</h3>
        <p className="mt-2 flex-1">{service.summary}</p>

        <p className="mt-4 inline-flex items-center gap-2 text-sm">
          <LuClock className="text-sage-dark" size={16} />
          {formatDuration(service.duration)}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <Button
            to={`/services/${service.slug}`}
            variant="outline"
            className="!px-3"
          >
            Details
          </Button>
          <Button
            to={`/booking?service=${service.slug}`}
            className="!px-3"
          >
            Book
          </Button>
        </div>
      </div>
    </article>
  );
}

export default ServiceCard;
