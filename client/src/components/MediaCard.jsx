import { LuImage } from "react-icons/lu";

// A still photo with a title and short write-up.
// With no file yet (src is null) it shows a placeholder tile.
function MediaCard({ item }) {
  return (
    <figure className="group h-full overflow-hidden rounded-2xl border border-gold/30 bg-warm-white">
      <div className="aspect-[4/3] overflow-hidden">
        {item.src ? (
          <img
            src={item.src}
            alt={item.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-beige to-sage/30 text-center">
            <LuImage size={36} className="text-sage-dark" />
            <p className="px-4 text-sm">Photo placeholder</p>
          </div>
        )}
      </div>
      <figcaption className="p-5">
        <span className="block font-display text-2xl font-semibold">
          {item.title}
        </span>
        <span className="mt-1 block">{item.caption}</span>
      </figcaption>
    </figure>
  );
}

export default MediaCard;
