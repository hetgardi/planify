(function () {
  const { request, toast, escapeHtml, connectKanban, qs } = window.App;
  const body = document.body;
  const page = body.dataset.page;

  function payloadFromForm(form) {
    const payload = Object.fromEntries(new FormData(form).entries());
    Object.keys(payload).forEach((key) => {
      if (payload[key] === "") delete payload[key];
    });
    return payload;
  }

  async function loadIndex() {
    const host = qs("#project-list");
    const workspaceId = body.dataset.workspaceId;
    try {
      const response = await request(`/workspace/${workspaceId}/projects/myProjects`);
      const projects = Array.isArray(response.data) ? response.data : [];
      if (host) {
        host.innerHTML = projects.length
          ? projects.map((project) => `
            <a class="card" href="/dashboard/workspaces/${workspaceId}/projects/${project.id}">
              <div class="card__head">
                <h3>${escapeHtml(project.name)}</h3>
                <span class="badge">${escapeHtml(project.status || `#${project.status_id}`)}</span>
              </div>
              <p class="muted">${escapeHtml(project.description || "No description")}</p>
            </a>
          `).join("")
          : `<p class="muted">No projects yet.</p>`;
      }
    } catch (error) {
      toast(error.message);
    }
  }

  function bindCreateForm() {
    const form = qs("#project-form");
    if (!form) return;
    const workspaceId = body.dataset.workspaceId;
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        await request(`/workspace/${workspaceId}/projects`, {
          method: "POST",
          body: payloadFromForm(form),
        });
        window.location.href = `/dashboard/workspaces/${workspaceId}/projects`;
      } catch (error) {
        toast(error.message);
      }
    });
  }

  async function loadDetail() {
    const workspaceId = body.dataset.workspaceId;
    const projectId = body.dataset.projectId;
    const meta = qs("#project-meta");
    const board = qs("#board");
    const panel = qs("#task-panel");
    connectKanban(projectId, { cardMoved: loadBoard, columnUpdated: loadBoard });

    async function loadProject() {
      const response = await request(`/workspace/${workspaceId}/projects/${projectId}`);
      const project = response.data;
      if (meta) {
        meta.innerHTML = `
          <div><strong>${escapeHtml(project.name)}</strong></div>
          <div>${escapeHtml(project.description || "No description")}</div>
          <div class="chips">
            <span class="chip">Template #${escapeHtml(project.template_type_id)}</span>
            <span class="chip">Visibility #${escapeHtml(project.visibility_type_id)}</span>
            <span class="chip">Status #${escapeHtml(project.status_id)}</span>
          </div>
        `;
      }
    }

    async function loadBoard() {
      const [sectionsResponse, tasksResponse] = await Promise.all([
        request(`/sections/project/${projectId}`),
        request(`/task/all/project/${projectId}`),
      ]);
      const sections = Array.isArray(sectionsResponse.data) ? sectionsResponse.data : [];
      const tasks = Array.isArray(tasksResponse.data) ? tasksResponse.data : [];
      const orphanTasks = tasks.filter((task) => !task.section_id);

      if (board) {
        const columns = [];
        if (orphanTasks.length) {
          columns.push(`
            <div class="column" data-section-id="">
              <div class="column__head">
                <strong>Backlog</strong>
                <span class="badge">${orphanTasks.length}</span>
              </div>
              ${orphanTasks.map(renderTask).join("")}
            </div>
          `);
        }
        sections.forEach((section) => {
          const sectionTasks = tasks.filter((task) => Number(task.section_id) === Number(section.id));
          columns.push(`
            <div class="column" data-section-id="${section.id}">
              <div class="column__head">
                <strong>${escapeHtml(section.name)}</strong>
                <span class="badge">${sectionTasks.length}</span>
              </div>
              ${sectionTasks.map(renderTask).join("") || `<p class="muted">No tasks</p>`}
            </div>
          `);
        });
        board.innerHTML = columns.length ? columns.join("") : `<p class="muted">No sections yet.</p>`;

        board.querySelectorAll("[data-task-id]").forEach((node) => {
          node.addEventListener("click", () => openTask(Number(node.dataset.taskId), projectId));
        });
      }
    }

    await loadProject();
    await loadBoard();
    bindSectionForm();
    bindTaskForm();

    function renderTask(task) {
      return `
        <div class="task" data-task-id="${task.id}">
          <div class="card__head">
            <strong>${escapeHtml(task.title)}</strong>
            <span class="badge">${escapeHtml(task.priority_id)}</span>
          </div>
          <div class="muted">${escapeHtml(task.description_md || "No description")}</div>
        </div>
      `;
    }

    async function openTask(taskId) {
      const [taskResponse, commentsResponse, attachmentsResponse] = await Promise.all([
        request(`/task/${taskId}`),
        request(`/comments/${taskId}`),
        request(`/attachments/task/${taskId}`),
      ]);
      const task = taskResponse.data;
      const comments = Array.isArray(commentsResponse.data) ? commentsResponse.data : [];
      const attachments = Array.isArray(attachmentsResponse.data) ? attachmentsResponse.data : [];
      if (!panel) return;
      panel.innerHTML = `
        <div class="card">
          <div class="card__head">
            <h3>${escapeHtml(task.title)}</h3>
            <span class="badge">#${escapeHtml(task.id)}</span>
          </div>
          <p class="muted">${escapeHtml(task.description_md || "No description")}</p>
          <div class="chips">
            <span class="chip">Status ${escapeHtml(task.status_id)}</span>
            <span class="chip">Priority ${escapeHtml(task.priority_id)}</span>
            <span class="chip">Type ${escapeHtml(task.task_type_id)}</span>
          </div>
        </div>

        <div class="card">
          <div class="card__head"><h3>Comments</h3></div>
          <form class="form stack" id="comment-form" data-task-id="${taskId}">
            <textarea name="body_markdown" rows="3" placeholder="Write a comment"></textarea>
            <button class="button" type="submit">Add comment</button>
          </form>
          <div class="stack" id="comment-list">
            ${comments.length ? comments.map((comment) => `<div class="card"><div class="muted">${escapeHtml(comment.body_markdown)}</div></div>`).join("") : `<p class="muted">No comments yet.</p>`}
          </div>
        </div>

        <div class="card">
          <div class="card__head"><h3>Attachments</h3></div>
          <form class="form stack" id="attachment-form" data-task-id="${taskId}">
            <input type="file" name="file" required />
            <button class="button" type="submit">Upload file</button>
          </form>
          <div class="stack">
            ${attachments.length ? attachments.map((item) => `<div class="card"><strong>${escapeHtml(item.fileName || item.file_name || "Attachment")}</strong></div>`).join("") : `<p class="muted">No attachments yet.</p>`}
          </div>
        </div>
      `;
      bindCommentForm(taskId, openTask);
      bindAttachmentForm(taskId, openTask);
    }
  }

  function bindSectionForm() {
    const form = qs("#section-form");
    if (!form) return;
    const workspaceId = body.dataset.workspaceId;
    const projectId = body.dataset.projectId;
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        const payload = payloadFromForm(form);
        payload.project_id = Number(projectId);
        payload.workspace_id = Number(workspaceId);
        await request("/sections/create", { method: "POST", body: payload });
        toast("Section created");
        window.location.reload();
      } catch (error) {
        toast(error.message);
      }
    });
  }

  function bindTaskForm() {
    const form = qs("#task-form");
    if (!form) return;
    const projectId = body.dataset.projectId;
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        const payload = payloadFromForm(form);
        await request(`/task/create/project/${projectId}`, { method: "POST", body: payload });
        toast("Task created");
        window.location.reload();
      } catch (error) {
        toast(error.message);
      }
    });
  }

  function bindCommentForm(taskId, reopen) {
    const form = qs("#comment-form");
    if (!form) return;
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        await request(`/comments/${taskId}`, { method: "POST", body: payloadFromForm(form) });
        toast("Comment added");
        reopen(taskId);
      } catch (error) {
        toast(error.message);
      }
    });
  }

  function bindAttachmentForm(taskId, reopen) {
    const form = qs("#attachment-form");
    if (!form) return;
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        const data = new FormData(form);
        data.append("taskId", String(taskId));
        await request("/attachments", { method: "POST", body: data });
        toast("Attachment uploaded");
        reopen(taskId);
      } catch (error) {
        toast(error.message);
      }
    });
  }
  if (page === "projects-index") loadIndex();
  if (page === "projects-create") bindCreateForm();
  if (page === "projects-detail") loadDetail();
})();
