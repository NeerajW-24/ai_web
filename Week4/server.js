// server.js — DO NOT EDIT
// Runs the Express server, serves the public/ folder, and talks to the Gemini API.

require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 8080;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

app.use(express.json());
app.use(express.static(path.join(__dirname)));

// POST /api/ai  { prompt: string }  ->  { reply: string }
app.post("/api/ai", async (req, res) => {
  const prompt = (req.body && req.body.prompt) || "";

  if (!prompt.trim()) {
    return res.status(400).json({ error: "Missing prompt." });
  }

  if (!GEMINI_API_KEY) {
    return res.status(500).json({
      error:
        "GEMINI_API_KEY is missing. Copy .env.example to .env and add your key from https://aistudio.google.com/",
    });
  }

  try {
    const response = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }],
          },
        ],
      }),
    });

    let data;
    try {
      data = await response.json();
    } catch (e) {
      const text = await response.text();
      console.error("Gemini returned invalid JSON:", text);
      return res.status(502).json({ error: "Gemini API returned invalid response. Please try again." });
    }

    if (!response.ok) {
      const message = (data && data.error && data.error.message) || "Gemini API request failed.";
      return res.status(response.status).json({ error: message });
    }

    const reply =
      data &&
      data.candidates &&
      data.candidates[0] &&
      data.candidates[0].content &&
      data.candidates[0].content.parts &&
      data.candidates[0].content.parts[0] &&
      data.candidates[0].content.parts[0].text;

    if (!reply) {
      return res.status(502).json({ error: "The AI did not return a response. Please try again." });
    }

    res.json({ reply: reply.trim() });
  } catch (err) {
    console.error("Gemini request error:", err);
    res.status(500).json({ error: "Something went wrong talking to the AI. Please try again." });
  }
});

app.listen(PORT, () => {
  console.log(`Finance Tracker running at http://localhost:${PORT}`);
  if (!GEMINI_API_KEY) {
    console.warn(
      "⚠️  No GEMINI_API_KEY found. Copy .env.example to .env and paste your key to enable AI features."
    );
  }
});
