export function makeEmailJob(type, key, scheduledAt = new Date(), reminderVersion = null) {
  return {
    type,
    key,
    status: "pending",
    scheduledAt,
    attempts: 0,
    reminderVersion,
  };
}

export function reminderSchedule(startsAt) {
  const dueAt = new Date(new Date(startsAt).getTime() - 24 * 60 * 60 * 1000);
  return dueAt > new Date() ? dueAt : new Date();
}
