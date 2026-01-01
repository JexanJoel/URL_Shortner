import express from "express";
import cors from "cors";
import { nanoid } from "nanoid";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory storage
const urlStore = new Map();

app.post("/shorten", (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: "URL is required" });
  }

  const code = nanoid(7);

  urlStore.set(code, {
    originalUrl: url,
    clicks: 0,
    createdAt: new Date()
  });

  res.json({
    shortUrl: `${process.env.BASE_URL}/${code}`,
    code
  });
});

app.get("/:code", (req, res) => {
  const data = urlStore.get(req.params.code);

  if (!data) {
    return res.status(404).json({ error: "Short URL not found" });
  }

  data.clicks++;
  res.redirect(data.originalUrl);
});

app.get("/stats/:code", (req, res) => {
  const data = urlStore.get(req.params.code);

  if (!data) {
    return res.status(404).json({ error: "Short URL not found" });
  }

  res.json({
    originalUrl: data.originalUrl,
    clicks: data.clicks,
    createdAt: data.createdAt
  });
});

// Health check (RapidAPI likes this)
app.get("/", (req, res) => {
  res.json({ status: "URL Shortener API is running" });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
