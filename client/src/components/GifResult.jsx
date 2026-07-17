import { useState } from "react";
import { mediaUrl } from "../api.js";

export default function GifResult({ gifUrl, onStartOver }) {
  const [copyStatus, setCopyStatus] = useState(null);
  const [downloadStatus, setDownloadStatus] = useState(null);
  const absoluteGifUrl = mediaUrl(gifUrl);

  async function handleCopy() {
    setCopyStatus("copying");
    try {
      const res = await fetch(absoluteGifUrl);
      const blob = await res.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ [blob.type]: blob }),
      ]);
      setCopyStatus("copied");
    } catch (err) {
      console.error(err);
      setCopyStatus("failed");
    }
  }

  async function handleDownload() {
    setDownloadStatus("downloading");
    try {
      const res = await fetch(absoluteGifUrl);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = "sticker.gif";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
      setDownloadStatus(null);
    } catch (err) {
      console.error(err);
      setDownloadStatus("failed");
    }
  }

  return (
    <div className="panel">
      <img className="gif" src={absoluteGifUrl} alt="Generated GIF sticker" />
      <div className="actions">
        <button onClick={handleCopy} className="primary">
          {copyStatus === "copying" ? "Copying..." : "Copy GIF"}
        </button>
        <button onClick={handleDownload} className="ghost">
          {downloadStatus === "downloading" ? "Downloading..." : "Download"}
        </button>
        <button onClick={onStartOver} className="ghost">
          Start over
        </button>
      </div>
      {copyStatus === "copied" && (
        <p className="hint">Copied! Paste it straight into Signal.</p>
      )}
      {copyStatus === "failed" && (
        <p className="hint hint-error">
          Your browser blocked copying a GIF to the clipboard. Use Download
          instead, then drag the file into Signal.
        </p>
      )}
      {downloadStatus === "failed" && (
        <p className="hint hint-error">Download failed. Try again.</p>
      )}
    </div>
  );
}
