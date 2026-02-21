import { GoogleGenAI } from "@google/genai";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_API_KEY,
  httpOptions: { apiVersion: "v1alpha" },
});

app.get("/", (req, res) => {
  res.send("Gemini backend running");
});

app.get("/models", async (req, res) => {
  try {
    const models = await ai.models.list();
    res.json(models);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Model list failed" });
  }
});

app.post("/token", async (req, res) => {
  try {
    const expireTime = new Date(Date.now() + 60 * 60 * 1000).toISOString();

    const token = await ai.authTokens.create({
      config: {
        uses: 10,
        expireTime,
        newSessionExpireTime: expireTime,
        liveConnectConstraints: {
          model: "models/gemini-2.5-flash-native-audio-preview-12-2025",
          config: {
            responseModalities: ["AUDIO"],
            systemInstruction: "You are a helpful assistant.",
          },
        },
      },
    });

    res.json(token);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Token creation failed" });
  }
});

app.listen(3000, () => {
  console.log("Server running on http://192.168.178.46:3000");
});
