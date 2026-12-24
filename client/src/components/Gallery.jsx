import Container from "./Container.jsx";
import SectionHeading from "./SectionHeading.jsx";
import Reveal from "./Reveal.jsx";
import ServiceFeature from "./ServiceFeature.jsx";
import MediaCard from "./MediaCard.jsx";
import Button from "./Button.jsx";
import { usePublicMedia } from "../hooks/usePublicMedia.js";

function Gallery() {
  const { status, features, gallery, reload } = usePublicMedia();

  // Nothing to show (everything hidden): leave the whole section out
  if (status === "ready" && features.length === 0 && gallery.length === 0) return null;

  return (
    <section className="bg-beige/60 py-20">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="The spa experience"
            title="See the calm for yourself"
            subtitle="A glimpse of our treatments, our space and the care behind every visit."
          />
        </Reveal>

        {status === "loading" && (
          <div className="mt-12 space-y-6" aria-hidden="true">
            <div className="h-72 animate-pulse rounded-3xl bg-beige" />
            <div className="h-72 animate-pulse rounded-3xl bg-beige" />
          </div>
        )}

        {status === "error" && (
          <div role="alert" className="mt-12 rounded-2xl border border-gold/40 bg-warm-white p-8 text-center">
            <p className="font-display text-2xl font-semibold">We couldn't load this section</p>
            <p className="mt-2">Please check your connection and try again.</p>
            <Button onClick={reload} className="mt-5">
              Try again
            </Button>
          </div>
        )}

        {status === "ready" && (
          <>
            {/* Moving clips (or photos) with write-ups, alternating left and right */}
            {features.length > 0 && (
              <div className="mt-16 space-y-20">
                {features.map((f, index) => (
                  <ServiceFeature
                    key={f.id}
                    reverse={index % 2 === 1}
                    service={{
                      title: f.title,
                      tagline: f.tagline,
                      description: f.description,
                      benefits: f.benefits,
                      src: f.video,
                      poster: f.poster || f.image,
                    }}
                  />
                ))}
              </div>
            )}

            {/* Photo cards */}
            {gallery.length > 0 && (
              <>
                <Reveal className="mt-24">
                  <SectionHeading eyebrow="Inside the spa" title="Details that make the difference" />
                </Reveal>

                <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {gallery.map((item, index) => (
                    <Reveal key={item.id} delay={(index % 4) * 0.1} className="h-full">
                      <MediaCard item={{ title: item.title, caption: item.caption, src: item.image }} />
                    </Reveal>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </Container>
    </section>
  );
}

export default Gallery;
