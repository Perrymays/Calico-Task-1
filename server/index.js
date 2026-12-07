const path = require("path");
const express = require("express");
const { sendToSupport } = require("./support");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(
  express.static(path.join(__dirname, "..", "public"), {
    extensions: ["html"],
  }),
);

app.post("/contact", (req, res) => {
  // Honeypot + timing checks (run these first)
  const honeypot = (req.body.website || "").trim();
  const formLoadedAt = Number(req.body.formLoadedAt);
  const elapsedMs = Date.now() - formLoadedAt;

  // Drop bots — return the same success response real users get
  if (honeypot || !formLoadedAt || elapsedMs < 3000) {
    return res.json({ ok: true });
  }

  // Normal validation
  const name = (req.body.name || "").trim();
  const email = (req.body.email || "").trim();
  const message = (req.body.message || "").trim();

  if (!name || !email || !message) {
    return res
      .status(400)
      .json({
        ok: false,
        error: "Please fill in your name, email and message.",
      });
  }

  // Only real submissions reach here
  sendToSupport({ name, email, message });
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Calico Media site running at http://localhost:${PORT}`);
});
