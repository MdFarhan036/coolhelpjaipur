require("dotenv").config();
const path = require("path");
const fs = require("fs");
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const db = require("./config/db");
const { requireAuth } = require("./middleware/auth");
const errorHandler = require("./middleware/error");

const app = express();
const port = Number(process.env.PORT || 8000);
const adminDir = path.join(__dirname, "..", "admin");
const uploadDir = path.resolve(process.env.UPLOAD_DIR || "uploads");
fs.mkdirSync(uploadDir, { recursive:true });

app.set("trust proxy", 1);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: (process.env.APP_ORIGIN || `http://localhost:${port}`).split(",").map(x=>x.trim()),
  credentials: true
}));
app.use(express.json({ limit:"1mb" }));
app.use(express.urlencoded({ extended:false, limit:"1mb" }));
app.use(cookieParser());
app.use("/uploads", express.static(uploadDir, { fallthrough:false, index:false }));
app.use("/admin-assets", express.static(path.join(__dirname, "..", "assets"), { fallthrough:false, index:false }));

app.get("/api/health", async (req,res) => {
  try { await db.query("SELECT 1"); res.json({ status:"ok", database:"connected" }); }
  catch { res.status(503).json({ status:"error", database:"unavailable" }); }
});

app.use("/api/auth", require("./routes/auth"));
app.use("/api/public", require("./routes/public"));

const adminApiLimiter = rateLimit({ windowMs:15*60*1000, limit:600, standardHeaders:"draft-7", legacyHeaders:false });
app.use("/api", adminApiLimiter);
app.use("/api/dashboard", requireAuth, require("./routes/dashboard"));
app.use("/api/enquiries", requireAuth, require("./routes/enquiries"));
app.use("/api/content", requireAuth, require("./routes/content"));
app.use("/api/reviews", requireAuth, require("./routes/reviews"));
app.use("/api/settings", requireAuth, require("./routes/settings"));
app.use("/api/media", requireAuth, require("./routes/media"));
app.use("/api/users", requireAuth, require("./routes/users"));

app.use("/admin", express.static(adminDir, { index:"index.html" }));
app.get("/", (req,res) => res.redirect("/admin/"));
app.use(errorHandler);

app.listen(port, () => console.log(`Cool Help Admin API running at http://localhost:${port}`));
