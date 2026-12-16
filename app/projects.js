const STORAGE_KEY = "pokite_projects_v1";

const homeView = document.getElementById("home-view");
const editorView = document.getElementById("editor-view");
const projectsGrid = document.getElementById("projects-grid");
const emptyState = document.getElementById("empty-projects-state");
const projectsCount = document.getElementById("projects-count");
const defaultRatioSelect = document.getElementById("default-ratio");
const defaultFpsSelect = document.getElementById("default-fps");

const newProjModal = document.getElementById("new-project-modal");
const newProjNameInput = document.getElementById("new-proj-name");
const newProjRatioSelect = document.getElementById("new-proj-ratio");
const newProjResSelect = document.getElementById("new-proj-resolution");
const newProjFpsSelect = document.getElementById("new-proj-fps");
const newProjColorSelect = document.getElementById("new-proj-color");

let projectsList = [];
let activeProjectId = null;
let isModifyingProject = false;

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
    // Ignore storage errors
  }
}

function formatNow() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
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

function openNewProjectModal(modifyExisting = false) {
  isModifyingProject = modifyExisting;
  const modalTitle = newProjModal?.querySelector(".modal-header h3");
  const confirmBtn = document.getElementById("confirm-new-proj-btn");

  if (modifyExisting && activeProjectId) {
    const current = projectsList.find((p) => p.id === activeProjectId);
    if (current) {
      if (modalTitle) modalTitle.textContent = "Modify Project Settings";
      if (confirmBtn) confirmBtn.textContent = "Save Changes";
      if (newProjNameInput) newProjNameInput.value = current.name;
      if (newProjRatioSelect) newProjRatioSelect.value = current.ratio;
      if (newProjResSelect) newProjResSelect.value = current.resolution || "1080p";
      if (newProjFpsSelect) newProjFpsSelect.value = String(current.fps || 30);
      if (newProjColorSelect) newProjColorSelect.value = current.colorSpace || "Rec. 709";
    }
  } else {
    if (modalTitle) modalTitle.textContent = "Create New Project";
    if (confirmBtn) confirmBtn.textContent = "Create Project";
    if (newProjNameInput) newProjNameInput.value = `pokite Project ${projectsList.length + 1}`;
    if (newProjRatioSelect && defaultRatioSelect) newProjRatioSelect.value = defaultRatioSelect.value;
    if (newProjResSelect) newProjResSelect.value = "1080p";
    if (newProjFpsSelect && defaultFpsSelect) newProjFpsSelect.value = defaultFpsSelect.value;
    if (newProjColorSelect) newProjColorSelect.value = "Rec. 709";
  }

  if (newProjModal) newProjModal.style.display = "grid";
  newProjNameInput?.focus();
}

function closeNewProjectModal() {
  if (newProjModal) newProjModal.style.display = "none";
  isModifyingProject = false;
}

function submitNewProjectModal() {
  const name = (newProjNameInput?.value || "").trim() || `pokite Project ${projectsList.length + 1}`;
  const ratio = newProjRatioSelect?.value || "16:9";
  const resolution = newProjResSelect?.value || "1080p";
  const fps = newProjFpsSelect?.value || "30";
  const colorSpace = newProjColorSelect?.value || "Rec. 709";

  if (isModifyingProject && activeProjectId) {
    const existing = projectsList.find((p) => p.id === activeProjectId);
    if (existing) {
      existing.name = name;
      existing.ratio = ratio;
      existing.resolution = resolution;
      existing.fps = fps;
      existing.colorSpace = colorSpace;
      existing.updatedAt = `Today, ${formatNow()}`;
      saveProjects();
      renderProjectsGrid();
      syncEditorHeader(existing);
    }
    closeNewProjectModal();
    return;
  }

  const proj = {
    id: `proj_${Date.now()}`,
    name,
    ratio,
    resolution,
    fps,
    colorSpace,
    updatedAt: `Today, ${formatNow()}`
  };

  projectsList.unshift(proj);
  saveProjects();
  renderProjectsGrid();
  closeNewProjectModal();
  openProject(proj.id, true);
}

function syncEditorHeader(proj) {
  const titleEl = document.getElementById("active-project-name");
  const tagEl = document.getElementById("player-ratio-tag");
  const thumbBadge = document.getElementById("export-thumb-label");
  const resSelect = document.getElementById("export-resolution");
  const fpsSelect = document.getElementById("export-fps");

  if (titleEl) titleEl.textContent = proj.name;
  if (tagEl) tagEl.textContent = `${proj.ratio} • ${proj.resolution || "1080p"} • ${proj.fps} FPS`;
  if (thumbBadge) thumbBadge.textContent = `${proj.ratio} • FREE EXPORT`;
  if (resSelect && proj.resolution) {
    const match = Array.from(resSelect.options).find((o) => o.value.startsWith(proj.resolution));
    if (match) resSelect.value = match.value;
  }
  if (fpsSelect && proj.fps) {
    const matchFps = Array.from(fpsSelect.options).find((o) => o.value.startsWith(String(proj.fps)));
    if (matchFps) fpsSelect.value = matchFps.value;
  }
  applyAspectRatio(proj.ratio);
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
      <div class="project-thumb" data-open-id="${proj.id}">${proj.ratio} • ${proj.resolution || "1080p"} • ${proj.fps} FPS</div>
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
      openProject(el.getAttribute("data-open-id"), false);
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

function openProject(projectId, isFresh) {
  const proj = projectsList.find((p) => p.id === projectId);
  if (!proj || !homeView || !editorView) return;

  activeProjectId = proj.id;
  syncEditorHeader(proj);

  if (typeof EDITOR_STATE !== "undefined") {
    if (isFresh) {
      EDITOR_STATE.tracks = { video: [], overlay: [], audio: [] };
      EDITOR_STATE.markers = [];
      EDITOR_STATE.keyframes = [];
      EDITOR_STATE.playhead = 0;
      EDITOR_STATE.selectedClipId = null;
    }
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

document.getElementById("create-project-btn")?.addEventListener("click", () => openNewProjectModal(false));
document.getElementById("quick-new-project-btn")?.addEventListener("click", () => openNewProjectModal(false));
document.getElementById("modify-project-btn")?.addEventListener("click", () => openNewProjectModal(true));
document.getElementById("close-new-proj-btn")?.addEventListener("click", closeNewProjectModal);
document.getElementById("cancel-new-proj-btn")?.addEventListener("click", closeNewProjectModal);
document.getElementById("confirm-new-proj-btn")?.addEventListener("click", submitNewProjectModal);
document.getElementById("back-to-home-btn")?.addEventListener("click", backToHome);

newProjModal?.addEventListener("click", (e) => {
  if (e.target === newProjModal) closeNewProjectModal();
});

defaultRatioSelect?.addEventListener("change", () => {
  applyAspectRatio(defaultRatioSelect.value);
});

loadProjects();
renderProjectsGrid();
