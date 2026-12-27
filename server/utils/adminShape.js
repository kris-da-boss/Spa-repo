import { minutesToTime } from "./time.js";

// How an appointment is shown to the admin. We choose the fields on purpose
// instead of sending the raw database document.
export function toAdminAppointment(a) {
  return {
    id: String(a._id),
    reference: a.reference,
    status: a.status,
    date: a.date,
    time: minutesToTime(a.startMinutes),
    endTime: minutesToTime(a.endMinutes),
    service: {
      slug: a.serviceSnapshot.slug,
      name: a.serviceSnapshot.name,
      duration: a.serviceSnapshot.duration,
      price: a.serviceSnapshot.price,
    },
    customer: {
      name: a.customer.name,
      email: a.customer.email,
      phone: a.customer.phone,
      notes: a.customer.notes,
    },
    createdAt: a.createdAt,
    cancelledAt: a.cancelledAt ?? null,
    cancelledBy: a.cancelledBy ?? null,
    rescheduledAt: a.rescheduledAt ?? null,
    reminders: { h24: a.reminder24SentAt ?? null, h3: a.reminder3SentAt ?? null },
  };
}
