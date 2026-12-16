const STORAGE_KEY = "pokite_projects_v1";

const homeView = document.getElementById("home-view");
const editorView = document.getElementById("editor-view");
const projectsGrid = document.getElementById("projects-grid");
const emptyState = document.getElementById("empty-projects-state");
const projectsCount = document.getElementById("projects-count");
const ratioSelect = document.getElementById("default-ratio");
const fpsSelect = document.getElementById("default-fps");
const createProjectBtn = document.getElementById("create-project-btn");
const quickNewProjectBtn = document.getElementById("quick-new-project-btn");
const backToHomeBtn = document.getElementById("back-to-home-btn");
const activeProjectName = document.getElementById("active-project-name");
const activeProjectMeta = document.getElementById("active-project-meta");
const noticeProjectTitle = document.getElementById("notice-project-title");

let projects = loadProjects();
let currentProjectId = null;

function loadProjects() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveProjects() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function renderProjects() {
  projectsGrid.innerHTML = "";
  const total = projects.length;
  projectsCount.textContent = `${total} ${total === 1 ? "project" : "projects"}`;

  if (total === 0) {
    emptyState.style.display = "block";
    return;
  }

  emptyState.style.display = "none";

  projects.forEach((proj) => {
    const card = document.createElement("div");
    card.className = "project-card";

    card.innerHTML = `
      <div class="project-thumb" data-open="${proj.id}">${proj.ratio} • ${proj.fps} FPS</div>
      <div>
        <div class="project-name" data-open="${proj.id}">${escapeHtml(proj.name)}</div>
        <div class="project-meta">Updated ${formatDate(proj.updatedAt)}</div>
      </div>
      <div class="project-actions">
        <button type="button" class="btn-small open" data-open="${proj.id}">Open</button>
        <button type="button" class="btn-small" data-rename="${proj.id}">Rename</button>
        <button type="button" class="btn-small delete" data-delete="${proj.id}">Delete</button>
      </div>
    `;

    projectsGrid.appendChild(card);
  });
}

function escapeHtml(str) {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function createNewProject() {
  const index = projects.length + 1;
  const newProj = {
    id: `proj_${Date.now()}`,
    name: `pokite Project ${index}`,
    ratio: ratioSelect.value,
    fps: Number(fpsSelect.value),
    updatedAt: Date.now(),
    clips: []
  };

  projects.unshift(newProj);
  saveProjects();
  renderProjects();
  openProject(newProj.id);
}

function openProject(id) {
  const proj = projects.find((item) => item.id === id);
  if (!proj) return;

  currentProjectId = proj.id;
  activeProjectName.textContent = proj.name;
  activeProjectMeta.textContent = `${proj.ratio} • ${proj.fps} FPS`;
  noticeProjectTitle.textContent = proj.name;

  homeView.style.display = "none";
  editorView.style.display = "block";
}

function deleteProject(id) {
  projects = projects.filter((item) => item.id !== id);
  saveProjects();
  renderProjects();
}

function renameProject(id) {
  const proj = projects.find((item) => item.id === id);
  if (!proj) return;

  const nextName = prompt("Enter new project name:", proj.name);
  if (nextName && nextName.trim()) {
    proj.name = nextName.trim();
    proj.updatedAt = Date.now();
    saveProjects();
    renderProjects();
  }
}

projectsGrid.addEventListener("click", (e) => {
  const openId = e.target.getAttribute("data-open");
  const deleteId = e.target.getAttribute("data-delete");
  const renameId = e.target.getAttribute("data-rename");

  if (openId) openProject(openId);
  if (deleteId) deleteProject(deleteId);
  if (renameId) renameProject(renameId);
});

createProjectBtn?.addEventListener("click", createNewProject);
quickNewProjectBtn?.addEventListener("click", createNewProject);

backToHomeBtn?.addEventListener("click", () => {
  currentProjectId = null;
  editorView.style.display = "none";
  homeView.style.display = "grid";
  renderProjects();
});

renderProjects();
