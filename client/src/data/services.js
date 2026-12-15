// Every treatment the spa offers. The Services page, the details pages and
// the homepage are all built from this one list.
//
// slug:     used in the web address, e.g. /services/hot-stone-massage
// price:    a plain number in Naira
// duration: minutes
// image:    path inside client/public (null shows a placeholder tile)
// video:    optional short clip that plays by itself on the card
// poster:   optional still shown before the video plays (defaults to image)
// featured: true puts it on the homepage
//
// DEMO prices and wording. Change them here when a real client arrives.

export const services = [
  {
    slug: "full-body-massage",
    name: "Full Body Massage",
    summary: "A head-to-toe massage to melt away stress and tension.",
    description:
      "Our classic full body massage blends long, flowing strokes with focused pressure on your back, shoulders, neck, arms and legs. Your therapist adapts the pressure and pace to your body, using warm oil to keep every movement smooth and comforting.",
    benefits: [
      "Eases muscle tension and stiffness",
      "Promotes deep relaxation and restful sleep",
      "Leaves you feeling light and refreshed",
    ],
    expect: [
      "A short chat about where you hold tension and your preferred pressure",
      "A full hour of massage on a warm bed in a quiet, softly lit room",
      "A few minutes to rest afterwards, with water or herbal tea",
    ],
    duration: 60,
    price: 25000,
    image: "/images/services/full-body-massage.jpg",
    video: "/media/services/full-body-massage.mp4",
    featured: true,
  },
  {
    slug: "swedish-massage",
    name: "Swedish Massage",
    summary: "Gentle, flowing strokes for pure, unhurried relaxation.",
    description:
      "The Swedish massage is the classic route to deep calm. Light to medium pressure, long gliding strokes, gentle kneading and soft circular movements work across the whole body to ease away the day. It is a wonderful first massage and a favourite for anyone who simply wants to unwind.",
    benefits: [
      "Soothes tired, tight muscles",
      "Encourages circulation and flexibility",
      "Quietens a busy mind",
    ],
    expect: [
      "A relaxed conversation about your comfort and any sore areas",
      "Slow, rhythmic strokes with warm, lightly scented oil",
      "Time to rest and ease back into your day",
    ],
    duration: 60,
    price: 22000,
    image: null,
    featured: false,
  },
  {
    slug: "deep-tissue-massage",
    name: "Deep Tissue Massage",
    summary: "Firm, focused work for stubborn knots and aching muscles.",
    description:
      "Using slow strokes and firm, deliberate pressure, deep tissue massage reaches the deeper layers of muscle where long-held tension builds up. It is ideal for aches from desk work, driving, training or simply carrying stress in your shoulders and back.",
    benefits: [
      "Targets stubborn knots and tight areas",
      "Helps ease aches from posture and activity",
      "Firm pressure that you control throughout",
    ],
    expect: [
      "A check-in about problem areas and how much pressure you like",
      "Focused, steady work that you can ask to be softer or firmer at any time",
      "Some mild tenderness the next day is normal; drinking water helps",
    ],
    duration: 60,
    price: 28000,
    image: "/images/services/deep-tissue-massage.jpg",
    video: "/media/services/deep-tissue-massage.mp4",
    featured: false,
  },
  {
    slug: "hot-stone-massage",
    name: "Hot Stone Massage",
    summary: "Warm, smooth stones that carry deep heat into tight muscles.",
    description:
      "Smooth, heated stones are placed along the back and glided over the muscles with warm oil, carrying deep, steady heat into the places tension gathers most. Combined with slow, flowing massage strokes, the warmth helps tight muscles soften and your mind slow down.",
    benefits: [
      "Deep warmth that eases muscle tension",
      "Promotes deep relaxation and restful sleep",
      "Heat and pressure tailored to your comfort",
    ],
    expect: [
      "A short conversation so we can set the right temperature and pressure",
      "Warm stones placed and glided across your back and body",
      "A long, quiet finish to let the warmth settle in",
    ],
    duration: 75,
    price: 32000,
    image: "/media/hot-stone.jpg",
    video: "/media/hot-stone.mp4",
    featured: true,
  },
  {
    slug: "facial-treatment",
    name: "Facial Treatment",
    summary: "Steam, cleanse and nourish for fresh, glowing skin.",
    description:
      "A calming facial that begins with warm steam and a gentle cleanse, followed by a relaxing facial massage, targeted skin care and a final layer of hydration. Your therapist chooses products and techniques to suit your skin type and your goals, so your skin feels soft, balanced and refreshed when you leave.",
    benefits: [
      "Steam and deep cleansing for fresher-looking skin",
      "Relaxing facial massage that releases tension",
      "Products and techniques matched to your skin",
    ],
    expect: [
      "A quick look at your skin and a chat about your concerns",
      "Steam, cleansing, massage and a nourishing finish, step by step",
      "Simple aftercare advice to keep your skin glowing at home",
    ],
    duration: 60,
    price: 20000,
    image: "/images/gallery/steam-prep.jpg",
    video: "/media/facial-care.mp4",
    poster: "/media/facial-care.jpg",
    featured: true,
  },
  {
    slug: "body-scrub",
    name: "Body Scrub",
    summary: "A gentle exfoliation that leaves skin silky and radiant.",
    description:
      "A soothing scrub is worked over the body to lift away dull, dry skin, then rinsed and followed by a rich moisturiser. Your skin feels smoother, softer and visibly brighter, and it is the perfect partner to a massage.",
    benefits: [
      "Removes dry, dull skin for a smoother feel",
      "Leaves skin soft, bright and moisturised",
      "Prepares skin to absorb oils and lotions",
    ],
    expect: [
      "A scrub chosen to suit your skin, applied in slow, circular strokes",
      "A warm rinse, then a generous layer of moisturiser",
      "Skin that feels silky for days",
    ],
    duration: 45,
    price: 18000,
    image: "/images/services/body-scrub.jpg",
    video: "/media/services/body-scrub.mp4",
    featured: false,
  },
  {
    slug: "pedicure",
    name: "Pedicure",
    summary: "Careful, unhurried foot care from soak to polish.",
    description:
      "Treat your feet to a relaxing soak, careful nail shaping and cuticle care, gentle smoothing of rough skin, and a soothing foot massage, finished with the polish of your choice. A simple pleasure that leaves you walking a little lighter.",
    benefits: [
      "Soft, smooth, well-cared-for feet",
      "Neat, tidy nails with a polished finish",
      "A relaxing foot and calf massage",
    ],
    expect: [
      "A warm foot soak to soften skin and nails",
      "Shaping, cuticle care and smoothing, done gently",
      "A short massage and your choice of polish",
    ],
    duration: 45,
    price: 10000,
    image: "/images/services/pedicure.jpg",
    video: "/media/services/pedicure.mp4",
    featured: false,
  },
  {
    slug: "manicure",
    name: "Manicure",
    summary: "Neat, healthy nails and soft hands, beautifully finished.",
    description:
      "A thorough hand treatment that includes nail shaping, cuticle care and a moisturising hand massage, finished with polish in the colour you love. Quick enough for a lunch break and polished enough for any occasion.",
    benefits: [
      "Neat, shaped nails with healthy-looking cuticles",
      "Soft, moisturised hands",
      "A polished finish in your choice of colour",
    ],
    expect: [
      "Nail shaping and gentle cuticle care",
      "A relaxing hand massage with moisturiser",
      "Polish applied carefully and left to set",
    ],
    duration: 30,
    price: 8000,
    image: "/images/services/manicure.jpg",
    video: "/media/services/manicure.mp4",
    featured: false,
  },
];

// Handy lookup used by the details page: findService("pedicure")
export function findService(slug) {
  return services.find((s) => s.slug === slug);
}
