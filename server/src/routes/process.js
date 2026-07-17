import { Router } from "express";
import path from "node:path";
import { getSession } from "../lib/sessions.js";
import { trimAndCrop } from "../lib/ffmpeg.js";

const router = Router();

router.post("/:id", async (req, res) => {
  const session = getSession(req.params.id);
  if (!session) return res.status(404).json({ error: "Session not found or expired" });

  const { trimStart, trimEnd, crop } = req.body;
  const inputPath = path.join(session.dir, "source.mp4");
  const outputPath = path.join(session.dir, "edited.mp4");

  try {
    await trimAndCrop(inputPath, outputPath, {
      trimStart,
      trimEnd,
      crop,
      width: session.width,
      height: session.height,
    });
    res.json({ previewUrl: `/api/media/${session.id}/edited.mp4` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to process video" });
  }
});

export default router;
