// Helpers for pictures and videos stored on Cloudinary.
// Cloudinary can resize and compress a file just by changing its web address,
// so the files we store are small and quick on phones.

// Put a "recipe" (like f_auto,q_auto,w_1200) into a Cloudinary address
function withRecipe(url, type, recipe) {
  const marker = `/${type}/upload/`;
  if (!url.includes(marker)) return url; // not a Cloudinary upload address
  const [start, end] = url.split(marker);
  return `${start}${marker}${recipe}/${end}`;
}

// A photo: best format for the visitor's phone (f_auto), smart compression
// (q_auto), and never wider than 1200 pixels (w_1200,c_limit).
export function optimizeImageUrl(url) {
  return withRecipe(url, "image", "f_auto,q_auto,w_1200,c_limit");
}

// A video: best format and compression, and never wider than 960 pixels.
export function optimizeVideoUrl(url) {
  return withRecipe(url, "video", "f_auto,q_auto,w_960,c_limit");
}

// The cover picture for a video: one frame, 1 second in, saved as a JPG.
// (Cloudinary makes it when asked for the same address ending in .jpg)
export function posterFromVideoUrl(url) {
  return withRecipe(url, "video", "so_1,w_960,c_limit,q_auto").replace(/\.[a-z0-9]+$/i, ".jpg");
}
