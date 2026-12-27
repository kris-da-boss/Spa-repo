import { useEffect, useState } from "react";
import {
  LuMail,
  LuLoader,
  LuCircleCheck,
  LuCircleAlert,
  LuTriangleAlert,
  LuSend,
} from "react-icons/lu";
import { useAdminAuth } from "../../context/AdminAuthContext.jsx";
import Button from "../Button.jsx";

// "3 minutes ago"
function timeAgo(iso) {
  const seconds = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  return `${Math.round(hours / 24)} days ago`;
}

function Row({ ok, label, children }) {
  return (
    <li className="flex items-start gap-3 py-3">
      {ok ? (
        <LuCircleCheck className="mt-0.5 shrink-0 text-green-700" size={20} />
      ) : (
        <LuCircleAlert className="mt-0.5 shrink-0 text-amber-600" size={20} />
      )}
      <span className="min-w-0">
        <span className="block font-semibold">{label}</span>
        <span className="block break-words text-sm">{children}</span>
      </span>
    </li>
  );
}

// Shows whether emails and reminders are set up, and can send a test email.
function EmailPanel() {
  const { api } = useAdminAuth();
  const [state, setState] = useState({ status: "loading", info: null });
  const [attempt, setAttempt] = useState(0);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null); // { type: "ok" | "error", text }

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, status: "loading" }));

    api
      .get("/api/admin/email/status")
      .then((info) => {
        if (!cancelled) setState({ status: "ready", info });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error", info: null });
      });

    return () => {
      cancelled = true;
    };
  }, [api, attempt]);

  const sendTest = async () => {
    setSending(true);
    setResult(null);
    try {
      const res = await api.post("/api/admin/email/test");
      setResult({ type: "ok", text: `Sent to ${res.to}. Check your inbox (and the spam folder).` });
    } catch (err) {
      setResult({
        type: "error",
        text: err.status === 429 || err.status === 502 || err.status === 503 ? err.message : "Something went wrong. Please try again.",
      });
    } finally {
      setSending(false);
    }
  };

  const { status, info } = state;
  const last = info?.lastReminderRun;

  return (
    <section className="rounded-2xl border border-gold/30 bg-warm-white p-5 md:p-6">
      <h2 className="flex items-center gap-2 font-display text-2xl font-semibold">
        <LuMail size={22} className="text-sage-dark" />
        Emails and reminders
      </h2>
      <p className="mt-1 text-sm">
        Customers get a confirmation, and a reminder the day before and a few hours before. You get an alert for each new booking.
      </p>

      {status === "loading" && (
        <p className="mt-4 flex items-center gap-2">
          <LuLoader className="animate-spin text-sage-dark" size={18} />
          Checking...
        </p>
      )}

      {status === "error" && (
        <p role="alert" className="mt-4 flex items-center gap-2 text-red-800">
          <LuTriangleAlert size={18} />
          Couldn't check the email settings.{" "}
          <button type="button" onClick={() => setAttempt((n) => n + 1)} className="font-semibold underline">
            Try again
          </button>
        </p>
      )}

      {info && (
        <>
          <ul className="mt-3 divide-y divide-gold/20">
            <Row ok={info.enabled} label="Email service">
              {info.enabled
                ? `Ready. Emails are sent from ${info.fromAddress}.`
                : "Not set up yet. Add the Brevo settings on Render (BREVO_API_KEY and EMAIL_FROM_ADDRESS)."}
            </Row>
            <Row ok label="New booking alerts">
              Sent to {info.notifyTo}.
            </Row>
            <Row ok={info.timerConfigured} label="Reminder timer">
              {info.timerConfigured
                ? "The secret is set. Make sure an outside timer calls your server every 5 to 10 minutes."
                : "Not set up yet. Add CRON_SECRET on Render, then set up the timer on cron-job.org."}
            </Row>
            <Row ok={Boolean(last)} label="Last reminder check">
              {last
                ? `${timeAgo(last.at)} (${last.source}): ${last.sent} sent, ${last.skipped} skipped${last.failed ? `, ${last.failed} failed` : ""}.`
                : "No check since the server last started. This updates once the timer runs."}
            </Row>
            <Row ok label="Short reminder">
              {info.shortReminder ? "On: a second reminder a few hours before." : "Off: only the day-before reminder is sent."}
            </Row>
          </ul>

          {result && (
            <p
              role={result.type === "error" ? "alert" : "status"}
              className={`mt-3 flex items-start gap-2 rounded-xl p-3 font-medium ${
                result.type === "error" ? "bg-red-50 text-red-800" : "bg-green-50 text-green-900"
              }`}
            >
              {result.type === "error" ? (
                <LuTriangleAlert className="mt-0.5 shrink-0" size={18} />
              ) : (
                <LuCircleCheck className="mt-0.5 shrink-0" size={18} />
              )}
              {result.text}
            </p>
          )}

          <Button variant="outline" className="mt-4 gap-2 !px-5 !py-2" onClick={sendTest} disabled={sending || !info.enabled}>
            {sending ? <LuLoader className="animate-spin" size={16} /> : <LuSend size={16} />}
            Send me a test email
          </Button>
        </>
      )}
    </section>
  );
}

export default EmailPanel;
