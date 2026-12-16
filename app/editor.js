const EDITOR_STATE = {
  activeTab: "media",
  inspectorTab: "video",
  filterCategory: "Portrait",
  playhead: 0,
  duration: 30,
  zoom: 1,
  isPlaying: false,
  selectedClipId: null,
  clipboardClip: null,
  history: [],
  redoStack: [],
  keyframes: [],
  tracks: {
    video: [],
    overlay: [],
    audio: []
  },
  props: {
    scale: 100,
    posX: 0,
    posY: 0,
    rotate: 0,
    opacity: 100,
    volume: 100,
    temp: 0,
    sat: 0,
    hue: 0,
    bright: 0,
    contrast: 0,
    highlights: 0,
    speed: 1,
    animPreset: "None",
    textContent: "pokite Title",
    fontFamily: "Arial",
    fontSize: 28,
    textColor: "#22e56b",
    presetStyle: "neon"
  }
};

const FILTER_CATEGORIES = {
  Portrait: ["PT1 Soft Glow", "PT2 Crisp", "PT3 Warm Skin", "PT4 Studio"],
  Movie: ["MV1 Cinema Teal", "MV2 Blockbuster", "MV3 Noir Mood", "MV4 Sunset"],
  FilmCamera: ["FC1 35mm Grain", "FC2 Vintage", "FC3 Kodak Tone", "FC4 Fuji"],
  "B&W": ["BW1 Classic Mono", "BW2 High Contrast", "BW3 Silver", "BW4 Soft"],
  Night: ["NT1 Neon Night", "NT2 Blue Hour", "NT3 Cyber", "NT4 Lowlight"],
  Color: ["CL1 Vivid Pop", "CL2 Pastel", "CL3 Emerald", "CL4 Gold"]
};

const STICKERS_LIST = [
  { id: "stk1", icon: "⚡", name: "Neon Bolt" },
  { id: "stk2", icon: "🔥", name: "Fire Badge" },
  { id: "stk3", icon: "✨", name: "Sparkles" },
  { id: "stk4", icon: "🎬", name: "Cinema Clapper" },
  { id: "stk5", icon: "🎵", name: "Beat Wave" },
  { id: "stk6", icon: "💚", name: "pokite Heart" }
];

const EFFECTS_LIST = [
  { id: "fx1", icon: "🌈", name: "Glitch Shift" },
  { id: "fx2", icon: "💫", name: "Zoom Pulse" },
  { id: "fx3", icon: "🎥", name: "Camera Shake" },
  { id: "fx4", icon: "🔆", name: "Light Leak" }
];

const TRANSITIONS_LIST = [
  { id: "tr1", icon: "⋈", name: "Cross Dissolve" },
  { id: "tr2", icon: "➡", name: "Slide Right" },
  { id: "tr3", icon: "🔍", name: "Zoom Cut" },
  { id: "tr4", icon: "⬛", name: "Dip to Black" }
];

const TEXT_TEMPLATES = [
  { name: "Neon Title", style: "neon", text: "NEON TITLE" },
  { name: "Bold Headline", style: "bold", text: "BIG HEADLINE" },
  { name: "Glitch Vibe", style: "glitch", text: "GLITCH" },
  { name: "Clean Subtitle", style: "clean", text: "Clean Caption" }
];

const leftTabContent = document.getElementById("left-tab-content");
const inspectorBody = document.getElementById("inspector-body");
const timelineTracks = document.getElementById("timeline-tracks");
const previewOverlayLayer = document.getElementById("preview-overlay-layer");
const previewVideo = document.getElementById("preview-video");
const playerEmptyHint = document.getElementById("player-empty-hint");
const playheadLine = document.getElementById("playhead-line");
const timecodeDisplay = document.getElementById("timecode-display");
const playPauseBtn = document.getElementById("play-pause-btn");
const contextMenu = document.getElementById("context-menu");
const exportModal = document.getElementById("export-modal");
const exportStatusMsg = document.getElementById("export-status-msg");

function formatTime(sec) {
  const safe = Math.max(0, sec);
  const mins = String(Math.floor(safe / 60)).padStart(2, "0");
  const rem = (safe % 60).toFixed(2).padStart(5, "0");
  return `${mins}:${rem}`;
}

function pushHistory() {
  EDITOR_STATE.history.push(JSON.stringify({
    tracks: EDITOR_STATE.tracks,
    props: EDITOR_STATE.props,
    keyframes: EDITOR_STATE.keyframes
  }));
  if (EDITOR_STATE.history.length > 30) EDITOR_STATE.history.shift();
}

function addClip(trackType, clipData) {
  pushHistory();
  const id = `clip_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const clip = {
    id,
    trackType,
    name: clipData.name,
    start: clipData.start ?? EDITOR_STATE.playhead,
    duration: clipData.duration ?? 5,
    kind: clipData.kind || trackType,
    src: clipData.src || null,
    text: clipData.text || null,
    style: clipData.style || "neon",
    filterName: clipData.filterName || null
  };
  EDITOR_STATE.tracks[trackType].push(clip);
  EDITOR_STATE.selectedClipId = id;
  renderAllEditor();
}

function getAllClips() {
  return [
    ...EDITOR_STATE.tracks.video,
    ...EDITOR_STATE.tracks.overlay,
    ...EDITOR_STATE.tracks.audio
  ];
}

function findClipById(id) {
  return getAllClips().find((c) => c.id === id) || null;
}

function renderLeftTab() {
  const tab = EDITOR_STATE.activeTab;

  if (tab === "media") {
    leftTabContent.innerHTML = `
      <div class="import-dropzone">
        <p>Choose or drag &amp; drop video, image, or audio files (Free)</p>
        <input type="file" id="media-file-input" accept="video/*,image/*,audio/*" multiple hidden />
        <button type="button" id="choose-media-btn" class="btn-choose-file">Choose File</button>
      </div>
      <div class="prop-label-row"><span>Sample Ready Clips</span></div>
      <div class="asset-grid-2">
        <div class="asset-tile" data-sample-video="Intro Clip">
          <div class="tile-preview">▶ MP4</div>
          <div class="tile-label">Intro Clip (5s)</div>
        </div>
        <div class="asset-tile" data-sample-video="B-Roll Scene">
          <div class="tile-preview">🎞 HD</div>
          <div class="tile-label">B-Roll Scene (6s)</div>
        </div>
      </div>
    `;

    const fileInput = document.getElementById("media-file-input");
    document.getElementById("choose-media-btn")?.addEventListener("click", () => fileInput?.click());
    fileInput?.addEventListener("change", (e) => {
      const files = Array.from(e.target.files || []);
      files.forEach((file) => {
        const url = URL.createObjectURL(file);
        if (file.type.startsWith("audio/")) {
          addClip("audio", { name: file.name, duration: 8, src: url, kind: "audio" });
        } else {
          addClip("video", { name: file.name, duration: 6, src: url, kind: file.type.startsWith("image/") ? "image" : "video" });
        }
      });
    });

    leftTabContent.querySelectorAll("[data-sample-video]").forEach((el) => {
      el.addEventListener("click", () => {
        const name = el.getAttribute("data-sample-video");
        addClip("video", { name, duration: 5, kind: "sample" });
      });
    });
    return;
  }

  if (tab === "audio") {
    leftTabContent.innerHTML = `
      <div class="prop-label-row"><span>Free Soundtracks &amp; SFX</span></div>
      <div class="asset-grid-2">
        <div class="asset-tile" data-audio="Synth Pulse">
          <div class="tile-preview">♪ BPM 120</div>
          <div class="tile-label">Synth Pulse</div>
        </div>
        <div class="asset-tile" data-audio="Lo-Fi Chill">
          <div class="tile-preview">♫ Ambient</div>
          <div class="tile-label">Lo-Fi Chill</div>
        </div>
        <div class="asset-tile" data-audio="Whoosh SFX">
          <div class="tile-preview">💨 SFX</div>
          <div class="tile-label">Whoosh SFX</div>
        </div>
        <div class="asset-tile" data-audio="Pop Click">
          <div class="tile-preview">🔔 SFX</div>
          <div class="tile-label">Pop Click</div>
        </div>
      </div>
    `;
    leftTabContent.querySelectorAll("[data-audio]").forEach((el) => {
      el.addEventListener("click", () => {
        addClip("audio", { name: el.getAttribute("data-audio"), duration: 6, kind: "audio" });
      });
    });
    return;
  }

  if (tab === "text") {
    leftTabContent.innerHTML = `
      <div class="prop-label-row"><span>Free Text Templates &amp; Fonts</span></div>
      <div class="asset-grid-2">
        ${TEXT_TEMPLATES.map((t) => `
          <div class="asset-tile" data-text="${t.text}" data-style="${t.style}">
            <div class="tile-preview">${t.text}</div>
            <div class="tile-label">${t.name}</div>
          </div>
        `).join("")}
      </div>
    `;
    leftTabContent.querySelectorAll("[data-text]").forEach((el) => {
      el.addEventListener("click", () => {
        const text = el.getAttribute("data-text");
        const style = el.getAttribute("data-style");
        EDITOR_STATE.props.textContent = text;
        EDITOR_STATE.props.presetStyle = style;
        addClip("overlay", { name: `Text: ${text}`, duration: 4, kind: "text", text, style });
      });
    });
    return;
  }

  if (tab === "transitions") {
    leftTabContent.innerHTML = `
      <div class="prop-label-row"><span>Free Transitions</span></div>
      <div class="asset-grid-2">
        ${TRANSITIONS_LIST.map((tr) => `
          <div class="asset-tile" data-tr="${tr.name}">
            <div class="tile-preview">${tr.icon}</div>
            <div class="tile-label">${tr.name}</div>
          </div>
        `).join("")}
      </div>
    `;
    leftTabContent.querySelectorAll("[data-tr]").forEach((el) => {
      el.addEventListener("click", () => {
        addClip("overlay", { name: `Transition: ${el.getAttribute("data-tr")}`, duration: 1.5, kind: "transition" });
      });
    });
    return;
  }

  if (tab === "stickers") {
    leftTabContent.innerHTML = `
      <div class="prop-label-row"><span>Free Stickers</span></div>
      <div class="asset-grid-2">
        ${STICKERS_LIST.map((st) => `
          <div class="asset-tile" data-sticker-icon="${st.icon}" data-sticker-name="${st.name}">
            <div class="tile-preview">${st.icon}</div>
            <div class="tile-label">${st.name}</div>
          </div>
        `).join("")}
      </div>
    `;
    leftTabContent.querySelectorAll("[data-sticker-name]").forEach((el) => {
      el.addEventListener("click", () => {
        const icon = el.getAttribute("data-sticker-icon");
        const name = el.getAttribute("data-sticker-name");
        addClip("overlay", { name: `Sticker: ${name}`, duration: 4, kind: "sticker", text: icon });
      });
    });
    return;
  }

  if (tab === "effects") {
    leftTabContent.innerHTML = `
      <div class="prop-label-row"><span>Free Visual Effects</span></div>
      <div class="asset-grid-2">
        ${EFFECTS_LIST.map((fx) => `
          <div class="asset-tile" data-fx="${fx.name}">
            <div class="tile-preview">${fx.icon}</div>
            <div class="tile-label">${fx.name}</div>
          </div>
        `).join("")}
      </div>
    `;
    leftTabContent.querySelectorAll("[data-fx]").forEach((el) => {
      el.addEventListener("click", () => {
        addClip("overlay", { name: `Effect: ${el.getAttribute("data-fx")}`, duration: 4, kind: "effect" });
      });
    });
    return;
  }

  if (tab === "filters") {
    const cats = Object.keys(FILTER_CATEGORIES);
    const items = FILTER_CATEGORIES[EDITOR_STATE.filterCategory] || [];
    leftTabContent.innerHTML = `
      <div class="cat-pills">
        ${cats.map((c) => `
          <button type="button" class="cat-pill ${c === EDITOR_STATE.filterCategory ? "active" : ""}" data-cat="${c}">${c}</button>
        `).join("")}
      </div>
      <div class="asset-grid-2">
        ${items.map((f) => `
          <div class="asset-tile" data-filter="${f}">
            <div class="tile-preview">◈</div>
            <div class="tile-label">${f}</div>
          </div>
        `).join("")}
      </div>
    `;

    leftTabContent.querySelectorAll("[data-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        EDITOR_STATE.filterCategory = btn.getAttribute("data-cat");
        renderLeftTab();
      });
    });

    leftTabContent.querySelectorAll("[data-filter]").forEach((el) => {
      el.addEventListener("click", () => {
        const fname = el.getAttribute("data-filter");
        addClip("overlay", { name: `Filter: ${fname}`, duration: 5, kind: "filter", filterName: fname });
      });
    });
  }
}

function renderInspector() {
  const p = EDITOR_STATE.props;
  const tab = EDITOR_STATE.inspectorTab;

  if (tab === "video") {
    inspectorBody.innerHTML = `
      <div class="prop-group">
        <div class="prop-label-row"><span>Scale</span><span>${p.scale}%</span></div>
        <input type="range" min="25" max="200" value="${p.scale}" data-prop="scale" class="prop-range" />
      </div>
      <div class="prop-group prop-grid-2">
        <div>
          <div class="prop-label-row"><span>Position X</span></div>
          <input type="number" value="${p.posX}" data-prop="posX" class="prop-input" />
        </div>
        <div>
          <div class="prop-label-row"><span>Position Y</span></div>
          <input type="number" value="${p.posY}" data-prop="posY" class="prop-input" />
        </div>
      </div>
      <div class="prop-group">
        <div class="prop-label-row"><span>Rotate</span><span>${p.rotate}°</span></div>
        <input type="range" min="-180" max="180" value="${p.rotate}" data-prop="rotate" class="prop-range" />
      </div>
      <div class="prop-group">
        <div class="prop-label-row"><span>Opacity</span><span>${p.opacity}%</span></div>
        <input type="range" min="0" max="100" value="${p.opacity}" data-prop="opacity" class="prop-range" />
      </div>
    `;
  } else if (tab === "color") {
    const colorSliders = [
      ["Temperature", "temp", -100, 100],
      ["Saturation", "sat", -100, 100],
      ["Hue", "hue", -180, 180],
      ["Brightness", "bright", -100, 100],
      ["Contrast", "contrast", -100, 100],
      ["Highlights", "highlights", -100, 100]
    ];
    inspectorBody.innerHTML = colorSliders.map(([label, key, min, max]) => `
      <div class="prop-group">
        <div class="prop-label-row"><span>${label}</span><span>${p[key]}</span></div>
        <input type="range" min="${min}" max="${max}" value="${p[key]}" data-prop="${key}" class="prop-range" />
      </div>
    `).join("");
  } else if (tab === "audio") {
    inspectorBody.innerHTML = `
      <div class="prop-group">
        <div class="prop-label-row"><span>Volume</span><span>${p.volume}%</span></div>
        <input type="range" min="0" max="200" value="${p.volume}" data-prop="volume" class="prop-range" />
      </div>
    `;
  } else if (tab === "speed") {
    inspectorBody.innerHTML = `
      <div class="prop-group">
        <div class="prop-label-row"><span>Speed</span><span>${p.speed}x</span></div>
        <input type="range" min="0.25" max="4" step="0.25" value="${p.speed}" data-prop="speed" class="prop-range" />
      </div>
    `;
  } else if (tab === "animation") {
    inspectorBody.innerHTML = `
      <div class="prop-group">
        <div class="prop-label-row"><span>Motion Preset</span></div>
        <select data-prop="animPreset" class="prop-select">
          <option value="None" ${p.animPreset === "None" ? "selected" : ""}>None</option>
          <option value="Fade In" ${p.animPreset === "Fade In" ? "selected" : ""}>Fade In</option>
          <option value="Slide Up" ${p.animPreset === "Slide Up" ? "selected" : ""}>Slide Up</option>
          <option value="Pulse" ${p.animPreset === "Pulse" ? "selected" : ""}>Pulse</option>
        </select>
      </div>
    `;
  } else if (tab === "text") {
    inspectorBody.innerHTML = `
      <div class="prop-group">
        <div class="prop-label-row"><span>Text</span></div>
        <input type="text" value="${p.textContent}" data-prop="textContent" class="prop-input" />
      </div>
      <div class="prop-group prop-grid-2">
        <div>
          <div class="prop-label-row"><span>Font</span></div>
          <select data-prop="fontFamily" class="prop-select">
            <option value="Arial" ${p.fontFamily === "Arial" ? "selected" : ""}>Arial</option>
            <option value="Georgia" ${p.fontFamily === "Georgia" ? "selected" : ""}>Georgia</option>
            <option value="Consolas" ${p.fontFamily === "Consolas" ? "selected" : ""}>Consolas</option>
            <option value="Impact" ${p.fontFamily === "Impact" ? "selected" : ""}>Impact</option>
          </select>
        </div>
        <div>
          <div class="prop-label-row"><span>Size</span></div>
          <input type="number" min="12" max="120" value="${p.fontSize}" data-prop="fontSize" class="prop-input" />
        </div>
      </div>
      <div class="prop-group">
        <div class="prop-label-row"><span>Color</span></div>
        <input type="color" value="${p.textColor}" data-prop="textColor" class="prop-input" style="height:36px;padding:2px;" />
      </div>
    `;
  }

  inspectorBody.querySelectorAll("[data-prop]").forEach((input) => {
    input.addEventListener("input", (e) => {
      const key = e.target.getAttribute("data-prop");
      const val = e.target.type === "range" || e.target.type === "number" ? Number(e.target.value) : e.target.value;
      EDITOR_STATE.props[key] = val;
      renderInspector();
      renderPreview();
    });
  });
}

function renderTimeline() {
  const pxPerSec = 48 * EDITOR_STATE.zoom;
  const trackDefs = [
    { key: "overlay", label: "Overlay / FX" },
    { key: "video", label: "Video Track" },
    { key: "audio", label: "Audio Track" }
  ];

  timelineTracks.innerHTML = trackDefs.map((t) => {
    const clips = EDITOR_STATE.tracks[t.key] || [];
    return `
      <div class="tl-track-row">
        <div class="tl-track-label">${t.label}</div>
        <div class="tl-track-lane" data-track="${t.key}">
          ${clips.map((c) => {
            const left = Math.max(0, c.start * pxPerSec);
            const width = Math.max(46, c.duration * pxPerSec);
            const cls = c.id === EDITOR_STATE.selectedClipId ? "tl-clip selected" : "tl-clip";
            const extraCls = t.key === "audio" ? " audio-clip" : t.key === "overlay" ? " overlay-clip" : "";
            return `<div class="${cls}${extraCls}" data-clip-id="${c.id}" style="left:${left}px;width:${width}px;">${c.name}</div>`;
          }).join("")}
        </div>
      </div>
    `;
  }).join("");

  playheadLine.style.left = `${96 + EDITOR_STATE.playhead * pxPerSec}px`;
  timecodeDisplay.textContent = `${formatTime(EDITOR_STATE.playhead)} / ${formatTime(EDITOR_STATE.duration)}`;
  document.getElementById("zoom-label").textContent = `${Math.round(EDITOR_STATE.zoom * 100)}%`;
  document.getElementById("keyframe-count-label").textContent = `Keyframes: ${EDITOR_STATE.keyframes.length}`;

  timelineTracks.querySelectorAll("[data-clip-id]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      EDITOR_STATE.selectedClipId = el.getAttribute("data-clip-id");
      renderTimeline();
    });

    el.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      EDITOR_STATE.selectedClipId = el.getAttribute("data-clip-id");
      renderTimeline();
      openContextMenu(e.clientX, e.clientY);
    });
  });
}

function renderPreview() {
  const p = EDITOR_STATE.props;
  const allClips = getAllClips();
  playerEmptyHint.style.display = allClips.length === 0 ? "block" : "none";

  const activeVideoClip = EDITOR_STATE.tracks.video.find(
    (c) => EDITOR_STATE.playhead >= c.start && EDITOR_STATE.playhead <= c.start + c.duration && c.src
  );

  if (activeVideoClip && activeVideoClip.src) {
    previewVideo.style.display = "block";
    if (previewVideo.src !== activeVideoClip.src) {
      previewVideo.src = activeVideoClip.src;
    }
  } else {
    previewVideo.style.display = "none";
  }

  const filterStr = [
    `brightness(${100 + p.bright}%)`,
    `contrast(${100 + p.contrast}%)`,
    `saturate(${100 + p.sat}%)`,
    `hue-rotate(${p.hue}deg)`
  ].join(" ");

  previewVideo.style.filter = filterStr;
  previewVideo.style.opacity = String(p.opacity / 100);
  previewVideo.style.transform = `translate(${p.posX}px, ${p.posY}px) scale(${p.scale / 100}) rotate(${p.rotate}deg)`;

  const activeOverlays = EDITOR_STATE.tracks.overlay.filter(
    (c) => EDITOR_STATE.playhead >= c.start && EDITOR_STATE.playhead <= c.start + c.duration
  );

  previewOverlayLayer.innerHTML = activeOverlays.map((ov) => {
    if (ov.kind === "text") {
      return `<div class="overlay-item" style="font-family:${p.fontFamily};font-size:${p.fontSize}px;color:${p.textColor};font-weight:800;">${ov.text || p.textContent}</div>`;
    }
    if (ov.kind === "sticker") {
      return `<div class="overlay-item" style="font-size:42px;">${ov.text || "⚡"}</div>`;
    }
    return `<div class="overlay-item" style="background:rgba(10,16,13,0.75);color:#22e56b;font-size:12px;">${ov.name}</div>`;
  }).join("");
}

function renderAllEditor() {
  renderLeftTab();
  renderInspector();
  renderTimeline();
  renderPreview();
}

function openContextMenu(x, y) {
  contextMenu.style.display = "block";
  contextMenu.style.left = `${Math.min(window.innerWidth - 230, x)}px`;
  contextMenu.style.top = `${Math.min(window.innerHeight - 250, y)}px`;
}

document.addEventListener("click", () => {
  contextMenu.style.display = "none";
});

contextMenu.querySelectorAll("[data-ctx]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const action = btn.getAttribute("data-ctx");
    const clip = findClipById(EDITOR_STATE.selectedClipId);
    pushHistory();

    if (action === "copy" && clip) {
      EDITOR_STATE.clipboardClip = { ...clip };
    } else if (action === "cut" && clip) {
      EDITOR_STATE.clipboardClip = { ...clip };
      EDITOR_STATE.tracks[clip.trackType] = EDITOR_STATE.tracks[clip.trackType].filter((c) => c.id !== clip.id);
      EDITOR_STATE.selectedClipId = null;
    } else if (action === "paste" && EDITOR_STATE.clipboardClip) {
      addClip(EDITOR_STATE.clipboardClip.trackType, {
        ...EDITOR_STATE.clipboardClip,
        start: EDITOR_STATE.playhead
      });
    } else if (action === "split" && clip && clip.duration > 1) {
      const half = clip.duration / 2;
      clip.duration = half;
      addClip(clip.trackType, {
        ...clip,
        name: `${clip.name} (Part 2)`,
        start: clip.start + half,
        duration: half
      });
    } else if (action === "extract-audio" && clip) {
      addClip("audio", { name: `Audio: ${clip.name}`, start: clip.start, duration: clip.duration, kind: "audio" });
    } else if (action === "generate-subtitles" && clip) {
      addClip("overlay", { name: "Subtitles Track", start: clip.start, duration: clip.duration, kind: "text", text: "Auto Subtitles" });
    } else if (action === "delete" && clip) {
      EDITOR_STATE.tracks[clip.trackType] = EDITOR_STATE.tracks[clip.trackType].filter((c) => c.id !== clip.id);
      EDITOR_STATE.selectedClipId = null;
    }

    renderAllEditor();
  });
});

document.getElementById("left-tabs")?.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-tab]");
  if (!btn) return;
  document.querySelectorAll("#left-tabs .tab-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  EDITOR_STATE.activeTab = btn.getAttribute("data-tab");
  renderLeftTab();
});

document.getElementById("inspector-tabs")?.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-insp]");
  if (!btn) return;
  document.querySelectorAll("#inspector-tabs .insp-tab").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  EDITOR_STATE.inspectorTab = btn.getAttribute("data-insp");
  renderInspector();
});

document.getElementById("add-keyframe-btn")?.addEventListener("click", () => {
  EDITOR_STATE.keyframes.push({ time: EDITOR_STATE.playhead, props: { ...EDITOR_STATE.props } });
  renderTimeline();
});

document.getElementById("reset-props-btn")?.addEventListener("click", () => {
  pushHistory();
  EDITOR_STATE.props = {
    scale: 100,
    posX: 0,
    posY: 0,
    rotate: 0,
    opacity: 100,
    volume: 100,
    temp: 0,
    sat: 0,
    hue: 0,
    bright: 0,
    contrast: 0,
    highlights: 0,
    speed: 1,
    animPreset: "None",
    textContent: "pokite Title",
    fontFamily: "Arial",
    fontSize: 28,
    textColor: "#22e56b",
    presetStyle: "neon"
  };
  renderInspector();
  renderPreview();
});

document.getElementById("tl-split-btn")?.addEventListener("click", () => {
  const clip = findClipById(EDITOR_STATE.selectedClipId);
  if (!clip || clip.duration <= 1) return;
  pushHistory();
  const half = clip.duration / 2;
  clip.duration = half;
  addClip(clip.trackType, { ...clip, name: `${clip.name} (Split)`, start: clip.start + half, duration: half });
});

document.getElementById("tl-delete-btn")?.addEventListener("click", () => {
  const clip = findClipById(EDITOR_STATE.selectedClipId);
  if (!clip) return;
  pushHistory();
  EDITOR_STATE.tracks[clip.trackType] = EDITOR_STATE.tracks[clip.trackType].filter((c) => c.id !== clip.id);
  EDITOR_STATE.selectedClipId = null;
  renderAllEditor();
});

document.getElementById("tl-undo-btn")?.addEventListener("click", () => {
  const prev = EDITOR_STATE.history.pop();
  if (!prev) return;
  EDITOR_STATE.redoStack.push(JSON.stringify({
    tracks: EDITOR_STATE.tracks,
    props: EDITOR_STATE.props,
    keyframes: EDITOR_STATE.keyframes
  }));
  const parsed = JSON.parse(prev);
  EDITOR_STATE.tracks = parsed.tracks;
  EDITOR_STATE.props = parsed.props;
  EDITOR_STATE.keyframes = parsed.keyframes;
  renderAllEditor();
});

document.getElementById("tl-redo-btn")?.addEventListener("click", () => {
  const next = EDITOR_STATE.redoStack.pop();
  if (!next) return;
  const parsed = JSON.parse(next);
  EDITOR_STATE.tracks = parsed.tracks;
  EDITOR_STATE.props = parsed.props;
  EDITOR_STATE.keyframes = parsed.keyframes;
  renderAllEditor();
});

document.getElementById("zoom-in-btn")?.addEventListener("click", () => {
  EDITOR_STATE.zoom = Math.min(2.5, Number((EDITOR_STATE.zoom + 0.25).toFixed(2)));
  renderTimeline();
});

document.getElementById("zoom-out-btn")?.addEventListener("click", () => {
  EDITOR_STATE.zoom = Math.max(0.5, Number((EDITOR_STATE.zoom - 0.25).toFixed(2)));
  renderTimeline();
});

document.getElementById("timeline-ruler")?.addEventListener("click", (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const offsetX = Math.max(0, e.clientX - rect.left);
  EDITOR_STATE.playhead = Math.min(EDITOR_STATE.duration, Number((offsetX / (48 * EDITOR_STATE.zoom)).toFixed(2)));
  renderTimeline();
  renderPreview();
});

let playInterval = null;
playPauseBtn?.addEventListener("click", () => {
  EDITOR_STATE.isPlaying = !EDITOR_STATE.isPlaying;
  playPauseBtn.textContent = EDITOR_STATE.isPlaying ? "❚❚" : "▶";

  if (EDITOR_STATE.isPlaying) {
    playInterval = setInterval(() => {
      EDITOR_STATE.playhead = Number((EDITOR_STATE.playhead + 0.1).toFixed(2));
      if (EDITOR_STATE.playhead >= EDITOR_STATE.duration) {
        EDITOR_STATE.playhead = 0;
      }
      renderTimeline();
      renderPreview();
    }, 100);
  } else {
    clearInterval(playInterval);
  }
});

document.getElementById("fullscreen-btn")?.addEventListener("click", () => {
  const canvas = document.getElementById("preview-canvas");
  if (canvas?.requestFullscreen) canvas.requestFullscreen();
});

document.getElementById("open-export-btn")?.addEventListener("click", () => {
  exportStatusMsg.style.display = "none";
  exportModal.style.display = "grid";
});

document.getElementById("close-export-btn")?.addEventListener("click", () => {
  exportModal.style.display = "none";
});

document.getElementById("cancel-export-btn")?.addEventListener("click", () => {
  exportModal.style.display = "none";
});

document.getElementById("confirm-export-btn")?.addEventListener("click", () => {
  const name = document.getElementById("export-name").value.trim() || "pokite_video";
  const fmt = document.getElementById("export-format").value;
  const res = document.getElementById("export-resolution").value;
  exportStatusMsg.style.display = "block";
  exportStatusMsg.textContent = `Exporting "${name}.${fmt}" at ${res} with zero watermark (100% Free).`;
});

renderAllEditor();
