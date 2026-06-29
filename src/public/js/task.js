(function () {
  const { request, toast, escapeHtml } = window.App;

  const body = document.body;
  const workspaceId = body.dataset.workspaceId;
  const projectId = body.dataset.projectId;

  /* ─────────────────────────────────────────
     Lookup maps
     TODO: if you have these in a shared
     constants file, import from there instead
  ───────────────────────────────────────── */
  const PRIORITY = {
    1: { label: "Low", cls: "pill-low" },
    2: { label: "Medium", cls: "pill-medium" },
    3: { label: "High", cls: "pill-high" },
    4: { label: "Urgent", cls: "pill-urgent" },
  };

  const TASK_TYPE = {
    1: { label: "Bug", color: "#d4453c" },
    2: { label: "Story", color: "#3c4ee3" },
    3: { label: "Task", color: "#1f9d6c" },
    4: { label: "Epic", color: "#c47f17" },
    5: { label: "Subtask", color: "#a8adba" },
  };

  const STATUS = {
    1: { label: "Todo", cls: "pill-todo" },
    2: { label: "In progress", cls: "pill-inprogress" },
    3: { label: "Review", cls: "pill-review" },
    4: { label: "Done", cls: "pill-done" },
  };

  // bar colours for gantt rows (cycles)
  const BAR_COLORS = [
    "#3c4ee3",
    "#1f9d6c",
    "#c47f17",
    "#d4453c",
    "#4a3aa7",
    "#0f6e56",
    "#993c1d",
    "#085041",
  ];

  /* ─────────────────────────────────────────
     State
  ───────────────────────────────────────── */
  let _tasks = [];
  let _sections = [];
  let _activeView = "gantt";

  /* ─────────────────────────────────────────
     Boot
  ───────────────────────────────────────── */
  async function init() {
    console.log("Start");
    bindToggle();
    await loadData();
    render(_activeView);
  }

  /* ─────────────────────────────────────────
     Data fetch
  ───────────────────────────────────────── */
  async function loadData() {
    try {
      const [sectionsRes, tasksRes] = await Promise.all([
        request(`/sections/project/${projectId}`),
        request(`/task/all/project/${projectId}`),
      ]);

      _sections = Array.isArray(sectionsRes.data) ? sectionsRes.data : [];
      _tasks = Array.isArray(tasksRes.data) ? tasksRes.data : [];

      // stitch section name onto each task
      const sectionMap = Object.fromEntries(
        _sections.map((s) => [String(s.id), s.name]),
      );
      _tasks.forEach((t) => {
        t._sectionName = t.section_id
          ? sectionMap[String(t.section_id)] || "Backlog"
          : "Backlog";
        // parse JSON assignees if your backend returns them aggregated
        if (typeof t.assignees === "string") {
          try {
            t.assignees = JSON.parse(t.assignees).filter(Boolean);
          } catch (_) {
            t.assignees = [];
          }
        }
        t.assignees = t.assignees || [];
      });
    } catch (err) {
      toast(err.message);
      showError("gantt-root");
      showError("kanban-root");
      showError("list-root", true);
    }
  }

  /* ─────────────────────────────────────────
     View toggle
  ───────────────────────────────────────── */
  function bindToggle() {
    document.querySelectorAll("[data-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        _activeView = btn.dataset.view;

        document.querySelectorAll("[data-view]").forEach((b) => {
          b.classList.remove("active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-selected", "true");

        document
          .querySelectorAll(".view")
          .forEach((v) => v.classList.remove("active"));
        document.getElementById("view-" + _activeView).classList.add("active");

        render(_activeView);
      });
    });
  }

  function render(view) {
    if (view === "gantt") renderGantt();
    if (view === "kanban") renderKanban();
    if (view === "list") renderList();
  }

  /* ─────────────────────────────────────────
     GANTT
  ───────────────────────────────────────── */
  function renderGantt() {
    const root = document.getElementById("gantt-root");
    const withDates = _tasks.filter((t) => t.start_date && t.due_date);

    if (!_tasks.length) {
      root.innerHTML = emptyHtml("No tasks yet.");
      return;
    }
    if (!withDates.length) {
      root.innerHTML = emptyHtml("No tasks have start and due dates set.");
      return;
    }

    const rangeStart = Math.min(
      ...withDates.map((t) => +new Date(t.start_date)),
    );
    const rangeEnd = Math.max(...withDates.map((t) => +new Date(t.due_date)));
    const totalMs = rangeEnd - rangeStart || 1;
    const today = Date.now();
    const todayPct = (((today - rangeStart) / totalMs) * 100).toFixed(2);
    const showToday = today >= rangeStart && today <= rangeEnd;

    // build month labels spanning the range
    const months = [];
    const cur = new Date(rangeStart);
    cur.setDate(1);
    while (+cur <= rangeEnd) {
      months.push(
        cur.toLocaleString("default", { month: "short", year: "2-digit" }),
      );
      cur.setMonth(cur.getMonth() + 1);
    }
    if (!months.length) months.push("");

    const gridCols = months
      .map(() => '<div class="g-grid-col"></div>')
      .join("");
    const monthHtml = months
      .map((m) => `<span class="g-month">${escapeHtml(m)}</span>`)
      .join("");

    const rows = withDates.map((task, i) => {
      const s = +new Date(task.start_date);
      const e = +new Date(task.due_date);
      const left = (((s - rangeStart) / totalMs) * 100).toFixed(2);
      const width = Math.max(1.5, ((e - s) / totalMs) * 100).toFixed(2);
      const color = BAR_COLORS[i % BAR_COLORS.length];
      const pLabel = PRIORITY[task.priority_id]?.label || "";
      const sLabel = STATUS[task.status_id]?.label || "";
      const pct = Number(task.progress_pct || 0);

      return `
        <div class="g-row">
          <div class="g-name-cell">
            <div class="g-title" title="${escapeHtml(task.title)}">${escapeHtml(task.title)}</div>
            <div class="g-sub">${escapeHtml(pLabel)} · ${escapeHtml(sLabel)}</div>
          </div>
          <div class="g-track">
            <div class="g-grid">${gridCols}</div>
            ${showToday ? `<div class="g-today" style="left:${todayPct}%"></div>` : ""}
            <div class="g-bar" style="left:${left}%;width:${width}%;background:${color};"
                 title="${escapeHtml(task.title)}: ${escapeHtml(task.start_date)} → ${escapeHtml(task.due_date)}">
              <div class="g-bar-progress" style="width:${pct}%"></div>
              <span class="g-bar-label">${escapeHtml(task.title)}</span>
            </div>
          </div>
        </div>`;
    });

    // tasks without dates — show below as plain list
    const noDates = _tasks.filter((t) => !t.start_date || !t.due_date);
    const noDatesHtml = noDates.length
      ? `<div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border);">
           <div style="font-size:11px;font-weight:600;color:var(--hint);text-transform:uppercase;letter-spacing:.05em;margin-bottom:6px;">No dates set</div>
           ${noDates.map((t) => `<div class="g-no-date">— ${escapeHtml(t.title)}</div>`).join("")}
         </div>`
      : "";

    root.innerHTML = `
      <div class="gantt-head">
        <div class="g-label-col">Task</div>
        <div class="g-months">${monthHtml}</div>
      </div>
      ${rows.join("")}
      ${noDatesHtml}
    `;
  }

  /* ─────────────────────────────────────────
     KANBAN
  ───────────────────────────────────────── */
  function renderKanban() {
    const root = document.getElementById("kanban-root");

    if (!_tasks.length) {
      root.innerHTML = emptyHtml("No tasks yet.");
      return;
    }

    // group by section name (preserves section order from _sections)
    const sectionNames = [..._sections.map((s) => s.name)];
    // also add any section names seen in tasks but not in _sections (edge case)
    _tasks.forEach((t) => {
      if (!sectionNames.includes(t._sectionName))
        sectionNames.push(t._sectionName);
    });
    // always show Backlog first if present
    const ordered = ["Backlog", ...sectionNames.filter((n) => n !== "Backlog")];
    const unique = [...new Set(ordered)];

    const cols = unique
      .map((secName) => {
        const tasks = _tasks.filter((t) => t._sectionName === secName);
        if (!tasks.length) return "";

        return `
        <div class="k-col">
          <div class="k-col-head">
            <span class="k-col-name">${escapeHtml(secName)}</span>
            <span class="k-col-count">${tasks.length}</span>
          </div>
          ${tasks.map((t) => kCard(t)).join("")}
        </div>`;
      })
      .join("");

    root.innerHTML = cols || emptyHtml("No tasks yet.");
  }

  function kCard(task) {
    const p = PRIORITY[task.priority_id] || { label: "—", cls: "pill-low" };
    const ty = TASK_TYPE[task.task_type_id] || { label: "Task", color: "#888" };
    const s = STATUS[task.status_id] || { label: "—", cls: "pill-todo" };
    const assigneeAvatars = task.assignees
      .slice(0, 3)
      .map(
        (a) =>
          `<span class="avatar-xs" title="${escapeHtml(a.name || "")}">${escapeHtml(initials(a.name || a.user_id))}</span>`,
      )
      .join("");

    return `
      <div class="k-card" data-task-id="${task.id}">
        <div class="k-card-title">${escapeHtml(task.title)}</div>
        <div class="k-card-foot">
          <span class="pill ${p.cls}">${escapeHtml(p.label)}</span>
          <span class="pill" style="background:var(--bg);color:var(--muted);border:1px solid var(--border);gap:4px;">
            <span class="type-dot" style="background:${ty.color};"></span>
            ${escapeHtml(ty.label)}
          </span>
          <span class="pill ${s.cls}">${escapeHtml(s.label)}</span>
          ${assigneeAvatars}
        </div>
      </div>`;
  }

  /* ─────────────────────────────────────────
     LIST
  ───────────────────────────────────────── */
  function renderList() {
    const root = document.getElementById("list-root");

    if (!_tasks.length) {
      root.innerHTML = `<tbody><tr><td colspan="7">${emptyHtml("No tasks yet.")}</td></tr></tbody>`;
      return;
    }

    const rows = _tasks
      .map((task) => {
        const p = PRIORITY[task.priority_id] || { label: "—", cls: "pill-low" };
        const ty = TASK_TYPE[task.task_type_id] || {
          label: "Task",
          color: "#888",
        };
        const s = STATUS[task.status_id] || { label: "—", cls: "pill-todo" };
        const pct = Number(task.progress_pct || 0);
        const assigneeAvatars = task.assignees
          .slice(0, 3)
          .map(
            (a) =>
              `<span class="avatar-xs" title="${escapeHtml(a.name || "")}">${escapeHtml(initials(a.name || a.user_id))}</span>`,
          )
          .join("");

        return `
        <tr data-task-id="${task.id}">
          <td>${escapeHtml(task.title)}</td>
          <td>
            <span style="display:inline-flex;align-items:center;gap:4px;">
              <span class="type-dot" style="background:${ty.color};"></span>
              ${escapeHtml(ty.label)}
            </span>
          </td>
          <td><span class="pill ${s.cls}">${escapeHtml(s.label)}</span></td>
          <td><span class="pill ${p.cls}">${escapeHtml(p.label)}</span></td>
          <td>
            <div class="progress-bar">
              <div class="progress-track">
                <div class="progress-fill" style="width:${pct}%"></div>
              </div>
              <span class="progress-label">${Math.round(pct)}%</span>
            </div>
          </td>
          <td style="color:var(--hint);font-family:var(--mono);font-size:11px;">
            ${escapeHtml(task.due_date || "—")}
          </td>
          <td style="display:flex;gap:3px;align-items:center;">
            ${assigneeAvatars || '<span style="color:var(--hint);">—</span>'}
          </td>
        </tr>`;
      })
      .join("");

    root.innerHTML = `
      <thead>
        <tr>
          <th>Title</th>
          <th>Type</th>
          <th>Status</th>
          <th>Priority</th>
          <th>Progress</th>
          <th>Due</th>
          <th>Assignees</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>`;
  }

  /* ─────────────────────────────────────────
     Helpers
  ───────────────────────────────────────── */
  function emptyHtml(msg) {
    return `<div class="state-msg">
      <i class="ti ti-mood-empty" aria-hidden="true"></i>
      ${escapeHtml(msg)}
    </div>`;
  }

  function showError(rootId, isTable) {
    const el = document.getElementById(rootId);
    if (!el) return;
    const html = emptyHtml("Failed to load tasks.");
    el.innerHTML = isTable
      ? `<tbody><tr><td colspan="7">${html}</td></tr></tbody>`
      : html;
  }

  function initials(name) {
    if (!name) return "?";
    return String(name)
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  }

  /* ─────────────────────────────────────────
     Run
  ───────────────────────────────────────── */
  if (
    body.dataset.page === "tasks-index" ||
    body.dataset.page === "tasks-detail"
  )
    init();
})();
