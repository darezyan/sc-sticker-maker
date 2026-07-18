import express from "express";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";
import fetchRouter from "./routes/fetch.js";
import processRouter from "./routes/process.js";
import gifRouter from "./routes/gif.js";
import mediaRouter from "./routes/media.js";
import sessionRouter from "./routes/session.js";
import uploadRouter from "./routes/upload.js";
import { startCleanupSweeper } from "./lib/sessions.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLIENT_DIST = path.join(__dirname, "..", "..", "client", "dist");

const app = express();
const PORT = process.env.PORT || 5174;

app.use(cors());
app.use(express.json());

app.use("/api/fetch", fetchRouter);
app.use("/api/process", processRouter);
app.use("/api/gif", gifRouter);
app.use("/api/media", mediaRouter);
app.use("/api/session", sessionRouter);
app.use("/api/upload", uploadRouter);

app.use(express.static(CLIENT_DIST));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(400).json({ error: err.message || "Request failed" });
});

startCleanupSweeper();

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
