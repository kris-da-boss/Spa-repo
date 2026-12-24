// The starting homepage content, copied into the database the first time
// the server starts (only if the media collection is empty). After that the
// owner edits it from the admin dashboard.

export const mediaSeed = [
  {
    "kind": "feature",
    "title": "Hot Stone Massage",
    "tagline": "Warmth that melts tension away",
    "description": "Smooth, heated stones are placed along the back and glided over the muscles with warm oil, carrying deep, steady heat into the places tension gathers most. Combined with slow, flowing massage strokes, the warmth helps tight muscles soften and your mind slow down. Every session begins with a short conversation, so we can adjust the heat and pressure to what feels right for you.",
    "benefits": [
      "Deep warmth that eases muscle tension",
      "Promotes deep relaxation and restful sleep",
      "Heat and pressure tailored to your comfort"
    ],
    "video": "/media/hot-stone.mp4",
    "poster": "/media/hot-stone.jpg",
    "image": null,
    "active": true,
    "sortOrder": 1
  },
  {
    "kind": "feature",
    "title": "Facial Treatment",
    "tagline": "Fresh, nourished and glowing",
    "description": "A calming facial that begins with warm steam and a gentle cleanse, followed by a relaxing facial massage, targeted skin care and a final layer of hydration. Your therapist chooses products and techniques to suit your skin type and your goals, so your skin feels soft, balanced and refreshed when you leave.",
    "benefits": [
      "Steam and deep cleansing for fresher-looking skin",
      "Relaxing facial massage that releases tension",
      "Products and techniques matched to your skin"
    ],
    "video": "/media/facial-care.mp4",
    "poster": "/media/facial-care.jpg",
    "image": null,
    "active": true,
    "sortOrder": 2
  },
  {
    "kind": "feature",
    "title": "Relaxation Ritual",
    "tagline": "Slow down and let go",
    "description": "Sometimes the most healing part of a visit is simply stopping. Settle into a soft robe, rest cool, soothing pads over your eyes and let the quiet do its work. Our relaxation ritual gives your mind permission to switch off, so you leave feeling calm, clear and genuinely refreshed.",
    "benefits": [
      "Cooling eye care that eases tired eyes",
      "A quiet pause away from a busy day",
      "Pairs beautifully with any treatment"
    ],
    "video": "/media/relaxation-ritual.mp4",
    "poster": "/media/relaxation-ritual.jpg",
    "image": null,
    "active": true,
    "sortOrder": 3
  },
  {
    "kind": "gallery",
    "title": "Steam and skin preparation",
    "description": "Warm steam softens and prepares your skin so every product works at its best.",
    "benefits": [],
    "image": "/images/gallery/steam-prep.jpg",
    "active": true,
    "sortOrder": 1
  },
  {
    "kind": "gallery",
    "title": "Gentle facial massage",
    "description": "Slow, careful massage that releases tension in the jaw, cheeks and neck.",
    "benefits": [],
    "image": "/images/gallery/facial-massage.jpg",
    "active": true,
    "sortOrder": 2
  },
  {
    "kind": "gallery",
    "title": "Advanced skin care",
    "description": "Precise, professional treatments for smoother, fresher-looking skin.",
    "benefits": [],
    "image": "/images/gallery/skin-care.jpg",
    "active": true,
    "sortOrder": 3
  },
  {
    "kind": "gallery",
    "title": "Calming eye treatment",
    "description": "Cool, soothing eye pads and a quiet moment to let go of the day.",
    "benefits": [],
    "image": "/images/gallery/calming-eyes.jpg",
    "active": true,
    "sortOrder": 4
  }
];
