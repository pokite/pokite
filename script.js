const downloadBtn = document.getElementById("universal-download-btn");
const dlFeedback = document.getElementById("dl-feedback");

const RELEASE_BASE = "https://github.com/pokite/pokite/releases/download/v1.0.0";
const RELEASES_PAGE = "https://github.com/pokite/pokite/releases/latest";

function detectInstallerUrl() {
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes("linux")) {
    return {
      url: `${RELEASE_BASE}/pokite.AppImage`,
      label: "Download pokite for Linux (.AppImage)"
    };
  }
  return {
    url: `${RELEASE_BASE}/pokite-Setup.exe`,
    label: "Download pokite for Windows (.exe)"
  };
}

const detected = detectInstallerUrl();
if (downloadBtn) {
  downloadBtn.textContent = detected.label;
  downloadBtn.setAttribute("href", detected.url);

  downloadBtn.addEventListener("click", () => {
    if (dlFeedback) {
      dlFeedback.textContent = "Starting download... If it does not start automatically, opening Releases.";
    }
    setTimeout(() => {
      if (dlFeedback && document.visibilityState === "visible") {
        dlFeedback.innerHTML = `Need another build? <a href="${RELEASES_PAGE}" target="_blank" rel="noopener noreferrer" style="color:#22e56b;">Open all releases</a>`;
      }
    }, 2500);
  });
}
