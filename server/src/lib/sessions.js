import { mkdir, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { nanoid } from "nanoid";

const ROOT = path.join(os.tmpdir(), "sc-sticker");
const MAX_AGE_MS = 20 * 60 * 1000;
const SWEEP_INTERVAL_MS = 5 * 60 * 1000;

const sessions = new Map();

export async function createSession() {
  const id = nanoid(10);
  const dir = path.join(ROOT, id);
  await mkdir(dir, { recursive: true });
  const session = { id, dir, createdAt: Date.now() };
  sessions.set(id, session);
  return session;
}

export function getSession(id) {
  return sessions.get(id);
}

export async function deleteSession(id) {
  const session = sessions.get(id);
  if (!session) return;
  sessions.delete(id);
  await rm(session.dir, { recursive: true, force: true });
}

async function sweep() {
  const now = Date.now();
  for (const [id, session] of sessions) {
    if (now - session.createdAt > MAX_AGE_MS) {
      await deleteSession(id);
    }
  }
}

export function startCleanupSweeper() {
  const interval = setInterval(sweep, SWEEP_INTERVAL_MS);
  interval.unref();
  return interval;
}
