import express from "express";
import cors from "cors";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import { nanoid } from "nanoid";
import { db, nextTicketNumber } from "./db.js";
import { classifyWithAI } from "./classify.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({ limit: "5mb" }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, "uploads")),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || ".jpg";
    cb(null, `${nanoid(10)}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Only image uploads are allowed"));
  },
});

function issueRow(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    categoryId: row.category_id,
    department: row.department,
    priority: row.priority,
    suggestedAction: row.suggested_action,
    status: row.status,
    lat: row.lat,
    lng: row.lng,
    address: row.address,
    photoUrl: row.photo_path ? `/uploads/${row.photo_path}` : null,
    reporterName: row.reporter_name,
    affectedCount: row.affected_count,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// ---- Create issue ----
app.post("/api/issues", upload.single("photo"), async (req, res) => {
  try {
    const { description, title, lat, lng, address, reporterName, clientId } = req.body;
    if (!description || description.trim().length < 5) {
      return res.status(400).json({ error: "Please describe the issue in a bit more detail." });
    }

    const analysis = await classifyWithAI(description, title);
    const ticketId = `FL-${nextTicketNumber()}`;
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO issues
       (id, title, description, category, category_id, department, priority, suggested_action,
        status, lat, lng, address, photo_path, reporter_name, reporter_client_id, affected_count, created_at, updated_at)
       VALUES (@id, @title, @description, @category, @categoryId, @department, @priority, @suggestedAction,
        'open', @lat, @lng, @address, @photoPath, @reporterName, @clientId, 1, @now, @now)`
    ).run({
      id: ticketId,
      title: analysis.title,
      description: description.trim(),
      category: analysis.category,
      categoryId: analysis.categoryId,
      department: analysis.department,
      priority: analysis.priority,
      suggestedAction: analysis.suggestedAction,
      lat: lat ? parseFloat(lat) : null,
      lng: lng ? parseFloat(lng) : null,
      address: address || null,
      photoPath: req.file ? req.file.filename : null,
      reporterName: reporterName || "Anonymous",
      clientId: clientId || null,
      now,
    });

    if (clientId) {
      db.prepare(
        "INSERT OR IGNORE INTO affected_votes (issue_id, client_id, created_at) VALUES (?, ?, ?)"
      ).run(ticketId, clientId, now);
    }

    db.prepare(
      "INSERT INTO status_history (issue_id, status, note, created_at) VALUES (?, 'open', 'Report submitted', ?)"
    ).run(ticketId, now);

    const row = db.prepare("SELECT * FROM issues WHERE id = ?").get(ticketId);
    res.status(201).json({ issue: issueRow(row), analysis });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong while creating the report." });
  }
});

// ---- List issues (with optional filters) ----
app.get("/api/issues", (req, res) => {
  const { status, category, priority, clientId } = req.query;
  let query = "SELECT * FROM issues WHERE 1=1";
  const params = [];

  if (status && status !== "all") {
    query += " AND status = ?";
    params.push(status);
  }
  if (category && category !== "all") {
    query += " AND category_id = ?";
    params.push(category);
  }
  if (priority && priority !== "all") {
    query += " AND priority = ?";
    params.push(priority);
  }
  if (clientId) {
    query += " AND reporter_client_id = ?";
    params.push(clientId);
  }
  query += " ORDER BY created_at DESC";

  const rows = db.prepare(query).all(...params);
  res.json({ issues: rows.map(issueRow) });
});

// ---- Get single issue ----
app.get("/api/issues/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM issues WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Issue not found" });
  const history = db
    .prepare("SELECT status, note, created_at FROM status_history WHERE issue_id = ? ORDER BY created_at ASC")
    .all(req.params.id);
  res.json({ issue: issueRow(row), history });
});

// ---- Update status (authority) ----
app.patch("/api/issues/:id/status", (req, res) => {
  const { status, note } = req.body;
  const valid = ["open", "in_progress", "resolved"];
  if (!valid.includes(status)) return res.status(400).json({ error: "Invalid status" });

  const now = new Date().toISOString();
  const result = db
    .prepare("UPDATE issues SET status = ?, updated_at = ? WHERE id = ?")
    .run(status, now, req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: "Issue not found" });

  db.prepare(
    "INSERT INTO status_history (issue_id, status, note, created_at) VALUES (?, ?, ?, ?)"
  ).run(req.params.id, status, note || null, now);

  const row = db.prepare("SELECT * FROM issues WHERE id = ?").get(req.params.id);
  res.json({ issue: issueRow(row) });
});

// ---- "I'm affected too" ----
app.post("/api/issues/:id/affected", (req, res) => {
  const { clientId } = req.body;
  if (!clientId) return res.status(400).json({ error: "Missing clientId" });

  const now = new Date().toISOString();
  const info = db
    .prepare("INSERT OR IGNORE INTO affected_votes (issue_id, client_id, created_at) VALUES (?, ?, ?)")
    .run(req.params.id, clientId, now);

  if (info.changes > 0) {
    db.prepare("UPDATE issues SET affected_count = affected_count + 1 WHERE id = ?").run(req.params.id);
  }

  const row = db.prepare("SELECT * FROM issues WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Issue not found" });
  res.json({ issue: issueRow(row), alreadyVoted: info.changes === 0 });
});

// ---- Stats ----
app.get("/api/stats", (req, res) => {
  const total = db.prepare("SELECT COUNT(*) c FROM issues").get().c;
  const open = db.prepare("SELECT COUNT(*) c FROM issues WHERE status = 'open'").get().c;
  const inProgress = db.prepare("SELECT COUNT(*) c FROM issues WHERE status = 'in_progress'").get().c;
  const resolved = db.prepare("SELECT COUNT(*) c FROM issues WHERE status = 'resolved'").get().c;
  const byCategory = db
    .prepare("SELECT category, COUNT(*) c FROM issues GROUP BY category ORDER BY c DESC")
    .all();
  res.json({ total, open, inProgress, resolved, byCategory });
});

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`CivicPulse API running on http://localhost:${PORT}`);
});
