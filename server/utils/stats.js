// Turns the database's grouped counts into one tidy object.
// Input looks like:  [{ _id: "pending", count: 3 }, { _id: "cancelled", count: 1 }]
// Output:            { pending: 3, confirmed: 0, cancelled: 1, completed: 0, total: 4 }
export function buildTotals(groupedRows) {
  const totals = { pending: 0, confirmed: 0, cancelled: 0, completed: 0 };

  for (const row of groupedRows) {
    if (row._id in totals) totals[row._id] = row.count;
  }

  totals.total =
    totals.pending + totals.confirmed + totals.cancelled + totals.completed;
  return totals;
}
