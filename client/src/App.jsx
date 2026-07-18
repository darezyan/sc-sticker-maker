import { useState } from "react";
import UrlForm from "./components/UrlForm.jsx";
import VideoPreview from "./components/VideoPreview.jsx";
import VideoEditor from "./components/VideoEditor.jsx";
import GifResult from "./components/GifResult.jsx";
import { fetchVideo, uploadVideo, processVideo, convertToGif, deleteSession } from "./api.js";

const PHASE = {
  IDLE: "idle",
  LOADING: "loading",
  PREVIEW: "preview",
  EDITING: "editing",
  APPLYING: "applying",
  CONVERTING: "converting",
  GIF: "gif",
};

export default function App() {
  const [phase, setPhase] = useState(PHASE.IDLE);
  const [session, setSession] = useState(null);
  const [displayUrl, setDisplayUrl] = useState(null);
  const [editedSource, setEditedSource] = useState("source");
  const [gifUrl, setGifUrl] = useState(null);
  const [error, setError] = useState(null);

  async function loadSession(loader) {
    setError(null);
    setPhase(PHASE.LOADING);
    try {
      const data = await loader();
      setSession(data);
      setDisplayUrl(data.previewUrl);
      setEditedSource("source");
      setPhase(PHASE.PREVIEW);
    } catch (err) {
      setError(err.message);
      setPhase(PHASE.IDLE);
    }
  }

  function handleFetch(url) {
    return loadSession(() => fetchVideo(url));
  }

  function handleUpload(file) {
    return loadSession(() => uploadVideo(file));
  }

  async function handleApplyEdit({ trimStart, trimEnd, crop }) {
    setError(null);
    setPhase(PHASE.APPLYING);
    try {
      const data = await processVideo(session.id, { trimStart, trimEnd, crop });
      setDisplayUrl(data.previewUrl);
      setEditedSource("edited");
      setPhase(PHASE.PREVIEW);
    } catch (err) {
      setError(err.message);
      setPhase(PHASE.PREVIEW);
    }
  }

  async function handleConvert() {
    setError(null);
    setPhase(PHASE.CONVERTING);
    try {
      const data = await convertToGif(session.id, editedSource);
      setGifUrl(data.gifUrl);
      setPhase(PHASE.GIF);
    } catch (err) {
      setError(err.message);
      setPhase(PHASE.PREVIEW);
    }
  }

  function handleStartOver() {
    if (session) deleteSession(session.id);
    setSession(null);
    setDisplayUrl(null);
    setEditedSource("source");
    setGifUrl(null);
    setError(null);
    setPhase(PHASE.IDLE);
  }

  return (
    <div className="app">
      <h1>Sticker Maker by Zayan</h1>
      <p className="subtitle">
        Paste a Twitter/X or TikTok video link, optionally trim &amp; crop it,
        then turn it into a GIF ready to paste into Snapchat.
      </p>

      {(phase === PHASE.IDLE || phase === PHASE.LOADING) && (
        <UrlForm
          onSubmitUrl={handleFetch}
          onSubmitFile={handleUpload}
          disabled={phase === PHASE.LOADING}
        />
      )}

      {error && <p className="error-banner">{error}</p>}

      {phase === PHASE.LOADING && <p className="hint">Processing video...</p>}

      {phase === PHASE.PREVIEW && (
        <VideoPreview
          previewUrl={displayUrl}
          onEdit={() => setPhase(PHASE.EDITING)}
          onConvert={handleConvert}
          onStartOver={handleStartOver}
          busy={false}
        />
      )}

      {(phase === PHASE.EDITING || phase === PHASE.APPLYING) && (
        <VideoEditor
          previewUrl={session.previewUrl}
          duration={session.duration}
          width={session.width}
          height={session.height}
          onApply={handleApplyEdit}
          onCancel={() => setPhase(PHASE.PREVIEW)}
          busy={phase === PHASE.APPLYING}
        />
      )}

      {phase === PHASE.CONVERTING && <p className="hint">Converting to GIF...</p>}

      {phase === PHASE.GIF && gifUrl && (
        <GifResult gifUrl={gifUrl} onStartOver={handleStartOver} />
      )}
    </div>
  );
}
