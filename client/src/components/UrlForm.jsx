import { useState } from "react";

export default function UrlForm({ onSubmitUrl, onSubmitFile, disabled }) {
  const [url, setUrl] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!url.trim()) return;
    onSubmitUrl(url.trim());
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) onSubmitFile(file);
  }

  return (
    <div>
      <form className="url-form" onSubmit={handleSubmit}>
        <input
          type="url"
          placeholder="Paste a Twitter/X or TikTok video link..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={disabled}
          required
        />
        <button type="submit" disabled={disabled}>
          {disabled ? "Working..." : "Fetch video"}
        </button>
      </form>
      <div className="or-divider">or</div>
      <label className={`upload-label${disabled ? " disabled" : ""}`}>
        Upload from camera roll
        <input
          type="file"
          accept="video/*"
          onChange={handleFileChange}
          disabled={disabled}
          className="upload-input"
        />
      </label>
    </div>
  );
}
