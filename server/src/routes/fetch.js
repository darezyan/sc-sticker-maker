import { Router } from "express";
import path from "node:path";
import { createSession } from "../lib/sessions.js";
import { downloadVideo } from "../lib/ytdlp.js";
import { probe } from "../lib/ffmpeg.js";

const router = Router();

router.post("/", async (req, res) => {
  const { url } = req.body;
  if (!url || typeof url !== "string") {
    return res.status(400).json({ error: "Missing url" });
  }

  const session = await createSession();

  try {
    await downloadVideo(url, session.dir);
    const meta = await probe(path.join(session.dir, "source.mp4"));
    Object.assign(session, meta);

    res.json({
      id: session.id,
      previewUrl: `/api/media/${session.id}/source.mp4`,
      duration: meta.duration,
      width: meta.width,
      height: meta.height,
    });
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: "Failed to fetch video from that link" });
  }
});

export default router;
