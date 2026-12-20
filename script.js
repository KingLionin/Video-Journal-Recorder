// 1. HTML elements (must match exact IDs in index.html)
const preview = document.getElementById("preview");
const statusText = document.getElementById("status");
const recordBtn = document.getElementById("recordBtn");
const stopBtn = document.getElementById("stopBtn");
const downloadBtn = document.getElementById("downloadBtn");

// 2. Shared state
let mediaStream = null;
let mediaRecorder = null;
let recordedChunks = [];
let recordedBlob = null;
let recordedBlobUrl = null;
let recordedFilename = "";

// 3. Helper functions
function setStatus(message) {
  statusText.textContent = message;
}

function getSupportedMimeType() {
  if (typeof MediaRecorder.isTypeSupported !== "function") {
    return "";
  }

  const candidates = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
    "video/mp4;codecs=avc1,mp4a.40.2",
    "video/mp4"
  ];

  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || "";
}

function buildFilename(mimeType) {
  const now = new Date();
  const pad = (num) => String(num).padStart(2, "0");
  const datePart = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const timePart = `${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
  const ext = mimeType.toLowerCase().includes("mp4") ? "mp4" : "webm";

  return `video-journal-${datePart}_${timePart}.${ext}`;
}

function clearRecordedVideo() {
  if (recordedBlobUrl) {
    URL.revokeObjectURL(recordedBlobUrl);
    recordedBlobUrl = null;
  }

  recordedBlob = null;
  recordedChunks = [];
  recordedFilename = "";
  downloadBtn.disabled = true;
}

// 4. Camera initialization
async function initCamera() {
  recordBtn.disabled = true;
  stopBtn.disabled = true;
  downloadBtn.disabled = true;

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    setStatus("Camera API unavailable. Open this page over HTTPS (such as GitHub Pages) or localhost.");
    return;
  }

  setStatus("Requesting camera and microphone permission...");

  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user" },
      audio: true
    });

    preview.srcObject = mediaStream;
    recordBtn.disabled = false;
    setStatus("Camera ready. Tap Record to start.");
  } catch (error) {
    if (error.name === "NotAllowedError") {
      setStatus("Permission denied. Allow camera and microphone access in browser settings, then reload.");
    } else if (error.name === "NotFoundError") {
      setStatus("No camera or microphone found on this device.");
    } else if (error.name === "NotReadableError") {
      setStatus("Camera or microphone is already in use by another app or tab.");
    } else {
      setStatus(`Camera error: ${error.message}`);
    }
  }
}

// 5. Recording and download handlers
function startRecording() {
  if (!mediaStream || !mediaStream.active) {
    setStatus("Camera stream is not active. Reload the page to restart the camera.");
    return;
  }

  if (typeof MediaRecorder === "undefined") {
    setStatus("MediaRecorder is not supported in this browser.");
    return;
  }

  if (mediaRecorder && mediaRecorder.state === "recording") {
    return;
  }

  clearRecordedVideo();

  const selectedMimeType = getSupportedMimeType();
  const options = selectedMimeType ? { mimeType: selectedMimeType } : undefined;

  try {
    mediaRecorder = new MediaRecorder(mediaStream, options);
  } catch (error) {
    setStatus(`Could not start recorder: ${error.message}`);
    return;
  }

  mediaRecorder.addEventListener("dataavailable", (event) => {
    if (event.data && event.data.size > 0) {
      recordedChunks.push(event.data);
    }
  });

  mediaRecorder.addEventListener("error", (event) => {
    const message = (event.error && event.error.message) || "Unknown recording error.";
    setStatus(`Recording error: ${message}`);
    recordBtn.disabled = false;
    stopBtn.disabled = true;
  });

  mediaRecorder.addEventListener("stop", () => {
    if (recordedChunks.length === 0) {
      setStatus("No video data was captured. Try recording again.");
      recordBtn.disabled = false;
      stopBtn.disabled = true;
      return;
    }

    const actualMimeType =
      recordedChunks[0].type ||
      mediaRecorder.mimeType ||
      selectedMimeType ||
      "video/webm";

    recordedBlob = new Blob(recordedChunks, { type: actualMimeType });
    recordedChunks = [];
    recordedBlobUrl = URL.createObjectURL(recordedBlob);
    recordedFilename = buildFilename(actualMimeType);

    const sizeMb = (recordedBlob.size / (1024 * 1024)).toFixed(2);
    setStatus(`Recording ready (${sizeMb} MB). Tap Download to save it.`);

    recordBtn.disabled = false;
    stopBtn.disabled = true;
    downloadBtn.disabled = false;
  });

  try {
    mediaRecorder.start();
    recordBtn.disabled = true;
    stopBtn.disabled = false;
    setStatus("Recording... Tap Stop when finished.");
  } catch (error) {
    setStatus(`Could not start recording: ${error.message}`);
    recordBtn.disabled = false;
    stopBtn.disabled = true;
  }
}

function stopRecording() {
  if (!mediaRecorder || mediaRecorder.state !== "recording") {
    return;
  }

  stopBtn.disabled = true;
  setStatus("Finalizing recording...");
  mediaRecorder.stop();
}

function downloadRecording() {
  if (!recordedBlob || !recordedBlobUrl) {
    setStatus("No recording available to download.");
    return;
  }

  const link = document.createElement("a");
  link.href = recordedBlobUrl;
  link.download = recordedFilename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  setStatus(`Download triggered: ${recordedFilename}`);
}

// 6. Event listeners and startup
recordBtn.addEventListener("click", startRecording);
stopBtn.addEventListener("click", stopRecording);
downloadBtn.addEventListener("click", downloadRecording);
window.addEventListener("pagehide", (event) => {
  if (!event.persisted) {
    clearRecordedVideo();
  }
});

initCamera();
