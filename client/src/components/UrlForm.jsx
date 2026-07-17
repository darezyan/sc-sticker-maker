import { useState } from "react";

export default function UrlForm({ onSubmit, disabled }) {
  const [url, setUrl] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!url.trim()) return;
    onSubmit(url.trim());
  }

  return (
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
        {disabled ? "Fetching..." : "Fetch video"}
      </button>
    </form>
  );
}
