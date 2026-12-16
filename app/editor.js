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
  cropMode: false,
  history: [],
  redoStack: [],
  keyframes: [],
  markers: [],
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
    textContent: "pokite Caption",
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
const timelineMarkers = document.getElementById("timeline-markers");
const previewOverlayLayer = document.getElementById("preview-overlay-layer");
const previewVideo = document.getElementById("preview-video");
const previewImage = document.getElementById("preview-image");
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
    keyframes: EDITOR_STATE.keyframes,
    markers: EDITOR_STATE.markers
  }));
  if (EDITOR_STATE.history.length > 40) EDITOR_STATE.history.shift();
}

function addClip(trackType, clipData) {
  pushHistory();
  const id = `clip_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const clip = {
    id,
    trackType,
    name: clipData.name,
    start: Math.max(0, clipData.start ?? EDITOR_STATE.playhead),
    duration: Math.max(0.5, clipData.duration ?? 5),
    kind: clipData.kind || trackType,
    src: clipData.src || null,
    text: clipData.text || null,
    style: clipData.style || "neon",
    filterName: clipData.filterName || null,
    mirrored: false,
    reversed: false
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
        <p>Import video, image, or audio files (100% Free)</p>
        <input type="file" id="media-file-input" accept="video/*,image/*,audio/*" multiple hidden />
        <button type="button" id="choose-media-btn" class="btn-choose-file">Import Media</button>
      </div>
      <div class="prop-label-row"><span>Quick Timeline Clips</span></div>
      <div class="asset-grid-2">
        <div class="asset-tile" data-sample-video="Main Clip" data-kind="video">
          <div class="tile-preview">▶ MP4</div>
          <div class="tile-label">Main Clip (6s)</div>
        </div>
        <div class="asset-tile" data-sample-video="B-Roll Frame" data-kind="image">
          <div class="tile-preview">🖼 IMG</div>
          <div class="tile-label">B-Roll Frame (5s)</div>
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
        } else if (file.type.startsWith("image/")) {
          addClip("video", { name: file.name, duration: 5, src: url, kind: "image" });
        } else {
          addClip("video", { name: file.name, duration: 7, src: url, kind: "video" });
        }
      });
    });

    leftTabContent.querySelectorAll("[data-sample-video]").forEach((el) => {
      el.addEventListener("click", () => {
        addClip("video", {
          name: el.getAttribute("data-sample-video"),
          duration: 6,
          kind: el.getAttribute("data-kind") || "sample"
        });
      });
    });
    return;
  }

  if (tab === "audio") {
    leftTabContent.innerHTML = `
      <div class="prop-label-row"><span>Audio &amp; Sound Effects</span></div>
      <div class="asset-grid-2">
        <div class="asset-tile" data-audio="Synth Pulse">
          <div class="tile-preview">♪ 120 BPM</div>
          <div class="tile-label">Synth Pulse</div>
        </div>
        <div class="asset-tile" data-audio="Lo-Fi Chill">
          <div class="tile-preview">♫ Chill</div>
          <div class="tile-label">Lo-Fi Chill</div>
        </div>
        <div class="asset-tile" data-audio="Whoosh SFX">
          <div class="tile-preview">💨 SFX</div>
          <div class="tile-label">Whoosh SFX</div>
        </div>
        <div class="asset-tile" data-audio="Pop Beat">
          <div class="tile-preview">🎵 Beat</div>
          <div class="tile-label">Pop Beat</div>
        </div>
      </div>
    `;
    leftTabContent.querySelectorAll("[data-audio]").forEach((el) => {
      el.addEventListener("click", () => {
        addClip("audio", { name: el.getAttribute("data-audio"), duration: 7, kind: "audio" });
      });
    });
    return;
  }

  if (tab === "text") {
    leftTabContent.innerHTML = `
      <div class="prop-label-row"><span>Text Templates</span></div>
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

  if (tab === "captions") {
    leftTabContent.innerHTML = `
      <div class="import-dropzone">
        <p>Add timed captions to the overlay track and customize font, color &amp; size on the right</p>
        <div class="prop-group">
          <div class="prop-label-row"><span>Caption Text</span></div>
          <input type="text" id="caption-draft-input" class="prop-input" value="pokite Video Captions" />
        </div>
        <button type="button" id="generate-captions-btn" class="btn-choose-file">Generate Captions</button>
      </div>
    `;
    document.getElementById("generate-captions-btn")?.addEventListener("click", () => {
      const capText = (document.getElementById("caption-draft-input")?.value || "").trim() || "pokite Captions";
      EDITOR_STATE.props.textContent = capText;
      addClip("overlay", { name: `Caption: ${capText.slice(0, 18)}`, duration: 4.5, kind: "caption", text: capText });
    });
    return;
  }

  if (tab === "transitions") {
    leftTabContent.innerHTML = `
      <div class="prop-label-row"><span>Transitions</span></div>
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
      <div class="prop-label-row"><span>Stickers</span></div>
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
      <div class="prop-label-row"><span>Effects</span></div>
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
        <div class="prop-label-row"><span>Text / Caption</span></div>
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
      if (key === "textContent") {
        const sel = findClipById(EDITOR_STATE.selectedClipId);
        if (sel && (sel.kind === "text" || sel.kind === "caption")) {
          sel.text = val;
          sel.name = `${sel.kind === "caption" ? "Caption" : "Text"}: ${val.slice(0, 18)}`;
          renderTimeline();
        }
      }
      renderInspector();
      renderPreview();
    });
  });
}

function renderTimeline() {
  const pxPerSec = 48 * EDITOR_STATE.zoom;
  const trackDefs = [
    { key: "overlay", label: "Text / FX" },
    { key: "video", label: "Main Track" },
    { key: "audio", label: "Audio Track" }
  ];

  if (timelineMarkers) {
    timelineMarkers.innerHTML = EDITOR_STATE.markers.map((m) => `
      <div class="tl-marker" style="left:${m * pxPerSec}px;" title="Marker at ${m.toFixed(1)}s"></div>
    `).join("");
  }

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
            return `
              <div class="${cls}${extraCls}" data-clip-id="${c.id}" style="left:${left}px;width:${width}px;">
                <span class="trim-handle left" data-trim-side="left" data-clip-id="${c.id}"></span>
                <span class="tl-clip-title">${c.name}</span>
                <span class="trim-handle right" data-trim-side="right" data-clip-id="${c.id}"></span>
              </div>
            `;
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
    if (el.classList.contains("trim-handle")) return;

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

    el.addEventListener("mousedown", (e) => {
      if (e.button !== 0 || e.target.classList.contains("trim-handle")) return;
      const clipId = el.getAttribute("data-clip-id");
      const clip = findClipById(clipId);
      if (!clip) return;
      EDITOR_STATE.selectedClipId = clipId;
      const startX = e.clientX;
      const origStart = clip.start;

      function onMove(moveEv) {
        const dx = moveEv.clientX - startX;
        clip.start = Math.max(0, Number((origStart + dx / pxPerSec).toFixed(2)));
        renderTimeline();
        renderPreview();
      }
      function onUp() {
        document.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseup", onUp);
      }
      document.addEventListener("mousemove", onMove);
      document.addEventListener("mouseup", onUp);
    });
  });

  timelineTracks.querySelectorAll(".trim-handle").forEach((handle) => {
    handle.addEventListener("mousedown", (e) => {
      e.stopPropagation();
      const side = handle.getAttribute("data-trim-side");
      const clip = findClipById(handle.getAttribute("data-clip-id"));
      if (!clip) return;
      pushHistory();
      const startX = e.clientX;
      const origStart = clip.start;
      const origDur = clip.duration;

      function onMove(moveEv) {
        const dt = (moveEv.clientX - startX) / pxPerSec;
        if (side === "right") {
          clip.duration = Math.max(0.5, Number((origDur + dt).toFixed(2)));
        } else if (side === "left") {
          const newStart = Math.max(0, Math.min(origStart + origDur - 0.5, origStart + dt));
          clip.duration = Number((origDur + (origStart - newStart)).toFixed(2));
          clip.start = Number(newStart.toFixed(2));
        }
        renderTimeline();
        renderPreview();
      }
      function onUp() {
        document.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseup", onUp);
      }
      document.addEventListener("mousemove", onMove);
      document.addEventListener("mouseup", onUp);
    });
  });
}

function renderPreview() {
  const p = EDITOR_STATE.props;
  const allClips = getAllClips();
  playerEmptyHint.style.display = allClips.length === 0 ? "block" : "none";

  const activeClip = EDITOR_STATE.tracks.video.find(
    (c) => EDITOR_STATE.playhead >= c.start && EDITOR_STATE.playhead <= c.start + c.duration
  );

  const filterStr = [
    `brightness(${100 + p.bright}%)`,
    `contrast(${100 + p.contrast}%)`,
    `saturate(${100 + p.sat}%)`,
    `hue-rotate(${p.hue}deg)`
  ].join(" ");

  const scaleX = activeClip?.mirrored ? -(p.scale / 100) : (p.scale / 100);
  const transformStr = `translate(${p.posX}px, ${p.posY}px) scale(${scaleX}, ${p.scale / 100}) rotate(${p.rotate}deg)`;

  if (activeClip && activeClip.src && activeClip.kind === "image") {
    previewImage.style.display = "block";
    previewVideo.style.display = "none";
    previewImage.src = activeClip.src;
    previewImage.style.filter = filterStr;
    previewImage.style.opacity = String(p.opacity / 100);
    previewImage.style.transform = transformStr;
  } else if (activeClip && activeClip.src) {
    previewVideo.style.display = "block";
    previewImage.style.display = "none";
    if (previewVideo.src !== activeClip.src) {
      previewVideo.src = activeClip.src;
    }
    previewVideo.playbackRate = p.speed;
    previewVideo.style.filter = filterStr;
    previewVideo.style.opacity = String(p.opacity / 100);
    previewVideo.style.transform = transformStr;
  } else {
    previewVideo.style.display = "none";
    previewImage.style.display = "none";
  }

  const activeOverlays = EDITOR_STATE.tracks.overlay.filter(
    (c) => EDITOR_STATE.playhead >= c.start && EDITOR_STATE.playhead <= c.start + c.duration
  );

  previewOverlayLayer.innerHTML = activeOverlays.map((ov) => {
    if (ov.kind === "text" || ov.kind === "caption") {
      const bg = ov.kind === "caption" ? "rgba(0,0,0,0.68)" : "transparent";
      return `<div class="overlay-item" style="background:${bg};font-family:${p.fontFamily};font-size:${p.fontSize}px;color:${p.textColor};font-weight:800;">${ov.text || p.textContent}</div>`;
    }
    if (ov.kind === "sticker") {
      return `<div class="overlay-item" style="font-size:42px;">${ov.text || "⚡"}</div>`;
    }
    return `<div class="overlay-item" style="background:rgba(10,16,13,0.78);color:#22e56b;font-size:12px;">${ov.name}</div>`;
  }).join("");
}

function renderAllEditor() {
  renderLeftTab();
  renderInspector();
  renderTimeline();
  renderPreview();
}

function splitSelectedClip() {
  const clip = findClipById(EDITOR_STATE.selectedClipId);
  if (!clip) return;
  const splitAt = EDITOR_STATE.playhead > clip.start && EDITOR_STATE.playhead < clip.start + clip.duration
    ? EDITOR_STATE.playhead
    : clip.start + clip.duration / 2;
  const firstDur = Number((splitAt - clip.start).toFixed(2));
  const secondDur = Number((clip.start + clip.duration - splitAt).toFixed(2));
  if (firstDur < 0.3 || secondDur < 0.3) return;
  pushHistory();
  clip.duration = firstDur;
  addClip(clip.trackType, {
    ...clip,
    name: `${clip.name} (Split)`,
    start: splitAt,
    duration: secondDur
  });
}

function trimLeftOfPlayhead() {
  const clip = findClipById(EDITOR_STATE.selectedClipId);
  if (!clip) return;
  const cut = EDITOR_STATE.playhead;
  if (cut > clip.start && cut < clip.start + clip.duration) {
    pushHistory();
    clip.duration = Number((clip.start + clip.duration - cut).toFixed(2));
    clip.start = Number(cut.toFixed(2));
    renderAllEditor();
  }
}

function trimRightOfPlayhead() {
  const clip = findClipById(EDITOR_STATE.selectedClipId);
  if (!clip) return;
  const cut = EDITOR_STATE.playhead;
  if (cut > clip.start && cut < clip.start + clip.duration) {
    pushHistory();
    clip.duration = Number((cut - clip.start).toFixed(2));
    renderAllEditor();
  }
}

function openContextMenu(x, y) {
  contextMenu.style.display = "block";
  contextMenu.style.left = `${Math.min(window.innerWidth - 220, x)}px`;
  contextMenu.style.top = `${Math.min(window.innerHeight - 280, y)}px`;
}

document.addEventListener("click", () => {
  contextMenu.style.display = "none";
});

contextMenu.querySelectorAll("[data-ctx]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const action = btn.getAttribute("data-ctx");
    const clip = findClipById(EDITOR_STATE.selectedClipId);

    if (action === "copy" && clip) {
      EDITOR_STATE.clipboardClip = { ...clip };
    } else if (action === "cut" && clip) {
      pushHistory();
      EDITOR_STATE.clipboardClip = { ...clip };
      EDITOR_STATE.tracks[clip.trackType] = EDITOR_STATE.tracks[clip.trackType].filter((c) => c.id !== clip.id);
      EDITOR_STATE.selectedClipId = null;
      renderAllEditor();
    } else if (action === "paste" && EDITOR_STATE.clipboardClip) {
      addClip(EDITOR_STATE.clipboardClip.trackType, {
        ...EDITOR_STATE.clipboardClip,
        start: EDITOR_STATE.playhead
      });
    } else if (action === "split") {
      splitSelectedClip();
    } else if (action === "trim-left") {
      trimLeftOfPlayhead();
    } else if (action === "trim-right") {
      trimRightOfPlayhead();
    } else if (action === "extract-audio" && clip) {
      addClip("audio", { name: `Audio: ${clip.name}`, start: clip.start, duration: clip.duration, kind: "audio" });
    } else if (action === "generate-subtitles" && clip) {
      addClip("overlay", { name: "Auto Captions", start: clip.start, duration: clip.duration, kind: "caption", text: "Auto Captions" });
    } else if (action === "delete" && clip) {
      pushHistory();
      EDITOR_STATE.tracks[clip.trackType] = EDITOR_STATE.tracks[clip.trackType].filter((c) => c.id !== clip.id);
      EDITOR_STATE.selectedClipId = null;
      renderAllEditor();
    }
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
    textContent: "pokite Caption",
    fontFamily: "Arial",
    fontSize: 28,
    textColor: "#22e56b",
    presetStyle: "neon"
  };
  renderInspector();
  renderPreview();
});

document.getElementById("tl-split-btn")?.addEventListener("click", splitSelectedClip);
document.getElementById("tl-trim-left-btn")?.addEventListener("click", trimLeftOfPlayhead);
document.getElementById("tl-trim-right-btn")?.addEventListener("click", trimRightOfPlayhead);

document.getElementById("tl-delete-btn")?.addEventListener("click", () => {
  const clip = findClipById(EDITOR_STATE.selectedClipId);
  if (!clip) return;
  pushHistory();
  EDITOR_STATE.tracks[clip.trackType] = EDITOR_STATE.tracks[clip.trackType].filter((c) => c.id !== clip.id);
  EDITOR_STATE.selectedClipId = null;
  renderAllEditor();
});

document.getElementById("tl-marker-btn")?.addEventListener("click", () => {
  EDITOR_STATE.markers.push(EDITOR_STATE.playhead);
  renderTimeline();
});

document.getElementById("tl-freeze-btn")?.addEventListener("click", () => {
  const clip = findClipById(EDITOR_STATE.selectedClipId);
  addClip("video", {
    name: `Freeze: ${clip ? clip.name : "Frame"}`,
    start: EDITOR_STATE.playhead,
    duration: 2.5,
    kind: "freeze",
    src: clip?.src || null
  });
});

document.getElementById("tl-reverse-btn")?.addEventListener("click", () => {
  const clip = findClipById(EDITOR_STATE.selectedClipId);
  if (!clip) return;
  pushHistory();
  clip.reversed = !clip.reversed;
  clip.name = clip.reversed ? `${clip.name} [REV]` : clip.name.replace(" [REV]", "");
  renderTimeline();
});

document.getElementById("tl-mirror-btn")?.addEventListener("click", () => {
  const clip = findClipById(EDITOR_STATE.selectedClipId);
  if (!clip) return;
  pushHistory();
  clip.mirrored = !clip.mirrored;
  renderPreview();
});

document.getElementById("tl-rotate-btn")?.addEventListener("click", () => {
  pushHistory();
  EDITOR_STATE.props.rotate = (EDITOR_STATE.props.rotate + 90) % 360;
  renderInspector();
  renderPreview();
});

document.getElementById("tl-crop-btn")?.addEventListener("click", (e) => {
  EDITOR_STATE.cropMode = !EDITOR_STATE.cropMode;
  e.currentTarget.classList.toggle("active", EDITOR_STATE.cropMode);
  document.getElementById("preview-canvas")?.classList.toggle("crop-active", EDITOR_STATE.cropMode);
});

document.getElementById("tl-undo-btn")?.addEventListener("click", () => {
  const prev = EDITOR_STATE.history.pop();
  if (!prev) return;
  EDITOR_STATE.redoStack.push(JSON.stringify({
    tracks: EDITOR_STATE.tracks,
    props: EDITOR_STATE.props,
    keyframes: EDITOR_STATE.keyframes,
    markers: EDITOR_STATE.markers
  }));
  const parsed = JSON.parse(prev);
  EDITOR_STATE.tracks = parsed.tracks;
  EDITOR_STATE.props = parsed.props;
  EDITOR_STATE.keyframes = parsed.keyframes || [];
  EDITOR_STATE.markers = parsed.markers || [];
  renderAllEditor();
});

document.getElementById("tl-redo-btn")?.addEventListener("click", () => {
  const next = EDITOR_STATE.redoStack.pop();
  if (!next) return;
  const parsed = JSON.parse(next);
  EDITOR_STATE.tracks = parsed.tracks;
  EDITOR_STATE.props = parsed.props;
  EDITOR_STATE.keyframes = parsed.keyframes || [];
  EDITOR_STATE.markers = parsed.markers || [];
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

document.addEventListener("keydown", (e) => {
  if (document.getElementById("editor-view")?.style.display === "none") return;
  if (["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;

  if (e.code === "Space") {
    e.preventDefault();
    playPauseBtn?.click();
  } else if (e.key === "q" || e.key === "Q") {
    trimLeftOfPlayhead();
  } else if (e.key === "w" || e.key === "W") {
    trimRightOfPlayhead();
  } else if (e.key === "m" || e.key === "M") {
    EDITOR_STATE.markers.push(EDITOR_STATE.playhead);
    renderTimeline();
  } else if ((e.ctrlKey || e.metaKey) && (e.key === "b" || e.key === "B")) {
    e.preventDefault();
    splitSelectedClip();
  } else if ((e.ctrlKey || e.metaKey) && (e.key === "=" || e.key === "+")) {
    e.preventDefault();
    document.getElementById("zoom-in-btn")?.click();
  } else if ((e.ctrlKey || e.metaKey) && e.key === "-") {
    e.preventDefault();
    document.getElementById("zoom-out-btn")?.click();
  } else if (e.key === "Delete") {
    document.getElementById("tl-delete-btn")?.click();
  }
});

let playInterval = null;
playPauseBtn?.addEventListener("click", () => {
  EDITOR_STATE.isPlaying = !EDITOR_STATE.isPlaying;
  playPauseBtn.textContent = EDITOR_STATE.isPlaying ? "❚❚" : "▶";

  if (EDITOR_STATE.isPlaying) {
    playInterval = setInterval(() => {
      EDITOR_STATE.playhead = Number((EDITOR_STATE.playhead + 0.1 * EDITOR_STATE.props.speed).toFixed(2));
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
