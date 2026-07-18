import ffmpeg from "fluent-ffmpeg";
import ffmpegPath from "ffmpeg-static";
import ffprobePath from "ffprobe-static";

ffmpeg.setFfmpegPath(ffmpegPath);
ffmpeg.setFfprobePath(ffprobePath.path);

export function probe(filePath) {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(filePath, (err, data) => {
      if (err) return reject(err);
      const videoStream = data.streams.find((s) => s.codec_type === "video");
      resolve({
        duration: Number(data.format.duration) || 0,
        width: videoStream?.width || 0,
        height: videoStream?.height || 0,
      });
    });
  });
}

export function trimAndCrop(inputPath, outputPath, { trimStart, trimEnd, crop, width, height }) {
  return new Promise((resolve, reject) => {
    const command = ffmpeg(inputPath);

    if (typeof trimStart === "number") command.setStartTime(trimStart);
    if (typeof trimStart === "number" && typeof trimEnd === "number") {
      command.duration(Math.max(trimEnd - trimStart, 0.1));
    }

    const filters = [];
    if (crop) {
      const cropW = Math.round(crop.wPct * width);
      const cropH = Math.round(crop.hPct * height);
      const cropX = Math.round(crop.xPct * width);
      const cropY = Math.round(crop.yPct * height);
      filters.push(`crop=${cropW}:${cropH}:${cropX}:${cropY}`);
    }
    // Phone camera video can be far higher resolution than a sticker GIF
    // ever needs (1080p/4K, vs. TikTok/Twitter's already-compressed
    // downloads) -- capping it here means the GIF step also decodes far
    // fewer pixels, not just this intermediate encode.
    filters.push("scale='min(960,iw)':-2:flags=lanczos");
    command.videoFilters(filters);

    command
      // This mp4 is only an intermediate step feeding the GIF encode below,
      // so a fast preset costs nothing visible while cutting encode time a
      // lot on the low-CPU free hosting tier.
      .outputOptions(["-preset", "veryfast", "-crf", "23"])
      .output(outputPath)
      .on("end", resolve)
      .on("error", reject)
      .run();
  });
}

function runFfmpeg(inputPath, outputPath, outputOptions) {
  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .outputOptions(outputOptions)
      .output(outputPath)
      .on("end", resolve)
      .on("error", reject)
      .run();
  });
}

export async function remuxToMp4(inputPath, outputPath) {
  try {
    // Fast path: just repackage into an mp4 container, no re-encode. Works
    // for the vast majority of phone-camera clips (h264/hevc + aac).
    await runFfmpeg(inputPath, outputPath, ["-c", "copy", "-movflags", "+faststart"]);
  } catch {
    // Some codec/container combos can't be stream-copied into mp4 --
    // fall back to a real (fast-preset) encode.
    await runFfmpeg(inputPath, outputPath, ["-preset", "veryfast", "-crf", "23"]);
  }
}

export function toGif(inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .complexFilter([
        "[0:v] fps=12,scale='min(400,iw)':-2:flags=lanczos,split [a][b]",
        "[a] palettegen [p]",
        "[b][p] paletteuse",
      ])
      .output(outputPath)
      .on("end", resolve)
      .on("error", reject)
      .run();
  });
}
