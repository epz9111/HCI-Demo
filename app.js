
// ---- Per-task bundled contexts (task name -> array of {name, url, icon, cls, src}) ----
const contexts = {
    "HCI Project": [
        { name: "Essay Draft", url: "https://docs.google.com/document/d/1uBRblAHEp3ltozVSsfR9h8gigUsEN5czm0ji7cHNRRw/edit?tab=t.0#heading=h.gjdgxs", icon: "📄", cls: "ic-doc", src: "Google Docs" },
        { name: "Grading Rubric", url: "https://docs.google.com/document/d/1UH7tr-L7rQH_GD9B9naanFi_DI5E5l5mZJ4mdYo6aKg/edit?tab=t.0#heading=h.bc90ejow7iqj", icon: "📋", cls: "ic-doc", src: "Google Docs" },
        { name: "Research Paper 1", url: "https://www.sciencedirect.com/science/article/abs/pii/S0747563213000435?via%3Dihub", icon: "🔬", cls: "ic-research", src: "ScienceDirect" },
        { name: "Research Paper 2", url: "https://www.sciencedirect.com/science/article/abs/pii/S074756320500107X?via%3Dihub", icon: "🔬", cls: "ic-research", src: "ScienceDirect" }
    ],
    "Lab Report 3": [],
    "Problem Set 3": []
};

let activeTask = "HCI Project";

// ---- Toast helper ----
const toast = document.getElementById("toast");
let toastTimer;
function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

const taskList = document.getElementById("taskList");
const wsTitle = document.getElementById("wsTitle");
const wsSub = document.getElementById("wsSub");
const resumePill = document.getElementById("resumePill");
const grid = document.getElementById("resourceGrid");
const addBtn = document.getElementById("addResourceBtn");

// ---- Render the resource tiles for the active task ----
function renderResources() {
    grid.querySelectorAll(".tile:not(.add-tile)").forEach((t) => t.remove());
    const items = contexts[activeTask] || [];
    items.forEach((item, index) => {
        const tile = document.createElement("div");
        tile.className = "tile";
        tile.innerHTML = `
      <button class="tile-remove" title="Remove resource">✕</button>
      <span class="tile-badge">synced</span>
      <div class="tile-icon ${item.cls}">${item.icon}</div>
      <div class="tile-name">${item.name}</div>
      <div class="tile-src">${item.src}</div>`;

        // open the link when the tile (but not the remove button) is clicked
        if (item.url) {
            tile.addEventListener("click", (e) => {
                if (e.target.closest(".tile-remove")) return;
                window.open(item.url, "_blank");
            });
        }

        // remove this resource from the task's context
        tile.querySelector(".tile-remove").addEventListener("click", (e) => {
            e.stopPropagation();
            contexts[activeTask].splice(index, 1);
            renderResources();
            showToast(`Removed "${item.name}" from "${activeTask}"`);
        });

        grid.insertBefore(tile, addBtn);
    });
}

// ---- Open the whole bundled context for the active task ----
function resumeActive() {
    const items = contexts[activeTask] || [];
    const withUrls = items.filter((i) => i.url);
    if (withUrls.length === 0) {
        showToast(`"${activeTask}" has no linked resources yet`);
        return;
    }
    showToast(`Reopening ${withUrls.length} resources for "${activeTask}"…`);
    withUrls.forEach((i, idx) => setTimeout(() => window.open(i.url, "_blank"), idx * 250));
}

// ---- Task items: switch the active workspace ----
taskList.addEventListener("click", (e) => {
    const task = e.target.closest(".task");
    if (!task) return;
    taskList.querySelectorAll(".task").forEach((t) => t.classList.remove("active"));
    task.classList.add("active");
    activeTask = task.dataset.task;
    wsTitle.textContent = activeTask;
    wsSub.textContent = `${task.dataset.course} · ${task.dataset.due} · Last worked just now`;
    resumePill.textContent = `⏱ Resume "${activeTask}" →`;
    renderResources();
    showToast(`Switched to "${activeTask}"`);
});

// ---- Resume & Resume all ----
resumePill.addEventListener("click", resumeActive);

// ---- New Task (prompts for real details) ----
document.getElementById("newTaskBtn").addEventListener("click", () => {
    const name = prompt("Task name:");
    if (!name) return;
    const course = prompt("Course (optional):", "Unassigned") || "Unassigned";
    const due = prompt("Due date (optional):", "No due date") || "No due date";

    contexts[name] = [];

    const div = document.createElement("div");
    div.className = "task";
    div.dataset.task = name;
    div.dataset.course = course;
    div.dataset.due = `Due ${due}`;
    div.innerHTML = `
    <div class="task-top">
      <span class="task-name">${name}</span>
      <span class="due ok">${due}</span>
    </div>
    <div class="task-meta"><span class="course-tag">${course}</span> · 0 linked apps</div>`;
    taskList.appendChild(div);
    showToast(`Created "${name}"`);
});

// ---- Add resource (prompts for name + real URL) ----
function iconForUrl(url) {
    if (url.includes("docs.google.com")) return { icon: "📄", cls: "ic-doc", src: "Google Docs" };
    if (url.includes("sciencedirect") || url.includes("scholar")) return { icon: "🔬", cls: "ic-research", src: "Research" };
    if (url.includes("canvas")) return { icon: "📋", cls: "ic-rubric", src: "Canvas" };
    return { icon: "🔗", cls: "ic-notes", src: "Link" };
}

addBtn.addEventListener("click", () => {
    const name = prompt("Resource name:");
    if (!name) return;
    const url = prompt("Paste the link (URL):", "https://");
    if (!url || url === "https://") { showToast("No link added"); return; }

    const meta = iconForUrl(url);
    const item = { name, url, icon: meta.icon, cls: meta.cls, src: meta.src };
    if (!contexts[activeTask]) contexts[activeTask] = [];
    contexts[activeTask].push(item);
    renderResources();
    showToast(`Added "${name}" to "${activeTask}"`);
});

// ---- Initial render ----
renderResources();
