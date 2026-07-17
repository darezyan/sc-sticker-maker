import { Router } from "express";
import { deleteSession } from "../lib/sessions.js";

const router = Router();

router.delete("/:id", async (req, res) => {
  await deleteSession(req.params.id);
  res.status(204).end();
});

export default router;
