import { Router } from "express";
import path from "node:path";
import { getSession } from "../lib/sessions.js";

const router = Router();
const ALLOWED_FILES = new Set(["source.mp4", "edited.mp4", "out.gif"]);

router.get("/:id/:file", (req, res) => {
  const session = getSession(req.params.id);
  if (!session) return res.status(404).end();
  if (!ALLOWED_FILES.has(req.params.file)) return res.status(400).end();

  const filePath = path.join(session.dir, req.params.file);
  res.sendFile(filePath, (err) => {
    if (err && !res.headersSent) res.status(404).end();
  });
});

export default router;
