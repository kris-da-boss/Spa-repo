import Service from "../models/Service.js";
import { seedServices } from "../data/services.seed.js";

// If the database has no services at all, add the starting list.
// If it already has some, do nothing, so we never overwrite the owner's changes.
export async function seedServicesIfEmpty() {
  const count = await Service.countDocuments();
  if (count > 0) return;

  const docs = seedServices.map((service, index) => ({
    ...service,
    sortOrder: index, // keep the order they were written in
  }));

  await Service.insertMany(docs);
  console.log(`Added ${docs.length} starting services to the database`);
}
