import { mediaUrl } from "../api.js";

export default function VideoPreview({ previewUrl, onEdit, onConvert, onStartOver, busy }) {
  return (
    <div className="panel">
      <video className="video" src={mediaUrl(previewUrl)} controls loop />
      <div className="actions">
        <button onClick={onEdit} disabled={busy}>
          Edit (crop / trim)
        </button>
        <button onClick={onConvert} disabled={busy} className="primary">
          {busy ? "Converting..." : "Convert to GIF"}
        </button>
        <button onClick={onStartOver} disabled={busy} className="ghost">
          Start over
        </button>
      </div>
    </div>
  );
}
