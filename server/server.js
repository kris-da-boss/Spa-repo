import "dotenv/config"; // loads values from a local .env file (if there is one)
import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 5000;

// ---- CORS: which websites may call this API from a browser --------------------
// CLIENT_URL can hold one address or several separated by commas, e.g.
//   https://serenity-spa.vercel.app,https://www.myspa.com
const allowedOrigins = [
  ...(process.env.CLIENT_URL || "").split(",").map((url) => url.trim()),
  "http://localhost:5173", // the React dev server
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Requests with no origin (like opening the address directly) are fine
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      callback(new Error("Not allowed by CORS"));
    },
  })
);

// ---- Read JSON sent in request bodies (with a small size limit) ------------------
app.use(express.json({ limit: "10kb" }));

// ---- Routes ------------------------------------------------------------------------
app.get("/", (req, res) => {
  res.json({ name: "Serenity Spa API", status: "ok" });
});

// A simple "are you alive?" check. Render and we will use this.
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// ---- Anything else: not found ----------------------------------------------------
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// ---- Errors: log the details privately, tell the visitor as little as possible ----
app.use((err, req, res, next) => {
  console.error(err.message);
  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({ message: "Origin not allowed" });
  }
  res.status(500).json({ message: "Something went wrong" });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
