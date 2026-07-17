import { useState, useEffect } from "react";
import { mediaUrl } from "../api.js";

export default function GifResult({ gifUrl, onStartOver }) {
  const [blobUrl, setBlobUrl] = useState(null);
  const absoluteGifUrl = mediaUrl(gifUrl);

  // Pre-fetch the GIF as soon as it's ready so Download can fire its click
  // synchronously (iOS Safari silently ignores `a.click()` on a blob URL
  // unless it happens inside the same synchronous gesture handler).
  useEffect(() => {
    let cancelled = false;
    let objectUrl = null;

    fetch(absoluteGifUrl)
      .then((res) => res.blob())
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setBlobUrl(objectUrl);
      })
      .catch((err) => console.error(err));

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [absoluteGifUrl]);

  function handleDownload() {
    if (!blobUrl) return;
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = "sticker.gif";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  return (
    <div className="panel">
      <img className="gif" src={absoluteGifUrl} alt="Generated GIF sticker" />
      <div className="actions">
        <button onClick={handleDownload} className="primary" disabled={!blobUrl}>
          {blobUrl ? "Download" : "Preparing..."}
        </button>
        <button onClick={onStartOver} className="ghost">
          Start over
        </button>
      </div>
      <p className="hint">
        Downloaded, you can view it, then long-press the GIF and Copy, or
        share it straight into Snapchat.
      </p>
    </div>
  );
}
