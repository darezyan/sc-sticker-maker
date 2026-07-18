import { useRef, useState, useCallback } from "react";
import { mediaUrl } from "../api.js";

const MIN_SIZE = 0.1;
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

export default function VideoEditor({ previewUrl, duration, width, height, onApply, onCancel, busy }) {
  const wrapperRef = useRef(null);
  const videoRef = useRef(null);
  const dragRef = useRef(null);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(duration || 1);
  const [crop, setCrop] = useState({ x: 0, y: 0, w: 1, h: 1 });

  function seekTo(time) {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    video.currentTime = time;
  }

  function handleTrimStartChange(e) {
    const value = Math.min(Number(e.target.value), trimEnd - 0.1);
    setTrimStart(value);
    seekTo(value);
  }

  function handleTrimEndChange(e) {
    const value = Math.max(Number(e.target.value), trimStart + 0.1);
    setTrimEnd(value);
    seekTo(value);
  }

  function handlePreviewTrim() {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = trimStart;
    video.play();
  }

  function handleVideoTimeUpdate() {
    const video = videoRef.current;
    if (video && video.currentTime >= trimEnd) {
      video.pause();
      video.currentTime = trimEnd;
    }
  }

  const getPoint = useCallback((e) => {
    const rect = wrapperRef.current.getBoundingClientRect();
    return {
      x: clamp((e.clientX - rect.left) / rect.width, 0, 1),
      y: clamp((e.clientY - rect.top) / rect.height, 0, 1),
    };
  }, []);

  const onPointerMove = useCallback(
    (e) => {
      if (!dragRef.current) return;
      const point = getPoint(e);
      const { mode, startCrop, start, corner } = dragRef.current;
      const dx = point.x - start.x;
      const dy = point.y - start.y;

      if (mode === "move") {
        const x = clamp(startCrop.x + dx, 0, 1 - startCrop.w);
        const y = clamp(startCrop.y + dy, 0, 1 - startCrop.h);
        setCrop({ ...startCrop, x, y });
        return;
      }

      let { x, y, w, h } = startCrop;

      if (corner.includes("e")) w = clamp(startCrop.w + dx, MIN_SIZE, 1 - startCrop.x);
      if (corner.includes("s")) h = clamp(startCrop.h + dy, MIN_SIZE, 1 - startCrop.y);
      if (corner.includes("w")) {
        const newX = clamp(startCrop.x + dx, 0, startCrop.x + startCrop.w - MIN_SIZE);
        w = startCrop.w + (startCrop.x - newX);
        x = newX;
      }
      if (corner.includes("n")) {
        const newY = clamp(startCrop.y + dy, 0, startCrop.y + startCrop.h - MIN_SIZE);
        h = startCrop.h + (startCrop.y - newY);
        y = newY;
      }

      setCrop({ x, y, w, h });
    },
    [getPoint]
  );

  const onPointerUp = useCallback(() => {
    dragRef.current = null;
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
  }, [onPointerMove]);

  function startMove(e) {
    e.preventDefault();
    e.stopPropagation();
    dragRef.current = { mode: "move", startCrop: crop, start: getPoint(e) };
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  }

  function startResize(e, corner) {
    e.preventDefault();
    e.stopPropagation();
    dragRef.current = { mode: "resize", corner, startCrop: crop, start: getPoint(e) };
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  }

  function handleApply() {
    onApply({
      trimStart,
      trimEnd,
      crop: { xPct: crop.x, yPct: crop.y, wPct: crop.w, hPct: crop.h },
    });
  }

  const safeDuration = duration || 1;
  const trimLeftPct = (trimStart / safeDuration) * 100;
  const trimWidthPct = ((trimEnd - trimStart) / safeDuration) * 100;

  return (
    <div className="panel">
      <div
        className="crop-wrapper"
        style={{ aspectRatio: `${width || 16} / ${height || 9}` }}
        ref={wrapperRef}
      >
        <div className="crop-video-clip">
          <video
            ref={videoRef}
            src={mediaUrl(previewUrl)}
            muted
            playsInline
            className="crop-video"
            onLoadedMetadata={() => seekTo(trimStart)}
            onTimeUpdate={handleVideoTimeUpdate}
          />
        </div>
        <div
          className="crop-box"
          onPointerDown={startMove}
          style={{
            left: `${crop.x * 100}%`,
            top: `${crop.y * 100}%`,
            width: `${crop.w * 100}%`,
            height: `${crop.h * 100}%`,
          }}
        >
          <div className="handle handle-nw" onPointerDown={(e) => startResize(e, "nw")} />
          <div className="handle handle-ne" onPointerDown={(e) => startResize(e, "ne")} />
          <div className="handle handle-sw" onPointerDown={(e) => startResize(e, "sw")} />
          <div className="handle handle-se" onPointerDown={(e) => startResize(e, "se")} />
        </div>
      </div>

      <div className="trim-slider">
        <div
          className="trim-track"
          style={{ left: `${trimLeftPct}%`, width: `${trimWidthPct}%` }}
        />
        <input
          type="range"
          min={0}
          max={safeDuration}
          step={0.1}
          value={trimStart}
          onChange={handleTrimStartChange}
        />
        <input
          type="range"
          min={0}
          max={safeDuration}
          step={0.1}
          value={trimEnd}
          onChange={handleTrimEndChange}
        />
      </div>
      <p className="hint">
        Trim: {trimStart.toFixed(1)}s &ndash; {trimEnd.toFixed(1)}s (
        {(trimEnd - trimStart).toFixed(1)}s). Drag either handle to preview
        that frame, or press Preview to play the trimmed range. Drag the box
        to crop.
      </p>

      <div className="actions">
        <button onClick={handlePreviewTrim} disabled={busy} className="ghost">
          ▶ Preview
        </button>
        <button onClick={handleApply} disabled={busy} className="primary">
          {busy ? "Applying..." : "Apply"}
        </button>
        <button onClick={onCancel} disabled={busy} className="ghost">
          Cancel
        </button>
      </div>
    </div>
  );
}
