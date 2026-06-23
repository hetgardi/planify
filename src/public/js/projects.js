(function () {
  const { request, toast, escapeHtml, connectKanban, qs } = window.App;
  const body = document.body;
  const workspaceId = body.dataset.workspaceId;
  const projectId = body.dataset.projectId;

  /* ─────────────────────────────────────────
     Helpers
  ───────────────────────────────────────── */

  function payloadFromForm(form) {
    const payload = Object.fromEntries(new FormData(form).entries());
    Object.keys(payload).forEach((key) => {
      if (payload[key] === "") delete payload[key];
    });
    return payload;
  }

  function openModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.remove("hidden");
    m.setAttribute("aria-hidden", "false");
    m.querySelector("button,input,select,textarea")?.focus();
<<<<<<< HEAD
  }

  function closeModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.add("hidden");
    m.setAttribute("aria-hidden", "true");
  }

  /* Close on backdrop click or Escape */
  document.querySelectorAll(".modal-overlay").forEach((overlay) => {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal(overlay.id);
=======
  }

  function closeModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.add("hidden");
    m.setAttribute("aria-hidden", "true");
  }

  /* Close on backdrop click or Escape */
  document.querySelectorAll(".modal-overlay").forEach((overlay) => {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal(overlay.id);
    });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    document
      .querySelectorAll(".modal-overlay:not(.hidden)")
      .forEach((m) => closeModal(m.id));
  });

  async function loadIndex() {
    const host = qs("#project-list");
    const workspaceId = body.dataset.workspaceId;
    try {
      const response = await request(
        `/workspace/${workspaceId}/projects/myProjects`,
      );
      const projects = Array.isArray(response.data) ? response.data : [];
      if (host) {
        host.innerHTML = projects.length
          ? projects
              .map(
                (project) => `
            <a class="card" href="/dashboard/workspaces/${workspaceId}/projects/${project.id}">
              <div class="card__head">
                <h3>${escapeHtml(project.name)}</h3>
                <span class="badge">${escapeHtml(project.status || `#${project.status_id}`)}</span>
              </div>
              <p class="muted">${escapeHtml(project.description || "No description")}</p>
              <small>Start date: ${escapeHtml(project.start_date || "N/A")}</small>
              <small>End date: ${escapeHtml(project.end_date || "N/A")}</small>
              <div class="project-members">
                
              </div>
            </a>
          `,
              )
              .join("")
          : `<p class="muted">No projects yet.</p>`;
      }
    } catch (error) {
      toast(error.message);
    }
  }

  loadIndex();

  // load project template
  async function loadProjectTemplate() {
    const host = qs("#project-template-list");
    if (!host) return;
    try {
      const response = await request("/workspace/project/template");
      console.log("Project Template ", response.data);
      const projectTemplate = Array.isArray(response.data) ? response.data : [];
      host.innerHTML = projectTemplate.length
        ? projectTemplate
            .map(
              (temp) => `
          <option value="${escapeHtml(temp.id)}">${escapeHtml(temp.name)}</option>
        `,
            )
            .join("")
        : `<p class="muted">No project templates yet.</p>`;
    } catch (error) {
      toast(error.message);
    }
  }

  loadProjectTemplate();

  // creat project
  const creatProjectForm = qs("#create-project-form");
  if (creatProjectForm) {
    creatProjectForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const payload = payloadFromForm(creatProjectForm);
      try {
        await request(`/workspace/${workspaceId}/projects`, {
          method: "POST",
          body: payload,
        });
        toast("Project created successfully");
        closeModal("create-project-modal");
        loadIndex();
      } catch (error) {
        toast(error.message);
      }
>>>>>>> development
    });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    document
      .querySelectorAll(".modal-overlay:not(.hidden)")
      .forEach((m) => closeModal(m.id));
  });

  /* ─────────────────────────────────────────
     1.  Load project meta
  ───────────────────────────────────────── */

  async function loadProject() {
    const meta = qs("#project-meta");
    try {
<<<<<<< HEAD
      const response = await request(`/workspace/${workspaceId}/projects`);
      console.log("response.data", response.data);
      const project = response.data;
=======
      const response = await request(
        `/workspace/${workspaceId}/projects/myProjects`,
      );
      console.log("response.data", response.data);
      const project = response.data.find((p) => p.id == projectId);
>>>>>>> development
      if (meta) {
        meta.innerHTML = `
          <strong>${escapeHtml(project.name)}</strong> —
          ${escapeHtml(project.description || "No description")}
          <span style="margin-left:8px;" class="chip">Status #${escapeHtml(String(project.status_id))}</span>
        `;
      }
    } catch (err) {
      toast(err.message);
    }
  }

<<<<<<< HEAD
  loadProject();

=======
>>>>>>> development
  /* ─────────────────────────────────────────
     2.  Load project roles → chips + invite select
  ───────────────────────────────────────── */

  async function loadRoles() {
    // TODO: replace with your actual roles endpoint for project scope
    // e.g. request(`/workspace/${workspaceId}/projects/${projectId}/roles`)
    try {
<<<<<<< HEAD
      const response = await request(`/workspace/${workspaceId}/roles`);
=======
      const response = await request(
        `/workspace/${workspaceId}/projects/${projectId}/roles`,
      );
>>>>>>> development
      const roles = Array.isArray(response.data) ? response.data : [];

      /* Chips */
      const chipsEl = qs("#project-roles");
      if (chipsEl) {
        chipsEl.innerHTML = roles.length
          ? roles
              .map(
                (role) => `
            <span class="chip" data-role="${escapeHtml(role.name.toLowerCase())}">
              ${escapeHtml(role.name)}
              <span class="chip__count">${role.member_count ?? ""}</span>
            </span>`,
              )
              .join("")
          : `<p class="muted">No roles yet.</p>`;
      }

      /* Invite role select */
      const select = qs("#project-invite-role");
      if (select) {
        select.innerHTML = roles
          .map(
            (role) =>
              `<option value="${role.id}">${escapeHtml(role.name)}</option>`,
          )
          .join("");
      }
    } catch (err) {
      toast(err.message);
    }
  }

  /* ─────────────────────────────────────────
     3.  Board — sections + tasks
         (stubs left for you to fill per your existing pattern)
  ───────────────────────────────────────── */

  function renderTask(task) {
    // TODO: map status_id / priority_id / task_type_id to labels + badge classes
    // same as your existing renderTask; copy it here once you have the lookups
    return `
      <div class="task-row" data-task-id="${task.id}" tabindex="0"
           role="button" aria-pressed="false">
        <span class="task-row__title">${escapeHtml(task.title)}</span>
        <span class="task-row__meta">
          <span class="badge">#P${escapeHtml(String(task.priority_id))}</span>
          <span class="badge">#S${escapeHtml(String(task.status_id))}</span>
        </span>
      </div>`;
  }

  async function loadBoard() {
    const board = qs("#board");
    if (!board) return;

    // TODO: same as your existing loadBoard — copy it in, wiring up renderTask above
    // Left as stub so you can drop your implementation in directly:
    /*
    const [sectionsRes, tasksRes] = await Promise.all([
      request(`/sections/project/${projectId}`),
      request(`/task/all/project/${projectId}`),
    ]);
    const sections = Array.isArray(sectionsRes.data) ? sectionsRes.data : [];
    const tasks    = Array.isArray(tasksRes.data)    ? tasksRes.data    : [];
    // ... build columns HTML using renderTask, inject into board ...
    // ... attach click handlers to [data-task-id] nodes calling openTask ...
    */
    board.innerHTML = `<p class="muted">Board loading — plug in your loadBoard implementation here.</p>`;
  }

  /* ─────────────────────────────────────────
     4.  Section form
  ───────────────────────────────────────── */

  function bindSectionForm() {
    const form = qs("#section-form");
    const swatch = qs("#section-color-swatch");
    const hex = qs("#section-color");
    if (!form) return;

    /* Keep swatch ↔ hex text in sync */
    swatch?.addEventListener("input", () => {
      if (hex) hex.value = swatch.value;
    });
    hex?.addEventListener("input", () => {
      if (/^#[0-9a-fA-F]{6}$/.test(hex.value) && swatch)
        swatch.value = hex.value;
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        const payload = payloadFromForm(form);
        payload.project_id = Number(projectId);
        payload.workspace_id = Number(workspaceId);
        await request("/sections/create", { method: "POST", body: payload });
        toast("Section created");
        form.reset();
        await loadBoard();
        await populateSectionSelect();
      } catch (err) {
        toast(err.message);
      }
    });
  }

  /* ─────────────────────────────────────────
     5.  Task form — section <select> population
  ───────────────────────────────────────── */

  async function populateSectionSelect() {
    const select = qs("#task-section");
    if (!select) return;
    try {
      const response = await request(`/sections/project/${projectId}`);
      const sections = Array.isArray(response.data) ? response.data : [];
      select.innerHTML =
        `<option value="">— none —</option>` +
        sections
          .map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`)
          .join("");
    } catch (_) {
      /* non-fatal */
    }
  }

  /* ─────────────────────────────────────────
     6.  Task form
  ───────────────────────────────────────── */

  function bindTaskForm() {
    const form = qs("#task-form");
    if (!form) return;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        const payload = payloadFromForm(form);
        await request(`/task/create/project/${projectId}`, {
          method: "POST",
          body: payload,
        });
        toast("Task created");
        form.reset();
        await loadBoard();
      } catch (err) {
        toast(err.message);
      }
    });
  }

  /* ─────────────────────────────────────────
     7.  Task detail panel
  ───────────────────────────────────────── */

  async function openTask(taskId) {
    const panel = qs("#task-panel");
    if (!panel) return;

    try {
      const [taskRes, commentsRes, attachmentsRes] = await Promise.all([
        request(`/task/${taskId}`),
        request(`/comments/${taskId}`),
        request(`/attachments/task/${taskId}`),
      ]);
      const task = taskRes.data;
      const comments = Array.isArray(commentsRes.data) ? commentsRes.data : [];
      const attachments = Array.isArray(attachmentsRes.data)
        ? attachmentsRes.data
        : [];

      /* Highlight selected row */
      document.querySelectorAll(".task-row").forEach((r) => {
        r.classList.toggle("is-selected", Number(r.dataset.taskId) === taskId);
        r.setAttribute(
          "aria-pressed",
          Number(r.dataset.taskId) === taskId ? "true" : "false",
        );
      });

      /* TODO: replace raw IDs with label lookups (status, priority, type) once you have maps */
      panel.innerHTML = `
        <div class="detail-grid">
          <div class="detail-cell">
            <span class="detail-cell__label">Title</span>
            <span class="detail-cell__value">${escapeHtml(task.title)}</span>
          </div>
          <div class="detail-cell">
            <span class="detail-cell__label">Status</span>
            <span class="detail-cell__value">
              <span class="badge">#S${escapeHtml(String(task.status_id))}</span>
            </span>
          </div>
          <div class="detail-cell">
            <span class="detail-cell__label">Priority</span>
            <span class="detail-cell__value">
              <span class="badge">#P${escapeHtml(String(task.priority_id))}</span>
            </span>
          </div>
          <div class="detail-cell">
            <span class="detail-cell__label">Type</span>
            <span class="detail-cell__value">#T${escapeHtml(String(task.task_type_id))}</span>
          </div>
          <div class="detail-cell">
            <span class="detail-cell__label">Section</span>
            <span class="detail-cell__value">${task.section_id ? `#${task.section_id}` : "—"}</span>
          </div>
          <div class="detail-cell">
            <span class="detail-cell__label">Task ID</span>
            <span class="detail-cell__value" style="font-family:var(--font-mono);font-size:12px;">#${escapeHtml(String(task.id))}</span>
          </div>
        </div>

        <!-- Assignees -->
        <div class="panel-section">
          <div class="panel-section__head">
            <h4>Assignees</h4>
            <button class="button button--sm" type="button" id="open-assignee-modal"
                    aria-haspopup="dialog" aria-controls="assignee-modal">+ Assign</button>
          </div>
          <div id="td-assignees" class="assignee-list">
            <!-- TODO: load from /task/${taskId}/assignees -->
            <p class="muted">No assignees yet.</p>
          </div>
        </div>

        <!-- Dependencies -->
        <div class="panel-section">
          <div class="panel-section__head">
            <h4>Dependencies</h4>
            <button class="button button--sm" type="button" id="open-dep-modal"
                    aria-haspopup="dialog" aria-controls="dependency-modal">+ Link task</button>
          </div>
          <div id="td-deps" class="stack" style="gap:6px;">
            <!-- TODO: load from /task/${taskId}/dependencies -->
            <p class="muted">No dependencies linked.</p>
          </div>
        </div>

        <!-- Attachments -->
        <div class="panel-section">
          <div class="panel-section__head"><h4>Attachments</h4></div>
          <div id="td-attachments" class="attachment-list" style="margin-bottom:8px;">
            ${
              attachments.length
                ? attachments
                    .map(
                      (a) => `
                  <div class="attachment-row">
                    <span class="attachment-row__icon">📄</span>
                    <span class="attachment-row__name">${escapeHtml(a.fileName || a.file_name || "Attachment")}</span>
                    <span class="attachment-row__size">${escapeHtml(String(a.size || ""))}</span>
                    <a class="button button--ghost button--sm" href="${escapeHtml(a.url || "#")}" target="_blank">Download</a>
                  </div>`,
                    )
                    .join("")
                : `<p class="muted">No attachments yet.</p>`
            }
          </div>
          <form id="attachment-form" class="form" data-task-id="${taskId}">
            <label class="upload-zone" tabindex="0" role="button" aria-label="Upload file">
              <input type="file" name="file" class="visually-hidden" required />
              ↑ Drop files here or click to upload
            </label>
          </form>
        </div>

        <!-- Comments -->
        <div class="panel-section">
          <div class="panel-section__head"><h4>Comments</h4></div>
          <div id="td-comments" class="comment-list">
            ${
              comments.length
                ? comments
                    .map(
                      (c) => `
                  <div class="comment">
                    <div class="comment__meta">
                      <span class="comment__author">${escapeHtml(c.author_name || c.user_id || "Member")}</span>
                      <time class="comment__time">${escapeHtml(c.created_at?.slice(0, 16).replace("T", " ") || "")}</time>
                    </div>
                    ${escapeHtml(c.body_markdown)}
                  </div>`,
                    )
                    .join("")
                : `<p class="muted">No comments yet.</p>`
            }
          </div>
          <div class="comment-input-row">
            <textarea id="new-comment" placeholder="Add a comment…" aria-label="New comment"></textarea>
            <button class="button button--primary" id="post-comment" type="button">Post</button>
          </div>
        </div>

        <div class="panel-section" style="display:flex;justify-content:flex-end;padding-top:4px;">
          <button class="button button--danger button--sm" id="delete-task-btn" type="button"
                  data-task-id="${taskId}">Delete task</button>
        </div>
      `;

      panel.scrollIntoView({ behavior: "smooth", block: "nearest" });

      /* Re-bind dynamic modal buttons */
      qs("#open-assignee-modal")?.addEventListener("click", () =>
        openModal("assignee-modal"),
      );
      qs("#open-dep-modal")?.addEventListener("click", () =>
        openModal("dependency-modal"),
      );

      bindCommentForm(taskId, openTask);
      bindAttachmentForm(taskId, openTask);
      bindDeleteTask(taskId);
    } catch (err) {
      toast(err.message);
    }
  }

  /* ─────────────────────────────────────────
     8.  Comment form
  ───────────────────────────────────────── */

  function bindCommentForm(taskId, reopen) {
    const postBtn = qs("#post-comment");
    const textarea = qs("#new-comment");
    if (!postBtn || !textarea) return;
    postBtn.addEventListener("click", async () => {
      if (!textarea.value.trim()) return;
      try {
        await request(`/comments/${taskId}`, {
          method: "POST",
          body: { body_markdown: textarea.value.trim() },
        });
        toast("Comment added");
        reopen(taskId);
      } catch (err) {
        toast(err.message);
      }
    });
  }

  /* ─────────────────────────────────────────
     9.  Attachment form
  ───────────────────────────────────────── */

  function bindAttachmentForm(taskId, reopen) {
    const form = qs("#attachment-form");
    if (!form) return;
    /* Auto-submit when a file is picked */
    form
      .querySelector("input[type=file]")
      ?.addEventListener("change", async () => {
        try {
          const data = new FormData(form);
          data.append("taskId", String(taskId));
          await request("/attachments", { method: "POST", body: data });
          toast("Attachment uploaded");
          reopen(taskId);
        } catch (err) {
          toast(err.message);
        }
      });
  }

  /* ─────────────────────────────────────────
     10. Delete task
  ───────────────────────────────────────── */

  function bindDeleteTask(taskId) {
    const btn = qs("#delete-task-btn");
    if (!btn) return;
    btn.addEventListener("click", async () => {
      if (!confirm("Delete this task? This cannot be undone.")) return;
      try {
        // TODO: replace with your delete endpoint
        await request(`/task/${taskId}`, { method: "DELETE" });
        toast("Task deleted");
        qs("#task-panel").innerHTML =
          `<p class="muted">Select a task to see its details.</p>`;
        await loadBoard();
      } catch (err) {
        toast(err.message);
      }
    });
  }

  /* ─────────────────────────────────────────
     11. Project-level invite form
  ───────────────────────────────────────── */

  function bindInviteForm() {
    const form = qs("#project-invite-form");
    if (!form) return;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        // TODO: replace with your project-invite endpoint
        // e.g. /workspace/${workspaceId}/projects/${projectId}/invite
        const payload = payloadFromForm(form);
        await request(
          `/workspace/${workspaceId}/projects/${projectId}/invite`,
          { method: "POST", body: payload },
        );
        toast("Invite sent");
        form.reset();
        await loadInvitations();
      } catch (err) {
        toast(err.message);
      }
    });
  }

  /* ─────────────────────────────────────────
     12. Pending invitations list
  ───────────────────────────────────────── */

  async function loadInvitations() {
    const container = qs("#project-invitations");
    if (!container) return;
    try {
      // TODO: replace with your project-invitations endpoint
      const response = await request(
<<<<<<< HEAD
        `/workspace/${workspaceId}/projects/${projectId}/invitations`,
      );
=======
        `/workspace/${workspaceId}/projects/${projectId}/invitation/pending `,
      );
      console.log("Pending Invite : ", response);
>>>>>>> development
      const invitations = Array.isArray(response.data) ? response.data : [];
      container.innerHTML = invitations.length
        ? invitations
            .map(
              (inv) => `
          <div class="invite-row">
            <div>
              <div class="invite-row__email">${escapeHtml(inv.email)}</div>
              <div class="invite-row__meta">Invited as ${escapeHtml(inv.role_name || `#${inv.role_id}`)} · ${escapeHtml(inv.created_at?.slice(0, 10) || "")}</div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="status-pill" data-status="${escapeHtml(inv.status)}">${escapeHtml(inv.status)}</span>
              ${
                inv.status === "pending"
                  ? `<button class="button button--ghost button--sm" type="button"
                       data-invite-id="${inv.id}" data-action="resend">Resend</button>
                     <button class="button button--ghost button--sm" type="button"
                       style="color:var(--danger-500);"
                       data-invite-id="${inv.id}" data-action="revoke">Revoke</button>`
                  : ""
              }
            </div>
          </div>`,
            )
            .join("")
        : `<p class="empty-state">No invitations yet. Invite a teammate to get started.</p>`;

      /* Bind resend / revoke */
      container.querySelectorAll("[data-action]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const { inviteId, action } = btn.dataset;
          try {
            // TODO: wire up your resend/revoke endpoints
            await request(
              `/workspace/${workspaceId}/projects/${projectId}/invitations/${inviteId}/${action}`,
              { method: "POST" },
            );
            toast(`Invite ${action}d`);
            await loadInvitations();
          } catch (err) {
            toast(err.message);
          }
        });
      });
    } catch (_) {
      /* non-fatal — endpoint may not exist yet */
    }
  }

  /* ─────────────────────────────────────────
     13. Create project role modal
  ───────────────────────────────────────── */

  function bindRoleModal() {
    qs("#open-project-role-modal")?.addEventListener("click", () =>
      openModal("project-role-modal"),
    );
    qs("#close-project-role-modal")?.addEventListener("click", () =>
      closeModal("project-role-modal"),
    );
    qs("#cancel-project-role-modal")?.addEventListener("click", () =>
      closeModal("project-role-modal"),
    );

    const form = qs("#project-role-form");
    if (!form) return;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        const fd = new FormData(form);
        const payload = {
          name: fd.get("name"),
          permissions: fd.getAll("permissions"),
        };
        // TODO: replace with your project-role creation endpoint
        await request(`/workspace/${workspaceId}/projects/${projectId}/roles`, {
          method: "POST",
          body: payload,
        });
        toast("Role created");
        closeModal("project-role-modal");
        form.reset();
        await loadRoles();
      } catch (err) {
        toast(err.message);
      }
    });
  }

  /* ─────────────────────────────────────────
     14. Kanban real-time
  ───────────────────────────────────────── */

  function initKanban() {
    connectKanban(projectId, {
      cardMoved: loadBoard,
      columnUpdated: loadBoard,
    });
  }

  /* ─────────────────────────────────────────
     Boot
  ───────────────────────────────────────── */

  async function init() {
    await Promise.all([
      loadProject(),
      loadRoles(),
      populateSectionSelect(),
      loadInvitations(),
    ]);
    await loadBoard();
    bindSectionForm();
    bindTaskForm();
    bindInviteForm();
    bindRoleModal();
    initKanban();
  }

  if (body.dataset.page === "projects-detail") init();
})();
