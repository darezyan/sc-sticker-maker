import { Router } from "express";
import path from "node:path";
import { existsSync } from "node:fs";
import { getSession } from "../lib/sessions.js";
import { toGif } from "../lib/ffmpeg.js";

const router = Router();

router.post("/:id", async (req, res) => {
  const session = getSession(req.params.id);
  if (!session) return res.status(404).json({ error: "Session not found or expired" });

  const { source } = req.body;
  const editedPath = path.join(session.dir, "edited.mp4");
  const inputPath =
    source === "edited" && existsSync(editedPath)
      ? editedPath
      : path.join(session.dir, "source.mp4");
  const outputPath = path.join(session.dir, "out.gif");

  try {
    await toGif(inputPath, outputPath);
    res.json({ gifUrl: `/api/media/${session.id}/out.gif` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to convert to GIF" });
  }
});

export default router;
