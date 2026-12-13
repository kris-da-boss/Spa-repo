// The homepage gallery reads from this list.
// type:   "image" or "video"
// src:    path to the file inside client/public (leave null for a placeholder tile)
// poster: (videos only) the picture shown before the video plays
//
// The first video is a generated sample clip so you can test the player.
// Replace the null entries with real photos and videos when the owner supplies them.
export const media = [
  {
    id: 1,
    type: "video",
    title: "Massage treatment",
    caption: "A short preview of a relaxing session",
    src: "/media/sample-calm.mp4",
    poster: "/media/sample-calm.jpg",
  },
  {
    id: 2,
    type: "image",
    title: "Treatment room",
    caption: "Calm, clean and ready for you",
    src: null,
  },
  {
    id: 3,
    type: "video",
    title: "Facial care",
    caption: "Gentle skin care, step by step",
    src: null,
    poster: null,
  },
  {
    id: 4,
    type: "image",
    title: "Aromatherapy corner",
    caption: "Soothing scents and soft lighting",
    src: null,
  },
  {
    id: 5,
    type: "video",
    title: "Behind the scenes",
    caption: "Preparing the room for your visit",
    src: null,
    poster: null,
  },
  {
    id: 6,
    type: "image",
    title: "Reception and lounge",
    caption: "A warm welcome from the moment you arrive",
    src: null,
  },
];
