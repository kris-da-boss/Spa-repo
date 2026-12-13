// Content for the homepage "spa experience" section.
//
// serviceVideos: moving clips that play by themselves while the visitor scrolls.
//   src / poster: files inside client/public (set src to null for a placeholder)
//   The three clips here are generated colour animations for testing.
//   Replace them with real treatment footage when the owner supplies it.
//
// galleryImages: still photos with a short write-up.
//   Leave src as null to show a placeholder tile.

export const serviceVideos = [
  {
    id: "massage",
    title: "Full Body Massage",
    tagline: "Release the week, head to toe",
    description:
      "Our signature massage uses long, flowing strokes and focused pressure on the places tension gathers most: shoulders, back, neck and legs. Every session begins with a short conversation about how you feel, so we can shape the pressure and pace to your body. Warm oils, soft lighting and quiet music help your mind slow down as your muscles let go.",
    benefits: [
      "Eases muscle tension and stiffness",
      "Promotes deep relaxation and restful sleep",
      "Pressure tailored from gentle to firm",
    ],
    src: "/media/sample-calm.mp4",
    poster: "/media/sample-calm.jpg",
  },
  {
    id: "facial",
    title: "Facial Treatment",
    tagline: "Fresh, nourished and glowing",
    description:
      "A calming facial that begins with a gentle cleanse and exfoliation, followed by a relaxing facial massage, a nourishing mask and a final layer of hydration. We choose products to suit your skin type and your goals, so your skin feels soft, balanced and refreshed when you leave.",
    benefits: [
      "Deep cleansing for clearer-looking skin",
      "Hydration that leaves skin soft and smooth",
      "Products matched to your skin type",
    ],
    src: "/media/sample-glow.mp4",
    poster: "/media/sample-glow.jpg",
  },
  {
    id: "aromatherapy",
    title: "Aromatherapy",
    tagline: "Let scent do the soothing",
    description:
      "Blended essential oils are chosen to match how you feel, whether you need to unwind, recharge or simply breathe more deeply. Combined with slow, soothing massage, aromatherapy turns an ordinary hour into a gentle reset for body and mind.",
    benefits: [
      "Custom oil blends for your mood",
      "Calms a busy mind and eases stress",
      "A peaceful, sensory experience",
    ],
    src: "/media/sample-mist.mp4",
    poster: "/media/sample-mist.jpg",
  },
];

export const galleryImages = [
  {
    id: 1,
    title: "Treatment rooms",
    caption:
      "Private, quiet rooms with warm lighting and fresh linens, prepared before every guest arrives.",
    src: null,
  },
  {
    id: 2,
    title: "Body scrub ritual",
    caption:
      "A gentle exfoliating scrub that leaves skin silky and ready to glow.",
    src: null,
  },
  {
    id: 3,
    title: "Manicure and pedicure",
    caption:
      "Careful, unhurried hand and foot care, finished with a soothing massage.",
    src: null,
  },
  {
    id: 4,
    title: "Reception and lounge",
    caption:
      "A warm welcome, a cup of something calming and a moment to settle in.",
    src: null,
  },
];
