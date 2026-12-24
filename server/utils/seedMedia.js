import Media from "../models/Media.js";
import { mediaSeed } from "../data/mediaSeed.js";

// Fills the homepage media the very first time. If anything exists already,
// it does nothing, so the owner's changes are never overwritten.
export async function seedMediaIfEmpty() {
  const count = await Media.countDocuments();
  if (count > 0) {
    console.log(`Homepage media already in database (${count}), skipping seed`);
    return;
  }
  await Media.insertMany(mediaSeed);
  console.log(`Seeded ${mediaSeed.length} homepage media items`);
}
