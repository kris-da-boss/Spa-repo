// A double-booking stress test.
//
// It fires many booking requests AT THE SAME INSTANT and checks that the
// database let exactly ONE through each time. It needs no installs:
// it uses the fetch that comes with Node.
//
// Run it (from the project folder):
//   node server/scripts/race-test.mjs
// Options:
//   --url  https://spa-repo.onrender.com   (the server to test)
//   --date 2027-01-12                       (a specific day to test on)
//
// WARNING: it creates real "pending" bookings named "Race Test".
// Delete them from the appointments collection in Atlas afterwards.

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const BASE = flag("--url", "https://spa-repo.onrender.com").replace(/\/$/, "");

// ---- tiny date helpers (plain calendar maths, no time zones involved) -----
function addDays(key, days) {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return date.toISOString().slice(0, 10);
}
function weekday(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

async function getJson(path) {
  const response = await fetch(`${BASE}${path}`);
  if (!response.ok) throw new Error(`${path} answered ${response.status}`);
  return response.json();
}

// Choose a day 10 days ahead (or later) when the spa is open
async function pickDate() {
  const wanted = flag("--date", null);
  if (wanted) return wanted;

  const settings = await getJson("/api/settings/public");
  let day = addDays(settings.today, 10);
  for (let i = 0; i < 30; i++) {
    const closed = settings.closedWeekdays.includes(weekday(day));
    if (!closed && !settings.blockedDates.includes(day)) return day;
    day = addDays(day, 1);
  }
  throw new Error("Could not find an open day to test on");
}

const request = (serviceSlug, date, time, n) => ({
  serviceSlug,
  date,
  time,
  customer: {
    name: "Race Test",
    email: `race${n}@example.com`,
    // a different number each time, so the "3 bookings per customer" limit is not triggered
    phone: `0803000${String(n).padStart(4, "0")}`,
    notes: "Automated double-booking test",
  },
});

// Send every request at the same moment and collect the answers
async function fireAll(label, bodies) {
  console.log(`\n=== ${label} ===`);
  console.log(`Sending ${bodies.length} requests at the same instant...`);

  const started = Date.now();
  const results = await Promise.all(
    bodies.map(async (body) => {
      try {
        const response = await fetch(`${BASE}/api/appointments`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = await response.json().catch(() => ({}));
        return { body, status: response.status, data };
      } catch (error) {
        return { body, status: "network error", data: { message: error.message } };
      }
    })
  );
  console.log(`All answered in ${Date.now() - started} ms\n`);

  for (const r of results) {
    const what = `${r.body.serviceSlug} at ${r.body.time}`.padEnd(30);
    const outcome =
      r.status === 201
        ? `BOOKED  ${r.data.reference}`
        : r.status === 409
        ? "refused (time taken)"
        : `${r.status} ${r.data.message ?? ""}`;
    console.log(`  ${what} ${outcome}`);
  }

  const created = results.filter((r) => r.status === 201).length;
  const refused = results.filter((r) => r.status === 409).length;
  const other = results.length - created - refused;

  console.log(`\n  booked: ${created}   refused: ${refused}   other: ${other}`);

  if (created === 1 && other === 0) {
    console.log("  PASS: exactly one booking got through.");
    return true;
  }
  if (created === 0 && refused === results.length) {
    console.log(
      "  INCONCLUSIVE: everything was refused, so those times were already taken\n" +
        "  (maybe from an earlier test). Run again with --date <another date>."
    );
    return false;
  }
  if (created > 1) {
    console.log("  FAIL: more than one booking was saved. Tell me immediately!");
    return false;
  }
  console.log("  Something unexpected happened. Send me this output.");
  return false;
}

async function main() {
  console.log(`Testing ${BASE}`);

  // Wake the free server up first, so every request really arrives together
  console.log("Waking the server (the first call can take up to a minute)...");
  await getJson("/api/health");

  const date = await pickDate();
  console.log(`Test day: ${date}`);

  // TEST 1: ten people want the exact same treatment, day and time
  const test1 = await fireAll(
    "TEST 1: ten requests for the same slot",
    Array.from({ length: 10 }, (_, i) => request("pedicure", date, "10:00", i + 1))
  );

  // TEST 2: six DIFFERENT treatments, different start times and lengths, but
  // every one of them overlaps the 14:30 to 14:45 block, so only one can win.
  const test2 = await fireAll(
    "TEST 2: six overlapping bookings of different lengths",
    [
      request("swedish-massage", date, "13:30", 11), // 13:30 to 14:30
      request("pedicure", date, "14:00", 12), // 14:00 to 14:45
      request("facial-treatment", date, "14:00", 13), // 14:00 to 15:00
      request("manicure", date, "14:30", 14), // 14:30 to 15:00
      request("body-scrub", date, "14:30", 15), // 14:30 to 15:15
      request("deep-tissue-massage", date, "14:30", 16), // 14:30 to 15:30
    ]
  );

  console.log(
    `\nRESULT: ${test1 && test2 ? "ALL TESTS PASSED" : "see the notes above"}`
  );
  console.log(
    "Remember to delete the 'Race Test' bookings from Atlas (appointments collection)."
  );
}

main().catch((error) => {
  console.error("\nTest could not run:", error.message);
  process.exit(1);
});
