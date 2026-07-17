import { mkdir, chmod, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BIN_DIR = path.join(__dirname, "..", "bin");

const ASSET_BY_PLATFORM = {
  win32: "yt-dlp.exe",
  darwin: "yt-dlp_macos",
  linux: "yt-dlp",
};

async function main() {
  const asset = ASSET_BY_PLATFORM[process.platform];
  if (!asset) {
    throw new Error(`Unsupported platform for yt-dlp download: ${process.platform}`);
  }

  const destPath = path.join(BIN_DIR, asset);
  if (existsSync(destPath)) {
    console.log(`yt-dlp already present at ${destPath}`);
    return;
  }

  await mkdir(BIN_DIR, { recursive: true });

  const url = `https://github.com/yt-dlp/yt-dlp/releases/latest/download/${asset}`;
  console.log(`Downloading yt-dlp from ${url}...`);

  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) {
    throw new Error(`Failed to download yt-dlp: ${res.status} ${res.statusText}`);
  }

  const buffer = Buffer.from(await res.arrayBuffer());
  await writeFile(destPath, buffer);

  if (process.platform !== "win32") {
    await chmod(destPath, 0o755);
  }

  console.log(`yt-dlp downloaded to ${destPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
