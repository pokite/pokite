const STORAGE_KEY = "pokite_projects_v1";

const homeView = document.getElementById("home-view");
const editorView = document.getElementById("editor-view");
const projectsGrid = document.getElementById("projects-grid");
const emptyState = document.getElementById("empty-projects-state");
const projectsCount = document.getElementById("projects-count");
const defaultRatioSelect = document.getElementById("default-ratio");
const defaultFpsSelect = document.getElementById("default-fps");

let projectsList = [];
let activeProjectId = null;

function loadProjects() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    projectsList = raw ? JSON.parse(raw) : [];
  } catch (err) {
    projectsList = [];
  }
}

function saveProjects() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projectsList));
  } catch (err) {
    // Ignore storage quota errors
  }
}

function formatNow() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function renderProjectsGrid() {
  if (!projectsCount || !projectsGrid || !emptyState) return;
  projectsCount.textContent = `${projectsList.length} ${projectsList.length === 1 ? "project" : "projects"}`;

  if (projectsList.length === 0) {
    projectsGrid.innerHTML = "";
    emptyState.style.display = "block";
    return;
  }

  emptyState.style.display = "none";
  projectsGrid.innerHTML = projectsList.map((proj) => `
    <div class="project-card" data-id="${proj.id}">
      <div class="project-thumb" data-open-id="${proj.id}">${proj.ratio} • ${proj.fps} FPS</div>
      <div>
        <div class="project-name" data-open-id="${proj.id}">${proj.name}</div>
        <div class="project-meta">Updated ${proj.updatedAt}</div>
      </div>
      <div class="project-actions">
        <button type="button" class="btn-small open" data-open-id="${proj.id}">Open</button>
        <button type="button" class="btn-small delete" data-del-id="${proj.id}">Delete</button>
      </div>
    </div>
  `).join("");

  projectsGrid.querySelectorAll("[data-open-id]").forEach((el) => {
    el.addEventListener("click", () => {
      openProject(el.getAttribute("data-open-id"));
    });
  });

  projectsGrid.querySelectorAll("[data-del-id]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = btn.getAttribute("data-del-id");
      projectsList = projectsList.filter((p) => p.id !== id);
      saveProjects();
      renderProjectsGrid();
    });
  });
}

function applyAspectRatio(ratioStr) {
  const canvas = document.getElementById("preview-canvas");
  if (!canvas) return;
  const map = {
    "16:9": "16 / 9",
    "9:16": "9 / 16",
    "1:1": "1 / 1",
    "4:5": "4 / 5"
  };
  canvas.style.aspectRatio = map[ratioStr] || "16 / 9";
}

function createAndOpenProject() {
  const ratio = defaultRatioSelect ? defaultRatioSelect.value : "16:9";
  const fps = defaultFpsSelect ? defaultFpsSelect.value : "30";
  const proj = {
    id: `proj_${Date.now()}`,
    name: `pokite Project ${projectsList.length + 1}`,
    ratio,
    fps,
    updatedAt: `Today, ${formatNow()}`
  };

  projectsList.unshift(proj);
  saveProjects();
  renderProjectsGrid();
  openProject(proj.id);
}

function openProject(projectId) {
  const proj = projectsList.find((p) => p.id === projectId);
  if (!proj || !homeView || !editorView) return;

  activeProjectId = proj.id;
  const titleEl = document.getElementById("active-project-name");
  const tagEl = document.getElementById("player-ratio-tag");
  const thumbBadge = document.getElementById("export-thumb-label");

  if (titleEl) titleEl.textContent = proj.name;
  if (tagEl) tagEl.textContent = `${proj.ratio} • ${proj.fps} FPS`;
  if (thumbBadge) thumbBadge.textContent = `${proj.ratio} • FREE EXPORT`;
  applyAspectRatio(proj.ratio);

  if (typeof EDITOR_STATE !== "undefined") {
    EDITOR_STATE.tracks = { video: [], overlay: [], audio: [] };
    EDITOR_STATE.playhead = 0;
    EDITOR_STATE.selectedClipId = null;
    if (typeof renderAllEditor === "function") {
      renderAllEditor();
    }
  }

  homeView.style.display = "none";
  editorView.style.display = "flex";
}

function backToHome() {
  if (activeProjectId) {
    const proj = projectsList.find((p) => p.id === activeProjectId);
    if (proj) {
      proj.updatedAt = `Today, ${formatNow()}`;
      saveProjects();
    }
  }
  if (editorView && homeView) {
    editorView.style.display = "none";
    homeView.style.display = "grid";
  }
  renderProjectsGrid();
}

document.getElementById("create-project-btn")?.addEventListener("click", createAndOpenProject);
document.getElementById("quick-new-project-btn")?.addEventListener("click", createAndOpenProject);
document.getElementById("back-to-home-btn")?.addEventListener("click", backToHome);

defaultRatioSelect?.addEventListener("change", () => {
  applyAspectRatio(defaultRatioSelect.value);
});

loadProjects();
renderProjectsGrid();
