import express from "express";
import multer from "multer";
import dotenv from "dotenv";
import path from "path";
import fs from "fs/promises";
import os from "os";
import { GoogleGenAI, createUserContent, createPartFromUri } from "@google/genai";
import { v4 as uuidv4 } from "uuid";

dotenv.config();
const app = express();
const port = process.env.PORT || 3000;
app.use(express.json({ limit: "10mb" }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 200 * 1024 * 1024 }
});

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

async function saveTempFile(buffer, filename) {
  const tmpDir = os.tmpdir();
  const tmpFile = path.join(tmpDir, `${Date.now()}-${uuidv4()}-${filename}`);
  await fs.writeFile(tmpFile, buffer);
  return tmpFile;
}

function mimeFromFilename(filename) {
  const ext = path.extname(filename).toLowerCase();
  if ([".jpg", ".jpeg"].includes(ext)) return "image/jpeg";
  if (ext === ".png") return "image/png";
  if (ext === ".gif") return "image/gif";
  if (ext === ".pdf") return "application/pdf";
  if (ext === ".txt") return "text/plain";
  if (ext === ".mp3") return "audio/mpeg";
  if (ext === ".wav") return "audio/wav";
  return "application/octet-stream";
}

app.get("/health", (req, res) => {
  res.json({ status: "ok", model: "gemini-2.5-flash" });
});

app.post("/api/text", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ error: "Missing 'prompt' field" });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt
    });

    res.json({ text: response.text });
  } catch (err) {
    console.error("Error /api/text:", err);
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/file", upload.single("file"), async (req, res) => {
  try {
    const file = req.file;
    const { type = "image", prompt = "" } = req.body;

    if (!file) return res.status(400).json({ error: "Missing uploaded file" });

    const mimeType = mimeFromFilename(file.originalname);
    const tmpPath = await saveTempFile(file.buffer, file.originalname);

    const uploaded = await ai.files.upload({
      file: tmpPath,
      config: { mimeType }
    });

    const contentParts = [
      createPartFromUri(uploaded.uri, uploaded.mimeType || mimeType),
      prompt || `Please analyze this ${type} and provide a summary.`
    ];

    const contents = createUserContent(contentParts);

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents
    });

    await fs.unlink(tmpPath).catch(() => {});
    res.json({ text: response.text });
  } catch (err) {
    console.error("Error /api/file:", err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(port, () => {
  console.log(`🚀 Gemini AI API running on http://localhost:${port}`);
});
