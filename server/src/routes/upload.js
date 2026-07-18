import { Router } from "express";
import multer from "multer";
import path from "node:path";
import { unlink } from "node:fs/promises";
import { createSession } from "../lib/sessions.js";
import { remuxToMp4, probe } from "../lib/ffmpeg.js";

const router = Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    createSession()
      .then((session) => {
        req.uploadSession = session;
        cb(null, session.dir);
      })
      .catch((err) => cb(err));
  },
  filename: (req, file, cb) => {
    cb(null, "upload-original" + path.extname(file.originalname || ""));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 200 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("video/")) {
      return cb(new Error("Only video files are supported"));
    }
    cb(null, true);
  },
});

router.post("/", upload.single("video"), async (req, res, next) => {
  if (!req.file || !req.uploadSession) {
    return res.status(400).json({ error: "No video file received" });
  }

  const session = req.uploadSession;

  try {
    const mp4Path = path.join(session.dir, "source.mp4");
    await remuxToMp4(req.file.path, mp4Path);
    if (req.file.path !== mp4Path) {
      await unlink(req.file.path).catch(() => {});
    }

    const meta = await probe(mp4Path);
    Object.assign(session, meta);

    res.json({
      id: session.id,
      previewUrl: `/api/media/${session.id}/source.mp4`,
      duration: meta.duration,
      width: meta.width,
      height: meta.height,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
