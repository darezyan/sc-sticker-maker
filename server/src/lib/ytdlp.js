import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ffmpegPath from "ffmpeg-static";

const execFileAsync = promisify(execFile);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BINARY_BY_PLATFORM = {
  win32: "yt-dlp.exe",
  darwin: "yt-dlp_macos",
  linux: "yt-dlp",
};
const YTDLP_PATH = path.join(
  __dirname,
  "..",
  "..",
  "bin",
  BINARY_BY_PLATFORM[process.platform] || "yt-dlp"
);

export async function downloadVideo(url, dir) {
  const output = path.join(dir, "source.%(ext)s");

  await execFileAsync(YTDLP_PATH, [
    url,
    "-o",
    output,
    "-f",
    "bestvideo[ext=mp4]+bestaudio[ext=mp4]/best[ext=mp4]/best",
    "--merge-output-format",
    "mp4",
    "--ffmpeg-location",
    ffmpegPath,
    "--no-playlist",
    "--no-check-certificates",
    "--no-warnings",
  ]);

  return path.join(dir, "source.mp4");
}
