
// ======================================
// StudyHub
// ======================================

const STORAGE_KEY = "studyhub-v2";

// ======================================
// Built-in Default Resources
// ======================================

const initialDefaults = [
    {
        name: "HCI Google Drive",
        url: "https://drive.google.com/drive/u/1/folders/19I5q0cg_EA6eNK85UHydZQBWqkRdpOAA",
        icon: "📁",
        cls: "ic-drive",
        src: "Google Drive"
    },
    {
        name: "Interaction Design: Beyond Human-Computer Interaction",
        url: "https://search.ebscohost.com/login.aspx?direct=true&db=cat08996a&AN=tamu.83648152.5bd6.307b.b4f2.ea32afb1713d&authtype=shib&site=eds-live&scope=site&custid=s8516548",
        icon: "📚",
        cls: "ic-book",
        src: "EBSCOhost"
    },
    {
        name: "Research Methods in Human Computer Interaction",
        url: "https://search.ebscohost.com/login.aspx?direct=true&db=cat08680a&AN=tauc.EBC4851896&authtype=shib&site=eds-live&scope=site&custid=s8516548",
        icon: "📖",
        cls: "ic-book",
        src: "EBSCOhost"
    }
];

// ======================================
// Initial Tasks
// ======================================

const initialTasks = [
    {
        name: "HCI Project",
        course: "CSCE 436",
        due: "Friday, 11:59 PM",
        dueLabel: "Fri",
        dueClass: "soon",
        lastWorked: "14 min ago",
        resources: [
            {
                name: "Essay Draft",
                url: "https://docs.google.com/document/d/1uBRblAHEp3ltozVSsfR9h8gigUsEN5czm0ji7cHNRRw/edit?tab=t.0#heading=h.gjdgxs",
                icon: "📄",
                cls: "ic-doc",
                src: "Google Docs"
            },
            {
                name: "Grading Rubric",
                url: "https://docs.google.com/document/d/1UH7tr-L7rQH_GD9B9naanFi_DI5E5l5mZJ4mdYo6aKg/edit?tab=t.0#heading=h.bc90ejow7iqj",
                icon: "📋",
                cls: "ic-doc",
                src: "Google Docs"
            },
            {
                name: "Research Paper 1",
                url: "https://www.sciencedirect.com/science/article/abs/pii/S0747563213000435?via%3Dihub",
                icon: "🔬",
                cls: "ic-research",
                src: "ScienceDirect"
            },
            {
                name: "Research Paper 2",
                url: "https://www.sciencedirect.com/science/article/abs/pii/S074756320500107X?via%3Dihub",
                icon: "🔬",
                cls: "ic-research",
                src: "ScienceDirect"
            }
        ]
    },
    {
        name: "Lab Report 3",
        course: "BIO 101",
        due: "Monday, 9:00 AM",
        dueLabel: "Mon",
        dueClass: "mid",
        lastWorked: "Not started",
        resources: []
    },
    {
        name: "Problem Set 3",
        course: "MATH 154",
        due: "Nov 2",
        dueLabel: "Nov 2",
        dueClass: "ok",
        lastWorked: "Not started",
        resources: []
    }
];

// ======================================
// Load and Save State
// ======================================

function loadState() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
            const parsed = JSON.parse(saved);

            if (
                Array.isArray(parsed.tasks) &&
                parsed.tasks.length > 0 &&
                Array.isArray(parsed.defaults)
            ) {
                return parsed;
            }
        }
    } catch (error) {
        console.warn("Could not load StudyHub data:", error);
    }

    return {
        tasks: JSON.parse(JSON.stringify(initialTasks)),
        defaults: JSON.parse(JSON.stringify(initialDefaults)),
        activeTask: "HCI Project"
    };
}

let state = loadState();

function saveState() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(state)
        );
    } catch (error) {
        console.warn("Could not save StudyHub data:", error);

        showToast("Changes could not be saved in this browser.");
    }
}

function getActiveTask() {
    return (
        state.tasks.find(
            task => task.name === state.activeTask
        ) || state.tasks[0]
    );
}

// ======================================
// DOM Elements
// ======================================

const taskList = document.getElementById("taskList");
const wsTitle = document.getElementById("wsTitle");
const wsSub = document.getElementById("wsSub");
const resumePill = document.getElementById("resumePill");

const grid = document.getElementById("resourceGrid");
const addBtn = document.getElementById("addResourceBtn");

const searchInput = document.getElementById("searchInput");

const resourceModal = document.getElementById("resourceModal");
const defaultList = document.getElementById("defaultList");
const modalSubtitle = document.getElementById("modalSubtitle");

const editorModal = document.getElementById("editorModal");
const editorTitle = document.getElementById("editorTitle");
const editorSubtitle = document.getElementById("editorSubtitle");

const resourceForm = document.getElementById("resourceForm");
const resourceName = document.getElementById("resourceName");
const resourceUrl = document.getElementById("resourceUrl");

const saveDefaultRow = document.getElementById("saveDefaultRow");
const saveAsDefault = document.getElementById("saveAsDefault");
const saveResourceBtn = document.getElementById("saveResourceBtn");

const taskModal = document.getElementById("taskModal");
const taskForm = document.getElementById("taskForm");

let editorMode = "manual";

let lastFocusedElement = null;

// ======================================
// Toast Notifications
// ======================================

const toast = document.getElementById("toast");
let toastTimer;

function showToast(message) {
    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2600);
}

// ======================================
// Utility Functions
// ======================================

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

function validUrl(url) {
    try {
        const parsed = new URL(url);

        return (
            parsed.protocol === "https:" ||
            parsed.protocol === "http:"
        );
    } catch {
        return false;
    }
}

function normalizeUrl(url) {
    try {
        return new URL(url.trim()).href;
    } catch {
        return url.trim();
    }
}

function sameUrl(first, second) {
    return normalizeUrl(first) === normalizeUrl(second);
}

// ======================================
// Automatic Resource Icons
// ======================================

function iconForUrl(url) {
    const host = new URL(url).hostname.toLowerCase();

    if (host === "drive.google.com") {
        return {
            icon: "📁",
            cls: "ic-drive",
            src: "Google Drive"
        };
    }

    if (host === "docs.google.com") {
        return {
            icon: "📄",
            cls: "ic-doc",
            src: "Google Docs"
        };
    }

    if (
        host === "ebscohost.com" ||
        host.endsWith(".ebscohost.com")
    ) {
        return {
            icon: "📚",
            cls: "ic-book",
            src: "EBSCOhost"
        };
    }

    if (host.includes("sciencedirect")) {
        return {
            icon: "🔬",
            cls: "ic-research",
            src: "ScienceDirect"
        };
    }

    if (host.includes("scholar.google")) {
        return {
            icon: "🔬",
            cls: "ic-research",
            src: "Google Scholar"
        };
    }

    if (host.includes("canvas")) {
        return {
            icon: "📋",
            cls: "ic-rubric",
            src: "Canvas"
        };
    }

    if (host === "github.com") {
        return {
            icon: "💻",
            cls: "ic-notes",
            src: "GitHub"
        };
    }

    if (
        host.includes("youtube.com") ||
        host === "youtu.be"
    ) {
        return {
            icon: "🎬",
            cls: "ic-rubric",
            src: "YouTube"
        };
    }

    if (host.includes("notion")) {
        return {
            icon: "📝",
            cls: "ic-notes",
            src: "Notion"
        };
    }

    return {
        icon: "🔗",
        cls: "ic-notes",
        src: "Link"
    };
}

// ======================================
// Render Sidebar Tasks
// ======================================


function renderTasks() {
    taskList.replaceChildren();

    const query = searchInput.value.trim().toLowerCase();

    state.tasks.forEach(task => {
        const matchesSearch =
            task.name.toLowerCase().includes(query) ||
            task.course.toLowerCase().includes(query) ||
            task.resources.some(resource =>
                resource.name.toLowerCase().includes(query) ||
                resource.src.toLowerCase().includes(query)
            );

        if (!matchesSearch) {
            return;
        }

        const div = createElement("div", "task");

        div.dataset.task = task.name;
        div.tabIndex = 0;
        div.setAttribute("role", "group");

        if (task.name === state.activeTask) {
            div.classList.add("active");
        }

        const top = createElement("div", "task-top");

        const name = createElement(
            "span",
            "task-name",
            task.name
        );

        const due = createElement(
            "span",
            `due ${task.dueClass}`,
            task.dueLabel
        );

        // Container for due date and delete button
        const actions = createElement(
            "div",
            "task-actions"
        );

        // Delete task button
        const deleteBtn = createElement(
            "button",
            "delete-task",
            "✕"
        );

        deleteBtn.type = "button";
        deleteBtn.title = "Delete task";

        deleteBtn.setAttribute(
            "aria-label",
            `Delete ${task.name}`
        );

        deleteBtn.addEventListener("click", event => {
            event.stopPropagation();
            deleteTask(task.name);
        });

        actions.append(due, deleteBtn);
        top.append(name, actions);

        const meta = createElement("div", "task-meta");

        const course = createElement(
            "span",
            "course-tag",
            task.course
        );

        meta.append(
            course,
            document.createTextNode(
                ` · ${task.resources.length} linked resources`
            )
        );

        div.append(top, meta);

        div.addEventListener("click", () => {
            switchTask(task.name);
        });

        div.addEventListener("keydown", event => {
            if (event.target !== div) {
                return;
            }

            if (
                event.key === "Enter" ||
                event.key === " "
            ) {
                event.preventDefault();
                switchTask(task.name);
            }
        });

        taskList.appendChild(div);
    });
}


// ======================================
// Switch Active Task
// ======================================

function switchTask(name) {
    const task = state.tasks.find(
        item => item.name === name
    );

    if (!task) {
        return;
    }

    state.activeTask = name;
    task.lastWorked = "Just now";

    searchInput.value = "";

    saveState();
    renderWorkspace();

    showToast(`Switched to "${name}"`);
}

// ======================================
// Render Workspace
// ======================================

function renderWorkspace() {
    const task = getActiveTask();

    state.activeTask = task.name;

    wsTitle.textContent = task.name;

    const dueText = task.due
        ? `Due ${task.due}`
        : "No due date";

    const workedText = task.lastWorked === "Not started"
        ? "Not started"
        : `Last worked ${task.lastWorked.toLowerCase()}`;

    wsSub.textContent =
        `${task.course} · ${dueText} · ${workedText}`;

    resumePill.textContent =
        `⏱ Resume "${task.name}" →`;

    renderTasks();
    renderResources();
}

// ======================================
// Render Resource Tiles
// ======================================

function renderResources() {
    grid.querySelectorAll(".tile:not(.add-tile)")
        .forEach(tile => tile.remove());

    const task = getActiveTask();

    const query = searchInput.value.trim().toLowerCase();

    task.resources.forEach((item, index) => {

        if (
            query &&
            !item.name.toLowerCase().includes(query) &&
            !item.src.toLowerCase().includes(query) &&
            !task.name.toLowerCase().includes(query) &&
            !task.course.toLowerCase().includes(query)
        ) {
            return;
        }

        const tile = createElement("div", "tile");

        tile.tabIndex = 0;

        tile.setAttribute(
            "aria-label",
            `Open ${item.name}`
        );

        const remove = createElement(
            "button",
            "tile-remove",
            "✕"
        );

        remove.title = "Remove resource";

        remove.setAttribute(
            "aria-label",
            `Remove ${item.name}`
        );

        const badge = createElement(
            "span",
            "tile-badge",
            "linked"
        );

        const icon = createElement(
            "div",
            `tile-icon ${item.cls}`,
            item.icon
        );

        const name = createElement(
            "div",
            "tile-name",
            item.name
        );

        const source = createElement(
            "div",
            "tile-src",
            item.src
        );

        tile.append(
            remove,
            badge,
            icon,
            name,
            source
        );

        function openResource() {
            if (validUrl(item.url)) {
                window.open(
                    item.url,
                    "_blank",
                    "noopener,noreferrer"
                );

                task.lastWorked = "Just now";
                saveState();
            }
        }

        tile.addEventListener("click", event => {
            if (event.target.closest(".tile-remove")) {
                return;
            }

            openResource();
        });

        tile.addEventListener("keydown", event => {
            if (
                event.target === tile &&
                (
                    event.key === "Enter" ||
                    event.key === " "
                )
            ) {
                event.preventDefault();
                openResource();
            }
        });

        remove.addEventListener("click", event => {
            event.stopPropagation();

            task.resources.splice(index, 1);

            saveState();
            renderWorkspace();

            showToast(
                `Removed "${item.name}" from "${task.name}"`
            );
        });

        grid.insertBefore(tile, addBtn);
    });
}

// ======================================
// Resume All Resources
// ======================================

function resumeActive() {
    const task = getActiveTask();

    const items = task.resources.filter(
        item => validUrl(item.url)
    );

    if (items.length === 0) {
        showToast(
            `"${task.name}" has no linked resources yet`
        );

        return;
    }

    let opened = 0;

    // Open synchronously during the click event.
    // Browsers may still block multiple tabs.

    items.forEach(item => {
        const tab = window.open(
            "about:blank",
            "_blank"
        );

        if (tab) {
            tab.opener = null;
            tab.location.href = item.url;
            opened++;
        }
    });

    task.lastWorked = "Just now";

    saveState();

    if (opened < items.length) {
        showToast(
            `Opened ${opened}/${items.length} resources. Allow pop-ups to open all.`
        );
    } else {
        showToast(
            `Reopened ${opened} resources for "${task.name}"`
        );
    }
}

resumePill.addEventListener("click", resumeActive);

// ======================================
// Modal Management
// ======================================

function openModal(modal) {
    const alreadyOpen = [
        resourceModal,
        editorModal,
        taskModal
    ].some(item => !item.hidden);

    if (!alreadyOpen) {
        lastFocusedElement = document.activeElement;
    }

    modal.hidden = false;

    document.body.style.overflow = "hidden";

    const firstInput = modal.querySelector(
        'input:not([type="checkbox"])'
    );

    const firstButton = modal.querySelector("button");

    if (firstInput) {
        firstInput.focus();
    } else if (firstButton) {
        firstButton.focus();
    }
}

function closeModal(modal, restoreFocus = true) {
    modal.hidden = true;

    const anyOpen = [
        resourceModal,
        editorModal,
        taskModal
    ].some(item => !item.hidden);

    if (!anyOpen) {
        document.body.style.overflow = "";

        if (
            restoreFocus &&
            lastFocusedElement &&
            lastFocusedElement.isConnected
        ) {
            lastFocusedElement.focus();
        }
    }
}

function closeEditor() {
    closeModal(editorModal, false);
    openResourcePicker();
}

// ======================================
// Add Resource Picker
// ======================================

function openResourcePicker() {
    const task = getActiveTask();

    modalSubtitle.textContent =
        `Add to ${task.name}`;

    renderDefaults();

    openModal(resourceModal);
}

addBtn.addEventListener("click", openResourcePicker);

document.getElementById("closeResourceModal")
    .addEventListener("click", () => {
        closeModal(resourceModal);
    });

// ======================================
// Render Default Resource Options
// ======================================

function renderDefaults() {
    defaultList.replaceChildren();

    const task = getActiveTask();

    if (state.defaults.length === 0) {
        const empty = createElement(
            "div",
            "empty-defaults",
            "No defaults yet. Click + New default to create one."
        );

        defaultList.appendChild(empty);

        return;
    }

    state.defaults.forEach((item, index) => {

        const alreadyAdded = task.resources.some(
            resource => sameUrl(resource.url, item.url)
        );

        const option = createElement(
            "div",
            "default-option"
        );

        const select = createElement(
            "button",
            "default-select"
        );

        const icon = createElement(
            "div",
            `tile-icon ${item.cls}`,
            item.icon
        );

        const info = createElement(
            "div",
            "default-info"
        );

        const name = createElement(
            "span",
            "default-name",
            item.name
        );

        const source = createElement(
            "span",
            "default-src",
            alreadyAdded
                ? `${item.src} · Already added`
                : item.src
        );

        info.append(name, source);

        const plus = createElement(
            "span",
            "default-plus",
            alreadyAdded ? "✓" : "+"
        );

        select.append(icon, info, plus);

        select.disabled = alreadyAdded;

        select.addEventListener("click", () => {
            addResourceToTask(item);
        });

        // Remove a resource from the reusable defaults.
        // This does not remove it from existing tasks.

        const removeDefault = createElement(
            "button",
            "delete-default",
            "✕"
        );

        removeDefault.title = "Remove from defaults";

        removeDefault.setAttribute(
            "aria-label",
            `Remove ${item.name} from defaults`
        );

        removeDefault.addEventListener("click", () => {
            const approved = confirm(
                `Remove "${item.name}" from default resources?`
            );

            if (!approved) {
                return;
            }

            state.defaults.splice(index, 1);

            saveState();
            renderDefaults();

            showToast(
                `Removed "${item.name}" from defaults`
            );
        });

        option.append(select, removeDefault);

        defaultList.appendChild(option);
    });
}

// ======================================
// Add Resource to Active Task
// ======================================

function addResourceToTask(item) {
    const task = getActiveTask();

    const duplicate = task.resources.some(
        resource => sameUrl(resource.url, item.url)
    );

    if (duplicate) {
        showToast("This resource is already linked.");

        return false;
    }

    task.resources.push({ ...item });

    task.lastWorked = "Just now";

    searchInput.value = "";

    saveState();

    renderWorkspace();
    renderDefaults();

    showToast(
        `Added "${item.name}" to "${task.name}"`
    );

    return true;
}

// ======================================
// Save a New Default
// ======================================

function addDefault(item) {
    const duplicate = state.defaults.some(
        resource => sameUrl(resource.url, item.url)
    );

    if (duplicate) {
        return false;
    }

    state.defaults.push({ ...item });

    saveState();

    return true;
}

// ======================================
// Resource Editor Modal
// ======================================

function openEditor(mode) {
    editorMode = mode;

    resourceForm.reset();

    if (mode === "default") {
        editorTitle.textContent = "Create a new default";

        editorSubtitle.textContent =
            "Save a reusable resource for any task.";

        saveResourceBtn.textContent = "Save default";

        saveDefaultRow.hidden = true;
    } else {
        editorTitle.textContent = "Add resource manually";

        editorSubtitle.textContent =
            `Add a custom link to ${getActiveTask().name}.`;

        saveResourceBtn.textContent = "Add resource";

        saveDefaultRow.hidden = false;
    }

    openModal(editorModal);

    closeModal(resourceModal, false);

    resourceName.focus();
}

document.getElementById("manualAddBtn")
    .addEventListener("click", () => {
        openEditor("manual");
    });

document.getElementById("newDefaultBtn")
    .addEventListener("click", () => {
        openEditor("default");
    });

document.getElementById("closeEditorModal")
    .addEventListener("click", closeEditor);

document.getElementById("cancelEditorBtn")
    .addEventListener("click", closeEditor);

// ======================================
// Submit Manual Resource or New Default
// ======================================

resourceForm.addEventListener("submit", event => {
    event.preventDefault();

    const name = resourceName.value.trim();

    const url = resourceUrl.value.trim();

    if (!name) {
        showToast("Please enter a resource name.");

        return;
    }

    if (!validUrl(url)) {
        showToast("Please enter a valid HTTP or HTTPS URL.");

        return;
    }

    const metadata = iconForUrl(url);

    const item = {
        name,
        url: normalizeUrl(url),
        ...metadata
    };

    // Create a reusable default without adding it
    // automatically to the current task.

    if (editorMode === "default") {
        if (!addDefault(item)) {
            showToast("This URL is already a default.");

            return;
        }

        closeEditor();

        showToast(`Saved "${name}" as a default`);

        return;
    }

    // Manually add a resource to the current task.

    const added = addResourceToTask(item);

    if (!added) {
        return;
    }

    // Optionally save the manual resource as a default.

    if (saveAsDefault.checked) {
        const saved = addDefault(item);

        if (saved) {
            showToast(
                `Added "${name}" and saved as a default`
            );
        }
    }

    closeEditor();
});

// ======================================
// New Task Modal
// ======================================

document.getElementById("newTaskBtn")
    .addEventListener("click", () => {
        taskForm.reset();

        openModal(taskModal);
    });

document.getElementById("closeTaskModal")
    .addEventListener("click", () => {
        closeModal(taskModal);
    });

document.getElementById("cancelTaskBtn")
    .addEventListener("click", () => {
        closeModal(taskModal);
    });

taskForm.addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("taskName")
        .value.trim();

    const course = document.getElementById("taskCourse")
        .value.trim() || "Unassigned";

    const due = document.getElementById("taskDue")
        .value.trim();

    if (!name) {
        showToast("Please enter a task name.");

        return;
    }

    const duplicate = state.tasks.some(
        task => task.name.toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {
        showToast("A task with this name already exists.");

        return;
    }

    const dueLabel = due
        ? due.split(",")[0].slice(0, 16)
        : "No due date";

    const task = {
        name,
        course,
        due,
        dueLabel,
        dueClass: "ok",
        lastWorked: "Not started",
        resources: []
    };

    state.tasks.push(task);

    state.activeTask = name;

    searchInput.value = "";

    saveState();
    renderWorkspace();

    closeModal(taskModal);

    showToast(`Created "${name}"`);
});

// ======================================
// Functional Search
// ======================================

searchInput.addEventListener("input", () => {
    renderTasks();
    renderResources();
});

// ======================================
// Close Modals by Clicking Outside
// ======================================

resourceModal.addEventListener("click", event => {
    if (event.target === resourceModal) {
        closeModal(resourceModal);
    }
});

editorModal.addEventListener("click", event => {
    if (event.target === editorModal) {
        closeEditor();
    }
});

taskModal.addEventListener("click", event => {
    if (event.target === taskModal) {
        closeModal(taskModal);
    }
});

// ======================================
// Modal Keyboard Controls
// ======================================

document.addEventListener("keydown", event => {
    const activeModal = !editorModal.hidden
        ? editorModal
        : !taskModal.hidden
            ? taskModal
            : !resourceModal.hidden
                ? resourceModal
                : null;

    if (!activeModal) {
        return;
    }

    if (event.key === "Escape") {
        if (activeModal === editorModal) {
            closeEditor();
        } else {
            closeModal(activeModal);
        }

        return;
    }

    // Keep keyboard focus inside the open modal.

    if (event.key === "Tab") {
        const focusable = Array.from(
            activeModal.querySelectorAll(
                'button:not(:disabled), input:not(:disabled), [tabindex="0"]'
            )
        ).filter(element =>
            element.getClientRects().length > 0
        );

        if (focusable.length === 0) {
            return;
        }

        const first = focusable[0];

        const last = focusable[focusable.length - 1];

        if (
            event.shiftKey &&
            document.activeElement === first
        ) {
            event.preventDefault();
            last.focus();
        } else if (
            !event.shiftKey &&
            document.activeElement === last
        ) {
            event.preventDefault();
            first.focus();
        }
    }
});


// ======================================
// Delete Task
// ======================================

function deleteTask(name) {
    const task = state.tasks.find(
        item => item.name === name
    );

    if (!task) return;

    // Prevent deleting the last remaining task
    if (state.tasks.length === 1) {
        showToast("You must have at least one task.");
        return;
    }

    // Remove the task
    state.tasks = state.tasks.filter(
        item => item.name !== name
    );

    // Switch tasks if the active task was removed
    if (state.activeTask === name) {
        state.activeTask = state.tasks[0].name;
    }

    searchInput.value = "";

    saveState();
    renderWorkspace();

    showToast(`Removed "${name}"`);
}


// ======================================
// Initial Render
// ======================================

renderWorkspace();
