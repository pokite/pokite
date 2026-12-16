const downloadBtn = document.getElementById("universal-download-btn");
const dlFeedback = document.getElementById("dl-feedback");

const RELEASE_BASE = "https://github.com/pokite/pokite/releases/download/v1.0.0";

function detectInstallerUrl() {
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes("linux")) {
    return {
      url: `${RELEASE_BASE}/pokite.AppImage`,
      label: "Download pokite (.AppImage)"
    };
  }
  return {
    url: `${RELEASE_BASE}/pokite-Setup.exe`,
    label: "Download pokite (.exe)"
  };
}

const detected = detectInstallerUrl();
if (downloadBtn) {
  downloadBtn.textContent = detected.label;
  downloadBtn.setAttribute("href", detected.url);

  downloadBtn.addEventListener("click", () => {
    if (dlFeedback) {
      dlFeedback.textContent = "Starting download...";
    }
  });
}
