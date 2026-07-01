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
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.remove("hidden");
    modal.setAttribute("aria-hidden", "false");
    modal.querySelector("button, input, select, textarea")?.focus();
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.add("hidden");
    modal.setAttribute("aria-hidden", "true");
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

  /* ─────────────────────────────────────────
     Projects index
  ───────────────────────────────────────── */

  async function loadIndex() {
    const host = qs("#project-list");
    if (!host) return;
    try {
      const response = await request(
        `/workspace/${workspaceId}/projects/myProjects`,
      );
      const projects = Array.isArray(response.data) ? response.data : [];
      host.innerHTML = projects.length
        ? projects
          .map(
            (project) => `
                <a class="
                " href="/dashboard/workspaces/${workspaceId}/projects/${project.id}">
                  <div class="card__head">
                    <h3>${escapeHtml(project.name)}</h3>
                    <span class="badge">${escapeHtml(project.status || `#${project.status_id}`)}</span>
                  </div>
                  <p class="muted">${escapeHtml(project.description || "No description")}</p>
                  <small>Start date: ${escapeHtml(project.start_date || "N/A")}</small>
                  <small>End date: ${escapeHtml(project.end_date || "N/A")}</small>
                </a>`,
          )
          .join("")
        : `<p class="muted">No projects yet.</p>`;
    } catch (err) {
      toast(err.message);
    }
  }

  loadIndex();

  /* ─────────────────────────────────────────
     Project templates
  ───────────────────────────────────────── */

  async function loadProjectTemplate() {
    const host = qs("#project-template-list");
    if (!host) return;
    try {
      const response = await request("/workspace/project/template");
      const templates = Array.isArray(response.data) ? response.data : [];
      host.innerHTML = templates.length
        ? templates
          .map(
            (t) =>
              `<option value="${escapeHtml(t.id)}">${escapeHtml(t.name)}</option>`,
          )
          .join("")
        : `<option disabled>No templates available</option>`;
    } catch (err) {
      toast(err.message);
    }
  }

  loadProjectTemplate();

  /* ─────────────────────────────────────────
     Create project
  ───────────────────────────────────────── */

  const createProjectForm = qs("#create-project-form");
  if (createProjectForm) {
    createProjectForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await request(`/workspace/${workspaceId}/projects`, {
          method: "POST",
          body: payloadFromForm(createProjectForm),
        });
        toast("Project created successfully");
        closeModal("create-project-modal");
        loadIndex();
      } catch (err) {
        toast(err.message);
      }
    });
  }

  /* ─────────────────────────────────────────
     1. Load project meta
  ───────────────────────────────────────── */

  async function loadProject() {
    const meta = qs("#project-meta");
    if (!meta) return;
    try {
      const response = await request(
        `/workspace/${workspaceId}/projects/myProjects`,
      );
      const project = (Array.isArray(response.data) ? response.data : []).find(
        (p) => p.id == projectId,
      );
      if (!project) return;
      meta.innerHTML = `
        <strong>${escapeHtml(project.name)}</strong> —
        ${escapeHtml(project.description || "No description")}
        <span style="margin-left:8px;" class="chip"> #${escapeHtml(String(project.status))}</span>`;
    } catch (err) {
      toast(err.message);
    }
  }

  /* ─────────────────────────────────────────
     2. Project roles
  ───────────────────────────────────────── */

  async function loadRoles() {
    try {
      const response = await request(
        `/workspace/${workspaceId}/projects/${projectId}/roles`,
      );
      const roles = Array.isArray(response.data) ? response.data : [];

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
     3. Board — sections + tasks
  ───────────────────────────────────────── */

  function renderTask(task) {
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
    try {
      const [sectionsRes, tasksRes] = await Promise.all([
        request(`/sections/project/${projectId}`),
        request(`/task/all/project/${projectId}`),
      ]);
      const sections = Array.isArray(sectionsRes.data) ? sectionsRes.data : [];
      const tasks = Array.isArray(tasksRes.data) ? tasksRes.data : [];

      if (!sections.length) {
        board.innerHTML = `<p class="muted">No sections yet. Create one to get started.</p>`;
        return;
      }

      board.innerHTML = sections
        .map((section) => {
          const sectionTasks = tasks.filter((t) => t.section_id === section.id);
          return `
            <div class="board-column" data-section-id="${section.id}"
                 style="--section-color:${escapeHtml(section.color || "#6366f1")}">
              <div class="board-column__head">
                <span class="board-column__title">${escapeHtml(section.name)}</span>
                <span class="board-column__count">Total Task ${sectionTasks.length}</span>
                <button class="button button--ghost button--sm" type="button" id="remove-section-${section.id}" data-section-id="${section.id}">
                  <i class="fas fa-trash">remove section</i>
                </button>

              </div>
              <div class="board-column__body">
                ${sectionTasks.length ? sectionTasks.map(renderTask).join("") : `<p class="muted">No tasks</p>`}
              </div>
            </div>`;
        })
        .join("");

      board.querySelectorAll(".task-row").forEach((row) => {
        row.addEventListener("click", () =>
          openTask(Number(row.dataset.taskId)),
        );
        row.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openTask(Number(row.dataset.taskId));
          }
        });
      });
      sections.forEach((section) => {
        bindRemoveSectionButtons(section.id);
      });
    } catch (err) {
      toast(err.message);
    }
  }

  /* ─────────────────────────────────────────
     4. Section form
  ───────────────────────────────────────── */

  function bindSectionForm() {
    const form = qs("#section-form");
    const swatch = qs("#section-color-swatch");
    const hex = qs("#section-color");
    if (!form) return;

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
     5. Section select (task form)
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

  // populate project member select dynamically based on project roles and members.
  async function populateProjectMemberSelect() {
    const select = qs("#task-assignee");
    if (!select) return;
    try {
      const response = await request(`/workspace/${workspaceId}/projects/${projectId}/members-short`);
      console.log("project member detaisl", response);

      const members = Array.isArray(response.data) ? response.data : [];
      select.innerHTML =
        `<option value="">— none —</option>` +
        members
          .map((m) => `<option value="${m.id}">${escapeHtml(m.name)}</option>`)
          .join("");
    } catch (_) {
      /* non-fatal */
    }
  }

  async function bindRemoveSectionButtons(sectionId) {
    console.log('Removing section', sectionId);
    const btn = qs(`#remove-section-${sectionId}`);
    console.log('Removing section btn', btn);
    if (!btn) return;
    btn.addEventListener("click", async () => {
      if (!confirm("Remove this section? This will also remove all tasks in it.")) return;
      try {
        await request(`/sections/delete/${sectionId}`, { method: "PATCH" });
        toast("Section removed");
        await loadBoard();
      } catch (err) {
        toast(err.message);
      }
    });

  }

  /* ─────────────────────────────────────────
     6. Task form
  ───────────────────────────────────────── */

  function bindTaskForm() {
    const form = qs("#task-form");
    if (!form) return;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await request(`/task/create/project/${projectId}`, {
          method: "POST",
          body: payloadFromForm(form),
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
     7. Task detail panel
  ───────────────────────────────────────── */

  async function openTask(taskId) {
    const panel = qs("#task-panel");
    if (!panel) return;
    try {
      const [taskRes, taskAssigneesRes, commentsRes, attachmentsRes] = await Promise.all([
        request(`/task/${taskId}`),
        request(`/task/${taskId}/assignees`),
        request(`/comments/${taskId}`),
        request(`/attachments/task/${taskId}`),
      ]);
      const task = taskRes.data;
      const taskAssignees = Array.isArray(taskAssigneesRes.data) ? taskAssigneesRes.data : [];
      const comments = Array.isArray(commentsRes.data) ? commentsRes.data : [];
      const attachments = Array.isArray(attachmentsRes.data)
        ? attachmentsRes.data
        : [];

      document.querySelectorAll(".task-row").forEach((row) => {
        const active = Number(row.dataset.taskId) === taskId;
        row.classList.toggle("is-selected", active);
        row.setAttribute("aria-pressed", active ? "true" : "false");
      });

      panel.innerHTML = `
        <div class="detail-grid">
          <div class="detail-cell">
            <span class="detail-cell__label">Title</span>
            <span class="detail-cell__value">${escapeHtml(task.title)}</span>
          </div>
          <div class="detail-cell">
            <span class="detail-cell__label">Status</span>
            <span class="detail-cell__value"><span class="badge">#S${escapeHtml(String(task.status_id))}</span></span>
          </div>
          <div class="detail-cell">
            <span class="detail-cell__label">Priority</span>
            <span class="detail-cell__value"><span class="badge">#P${escapeHtml(String(task.priority_id))}</span></span>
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

        <div class="panel-section">
          <div class="panel-section__head">
            <h4>Assignees</h4>
            <button class="button button--sm" type="button" id="open-assignee-modal"
                    aria-haspopup="dialog" aria-controls="assignee-modal">+ Assign</button>
          </div>
          <div id="td-assignees" class="assignee-list">
            ${taskAssignees.length
          ? taskAssignees.map((assignee) => `
                  <div class="assignee-row">
                    <span class="assignee-row__name">${escapeHtml(assignee.user_name || "Unknown")}</span>
                    <span class="assignee-row__email">${escapeHtml(assignee.email || "No email")}</span>
                    <button class="button button--danger button--sm" type="button" data-assignee-id="${escapeHtml(String(assignee.user_id))}">Remove</button>
                  </div>
                  
                `).join("")
          : `<p class="muted">No assignees yet.</p>`
        }
          </div>
        </div>

        <div class="panel-section">
          <div class="panel-section__head">
            <h4>Dependencies</h4>
            <button class="button button--sm" type="button" id="open-dep-modal"
                    aria-haspopup="dialog" aria-controls="dependency-modal">+ Link task</button>
          </div>
          <div id="td-deps" class="stack" style="gap:6px;">
            ${task.dependencies && task.dependencies.length
          ? task.dependencies.map((dep) => `
                  <div class="dependency-row">
                    <span class="dependency-row__id">#${escapeHtml(String(dep.id))}</span>
                    <span class="dependency-row__title">${escapeHtml(dep.title)}</span>
                  </div>
                `).join("")
          : `<p class="muted">No dependencies linked.</p>`
        }
          </div>
        </div>

        <div class="panel-section">
          <div class="panel-section__head"><h4>Attachments</h4></div>
          <div id="td-attachments" class="attachment-list" style="margin-bottom:8px;">
            ${attachments.length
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

        <div class="panel-section">
          <div class="panel-section__head"><h4>Comments</h4></div>
          <div id="td-comments" class="comment-list">
            ${comments.length
          ? comments
            .map(
              (c) => `
                      <div class="comment">
                        <div class="comment__meta">
                          <span class="comment__author">${escapeHtml(c.author_name || c.user_id || "Member")}</span>
                          <time class="comment__time">${escapeHtml(c.created_at?.slice(0, 16).replace("T", " ") || "")}</time>
                        </div>
                        <p>${escapeHtml(c.body_markdown)}</p>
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
          <button class="button button--danger button--sm" id="delete-task-btn"
                  type="button" data-task-id="${taskId}">Delete task</button>
        </div>`;

      panel.scrollIntoView({ behavior: "smooth", block: "nearest" });

      qs("#open-assignee-modal")?.addEventListener("click", () =>
        openModal("assignee-modal"),
      );
      qs("#open-dep-modal")?.addEventListener("click", () =>
        openModal("dependency-modal"),
      );

      bindAssigneeForm(taskId);
      bindCommentForm(taskId);
      bindAttachmentForm(taskId);
      bindDeleteTask(taskId);
      bindRemoveAssigneeButtons(taskId);
    } catch (err) {
      toast(err.message);
    }
  }


  // document.getElementById('post-assignee').addEventListener('click', () => {
  //   const select = document.getElementById('task-assignee');
  //   const selectedOptions = Array.from(select.selectedOptions);
  //   const assigneeList = document.getElementById('td-assignees');
  //   selectedOptions.forEach(option => {
  //     const assigneeRow = document.createElement('div');
  //     assigneeRow.className = 'assignee-row';
  //     assigneeRow.innerHTML = `
  //         <span class="avatar">${option.textContent.split(' ')[0][0]}${option.textContent.split(' ')[1][0]}</span>
  //         <span style="font-size:13px;">${option.textContent}</span>
  //         <button class="button button--ghost button--sm" style="margin-left:auto;" type="button">Remove</button>
  //       `;
  //     assigneeList.appendChild(assigneeRow);
  //   });
  //   closeModal('assignee-modal');
  // });

  function bindAssigneeForm(taskId) {
    const postbtn = qs("#post-assignee");
    if (!postbtn) return;
    postbtn.addEventListener("click", async (e) => {
      e.preventDefault();
      try {
        // const payload = payloadFromForm(form);
        // user_id - key for api request, but the select element has name="assignee" so we need to map it to user_id
        const select = qs("#task-assignee");
        if (!select) throw new Error("Assignee select not found");
        // only one assignee can be selected at a time, so we can just take the first selected option
        const selectedOption = select.selectedOptions[0];
        if (!selectedOption) throw new Error("No assignee selected");
        const payload = { user_id: Number(selectedOption.value) };
        console.log("payload", payload);
        payload.task_id = Number(taskId);
        await request(`/task/${taskId}/assignees`, { method: "POST", body: payload });
        toast("Assignee added");
        form.reset();
        openTask(taskId);
      } catch (err) {
        toast(err.message);
      }
    });
  }

  function bindRemoveAssigneeButtons(taskId) {
    const btn = qs("#td-assignees button[data-assignee-id]");
    if (!btn) return;
    btn.addEventListener("click", async () => {
      if (!confirm("Remove this assignee?")) return;
      const assigneeId = Number(btn.dataset.assigneeId);
      console.log('Removing assignee', assigneeId, 'from task', taskId);
      try {
        await request(`/task/${taskId}/assignees/${assigneeId}`, { method: "DELETE" });
        toast("Assignee removed");
        openTask(taskId);
      } catch (err) {
        toast(err.message);
      }
    });
  }


  /* ─────────────────────────────────────────
     8. Comment form
  ───────────────────────────────────────── */

  function bindCommentForm(taskId) {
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
        openTask(taskId);
      } catch (err) {
        toast(err.message);
      }
    });
  }

  /* ─────────────────────────────────────────
     9. Attachment form
  ───────────────────────────────────────── */

  function bindAttachmentForm(taskId) {
    const form = qs("#attachment-form");
    if (!form) return;
    form
      .querySelector("input[type=file]")
      ?.addEventListener("change", async () => {
        try {
          const data = new FormData(form);
          data.append("taskId", String(taskId));
          await request("/attachments", { method: "POST", body: data });
          toast("Attachment uploaded");
          openTask(taskId);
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
        await request(`/task/${taskId}`, { method: "PATCH" });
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
     11. Project invite form
  ───────────────────────────────────────── */

  function bindInviteForm() {
    const form = qs("#project-invite-form");
    if (!form) return;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await request(
          `/workspace/${workspaceId}/projects/${projectId}/invite`,
          {
            method: "POST",
            body: payloadFromForm(form),
          },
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
     12. Pending invitations
  ───────────────────────────────────────── */

  async function loadInvitations() {
    const container = qs("#project-invitations");
    if (!container) return;
    try {
      const response = await request(
        `/workspace/${workspaceId}/projects/${projectId}/invitation/status`,
      );
      const invitations = Array.isArray(response.data) ? response.data : [];
      console.log(invitations);

      container.innerHTML = invitations.length
        ? invitations
          .map(
            (inv) => `
                <div class="invite-row">
                  <div>
                    <div class="invite-row__email">${escapeHtml(inv.invited_user_name)}</div>
                    <div class="invite-row__meta">
                      Invited by ${escapeHtml(inv.invited_by_first_name + " " + inv.invited_by_last_name)} <br>
                      Invited as ${escapeHtml(inv.role_name || `#${inv.role_id}`)} |
                      ${escapeHtml(inv.created_at?.slice(0, 10) || "")}
                    </div>
                  </div>
                  <div style="display:flex;align-items:center;gap:8px;">
                    <span class="status-pill" data-status="${escapeHtml(inv.id)}">${escapeHtml(inv.status_name)}</span>
                    ${[
                inv.status_id === 1
                  ? `<button class="button button--ghost button--sm" type="button"
                                   style="color:var(--danger-500);"
                                   data-invite-id="${inv.id}" data-action="revoke">Revoke</button>`
                  : "",
              ].join("")}

                    ${inv.status_id === 4
                ? `<button class="button button--ghost button--sm" type="button"
                                   data-invite-id="${inv.id}" data-action="resend">Resend</button>`
                : ""
              }
                  </div>
                </div>`,
          )
          .join("")
        : `<p class="empty-state">No invitations yet. Invite a teammate to get started.</p>`;

      container.querySelectorAll("[data-action]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const { inviteId, action } = btn.dataset;
          try {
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
      /* non-fatal */
    }
  }

  /*-------------------------------------
    12. Project Members
  -------------------------------------*/
  async function loadProjectMembers() {
    const container = qs("#project-members");
    if (!container) return;

    try {
      const response = await request(
        `/workspace/${workspaceId}/projects/${projectId}/members`,
      );

      const members = Array.isArray(response.data) ? response.data : [];
      console.log("pro memebers:", members);

      container.innerHTML = members.length
        ? members
          .map((member) => {
            return `
                <div class="workspace-member-row" data-member-id="${member.id}">
                  <div class="workspace-member-info">
                    <div class="workspace-member-avatar">
                      ${member.avatar_url
                ? `<img src="${escapeHtml(member.avatar_url)}" alt="${escapeHtml(member.first_name)}">`
                : `<div class="avatar-placeholder">
                        ${escapeHtml(member.first_name.charAt(0) + member.last_name.charAt(0))}
                      </div>`
              }
                    </div>
                    <div class="workspace-member-details">
                      <div class="workspace-member-name">
                        ${escapeHtml(member.first_name)} ${escapeHtml(member.last_name)}
                      </div>
                      <div class="workspace-member-email">
                        ${escapeHtml(member.email)}
                      </div>
                      <div class="workspace-member-roles">
                        <span class="role-badge">${member.role_name}</span>
                      </div>
                    </div>
                  </div>
                  
                  ${member.is_owner
                ? `<span class="badge badge--primary">Owner</span>`
                : ""
              }
                </div>
              `;
          })
          .join("")
        : `<p class="empty-state">No members yet. Invite a teammate to get started.</p>`;
    } catch (err) {
      container.innerHTML = `<p class="empty-state error">Failed to load members.</p>`;
      console.error("Error loading project members:", err);
    }
  }

  /* ─────────────────────────────────────────
     13. Project role modal
  ───────────────────────────────────────── */

  /**
   * Turn "workspace:project:member:add" → "Member: Add"
   * Strips the leading "workspace" segment and title-cases the rest.
   */
  function formatPermissionLabel(raw) {
    const parts = raw.toLowerCase().split(":");
    const clean = parts[0] === "workspace" ? parts.slice(1) : parts;
    const action = clean[clean.length - 1];
    const scope = clean.slice(0, -1).join(" ");
    const label = scope ? `${scope}: ${action}` : action;
    return label.replace(/\b\w/g, (c) => c.toUpperCase());
  }

  async function loadPermissionsIntoRoleForm() {
    const grid = qs("#project-role-permissions-grid");
    if (!grid) return;

    grid.innerHTML = `<p class="muted">Loading permissions…</p>`;

    try {
      const response = await request(`/workspace/${workspaceId}/permissions`);
      const all = Array.isArray(response.data) ? response.data : [];

      // Normalise to plain strings, filter to project/task scope, deduplicate
      const seen = new Set();
      const perms = all
        .map((p) =>
          typeof p === "string" ? p : p.permission || p.key || p.name || "",
        )
        .filter((key) => {
          if (!key) return false;
          const k = key.toLowerCase();
          if (!(k.includes("project") || k.includes("task"))) return false;
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        })
        .sort();

      if (!perms.length) {
        grid.innerHTML = `<p class="muted">No permissions available.</p>`;
        return;
      }

      // Group by second colon-segment ("project" vs "task")
      const groups = {};
      perms.forEach((key) => {
        const parts = key.toLowerCase().split(":");
        const bucket = parts[1] || parts[0];
        (groups[bucket] = groups[bucket] || []).push(key);
      });

      grid.innerHTML = Object.entries(groups)
        .map(
          ([group, keys]) => `
          <div class="perm-group-label">${escapeHtml(group)}</div>
          ${keys
              .map(
                (key) => `
            <label class="perm-label">
              <input type="checkbox" name="permissions" value="${escapeHtml(key)}"
                     style="margin-top:2px;accent-color:var(--accent-600);" />
              ${escapeHtml(formatPermissionLabel(key))}
            </label>`,
              )
              .join("")}
        `,
        )
        .join("");
    } catch (err) {
      grid.innerHTML = `<p class="muted">Could not load permissions.</p>`;
      toast(err.message);
    }
  }

  async function bindRoleModal() {
    const openBtn = qs("#open-project-role-modal");
    if (openBtn) {
      openBtn.addEventListener("click", async () => {
        openModal("project-role-modal");
        await loadPermissionsIntoRoleForm();
      });
    }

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
        await request(`/workspace/${workspaceId}/projects/${projectId}/roles`, {
          method: "POST",
          body: { name: fd.get("name"), permissions: fd.getAll("permissions") },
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
      loadProjectMembers(),
      populateProjectMemberSelect(),
    ]);
    await loadBoard();
    bindSectionForm();
    bindTaskForm();
    bindInviteForm();
    await bindRoleModal();
    initKanban();
  }

  if (body.dataset.page === "projects-detail") init();
})();
