import express from "express";
import cors from "cors";
import crypto from "crypto";
import db from "./db.js";
import logger from "./logger.js";

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// Login
app.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const [rows] = await db.query(
      "SELECT * FROM users WHERE username = ? AND password = ?",
      [username, password]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const user = rows[0];

    const token = crypto.randomUUID();

    await db.query("UPDATE users SET token = ? WHERE id = ?", [
      token,
      user.id,
    ]);

    logger.info({
      timestamp: new Date().toISOString(),
      userId: user.id,
      action: "LOGIN",
      ip: req.ip,
    });

    res.json({ token });
  } catch (err) {
    logger.error({ error: err.message });
    res.status(500).json({ error: "Internal server error" });
  }
});

// Auth middleware
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"];

    if (!authHeader) {
      return res.status(401).json({ error: "No token" });
    }

    const token = authHeader.split(" ")[1];

    const [rows] = await db.query(
      "SELECT * FROM users WHERE token = ?",
      [token]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: "Invalid token" });
    }

    req.user = rows[0];
    next();
  } catch (err) {
    logger.error({ error: err.message });
    res.status(500).json({ error: "Internal server error" });
  }
};

// Protected route
app.get("/profile", authMiddleware, (req, res) => {
  res.json({
    id: req.user.id,
    username: req.user.username,
  });
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});