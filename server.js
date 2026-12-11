require("dotenv").config();
const express = require("express");
const session = require("express-session");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const API_BASE = "https://api.pr.social/api/v1";

app.set("trust proxy", 1);
app.use(express.json({ limit: "100kb" }));
app.use(session({
  name: "prsw.sid",
  secret: process.env.SESSION_SECRET || "local-development-only-change-me",
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: 8 * 60 * 60 * 1000
  }
}));

function requireConfig(req, res, next) {
  if (!process.env.PR_SOCIAL_API_KEY || !process.env.DASHBOARD_PASSWORD) {
    return res.status(503).json({ error: "সার্ভারের Environment Variables সেট করা হয়নি।" });
  }
  next();
}
function requireLogin(req, res, next) {
  if (!req.session.loggedIn) return res.status(401).json({ error: "আগে Dashboard Password দিয়ে লগইন করুন।" });
  next();
}
async function prRequest(endpoint, method = "GET", body = undefined, params = {}) {
  const url = new URL(API_BASE + endpoint);
  url.searchParams.set("api_token", process.env.PR_SOCIAL_API_KEY);
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") url.searchParams.set(k, String(v));
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || `PR.SOCIAL API HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  if (data && data.error) {
    const error = new Error(data.error);
    error.status = 400;
    error.details = data;
    throw error;
  }
  return data;
}
function apiError(res, err) {
  res.status(err.status || 502).json({
    error: err.message || "PR.SOCIAL API-তে সমস্যা হয়েছে",
    details: err.details || undefined
  });
}

app.post("/api/login", requireConfig, (req, res) => {
  const password = String(req.body?.password || "");
  if (password !== process.env.DASHBOARD_PASSWORD) {
    return res.status(401).json({ error: "Password সঠিক নয়।" });
  }
  req.session.loggedIn = true;
  res.json({ ok: true });
});
app.post("/api/logout", (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});
app.get("/api/session", (req, res) => res.json({ loggedIn: !!req.session.loggedIn }));

app.get("/api/health", requireConfig, requireLogin, async (req, res) => {
  try {
    const [health, services] = await Promise.all([
      fetch(API_BASE + "/health").then(r => r.json()),
      prRequest("/services")
    ]);
    res.json({ health, services: services.services || [] });
  } catch (e) { apiError(res, e); }
});
app.get("/api/services", requireConfig, requireLogin, async (req, res) => {
  try { res.json(await prRequest("/services")); } catch (e) { apiError(res, e); }
});
app.get("/api/accounts", requireConfig, requireLogin, async (req, res) => {
  try {
    const params = { page: req.query.page || 1, limit: 100 };
    if (req.query.platform) params.platform = req.query.platform;
    res.json(await prRequest("/accounts", "GET", undefined, params));
  } catch (e) { apiError(res, e); }
});
app.post("/api/accounts/add", requireConfig, requireLogin, async (req, res) => {
  try {
    const platform = String(req.body?.platform || "").trim().toLowerCase();
    const usernames = Array.isArray(req.body?.usernames) ? req.body.usernames : [];
    if (!platform || !usernames.length) return res.status(400).json({ error: "Platform এবং অন্তত একটি username দিন।" });
    if (usernames.length > 1000) return res.status(400).json({ error: "একবারে সর্বোচ্চ 1000 username দেওয়া যাবে।" });
    res.json(await prRequest("/accounts/add", "POST", { platform, usernames }));
  } catch (e) { apiError(res, e); }
});
app.post("/api/orders/take", requireConfig, requireLogin, async (req, res) => {
  try {
    const service_id = Number(req.body?.service_id);
    const count = Math.min(20, Math.max(1, Number(req.body?.count) || 1));
    if (!Number.isInteger(service_id) || service_id <= 0) return res.status(400).json({ error: "সঠিক Service ID বাছাই করুন।" });
    res.json(await prRequest("/getOrders", "POST", { service_id, count }));
  } catch (e) { apiError(res, e); }
});
app.post("/api/orders/report", requireConfig, requireLogin, async (req, res) => {
  try {
    const reports = Array.isArray(req.body?.reports) ? req.body.reports : [];
    if (!reports.length || reports.length > 500) return res.status(400).json({ error: "Report list সঠিক নয়।" });
    // Only accept exact order/account pairs that the user explicitly marked completed in the dashboard.
    const safe = reports.map(x => ({ order_id: Number(x.order_id), account: String(x.account || "").trim() }));
    if (safe.some(x => !Number.isInteger(x.order_id) || x.order_id <= 0 || !x.account)) {
      return res.status(400).json({ error: "একটি বা একাধিক order তথ্য ভুল।" });
    }
    res.json(await prRequest("/report", "POST", { reports: safe }));
  } catch (e) { apiError(res, e); }
});

app.use(express.static(path.join(__dirname, "public")));
app.get("*", (req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

app.listen(PORT, () => console.log(`PR.SOCIAL Worker dashboard running on ${PORT}`));
