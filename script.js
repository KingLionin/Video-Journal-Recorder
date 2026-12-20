
// 1. HTML elements (must match exact IDs in index.html)
const preview = document.getElementById("preview");
const statusText = document.getElementById("status");
const recordBtn = document.getElementById("recordBtn");
const stopBtn = document.getElementById("stopBtn");
const downloadBtn = document.getElementById("downloadBtn");

// 2. Shared state (reused in Step 2 for MediaRecorder)
let mediaStream = null;

// 3. Helper to update on-screen status text
function setStatus(message) {
  statusText.textContent = message;
}

// 4. Request camera + microphone permission and display live preview
async function initCamera() {
  recordBtn.disabled = true;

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
    setStatus("Camera ready.");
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

// 5. Start the preview when the page loads
initCamera();
