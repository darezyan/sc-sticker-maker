const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

export function mediaUrl(path) {
  return `${API_BASE}${path}`;
}

async function json(res) {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

export function fetchVideo(url) {
  return fetch(`${API_BASE}/api/fetch`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  }).then(json);
}

export function uploadVideo(file) {
  const formData = new FormData();
  formData.append("video", file);
  return fetch(`${API_BASE}/api/upload`, {
    method: "POST",
    body: formData,
  }).then(json);
}

export function processVideo(id, { trimStart, trimEnd, crop }) {
  return fetch(`${API_BASE}/api/process/${id}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ trimStart, trimEnd, crop }),
  }).then(json);
}

export function convertToGif(id, source) {
  return fetch(`${API_BASE}/api/gif/${id}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ source }),
  }).then(json);
}

export function deleteSession(id) {
  return fetch(`${API_BASE}/api/session/${id}`, { method: "DELETE" });
}
