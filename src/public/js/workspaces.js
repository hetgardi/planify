(function () {
  const { request, toast, escapeHtml, qs } = window.App;
  const body = document.body;
  const page = body.dataset.page;
  const userId = body.dataset.userId;

  window.addEventListener("app:notification", (event) => {
    console.log("Notification received:", event.detail);
    if (page === "workspaces-pending") {
      loadPending();
    }
  });

  const modal = document.getElementById("role-modal");

  function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  document
    .getElementById("open-role-modal")
    ?.addEventListener("click", async () => {
      await loadPermissions();

      document
        .getElementById("role-form")
        ?.addEventListener("submit", handleCreateRole);

      modal.classList.remove("hidden");
    });

  document.getElementById("close-role-modal")?.addEventListener("click", () => {
    modal.classList.add("hidden");
  });

  document
    .getElementById("cancel-role-modal")
    ?.addEventListener("click", () => {
      modal.classList.add("hidden");
    });

  function groupPermissions(permissions) {
    const groups = {};

    permissions.forEach((p) => {
      const parts = p.permission.split(":");

      let group = "workspace";

      if (parts.length >= 3) {
        group = parts[1];
      }

      if (!groups[group]) {
        groups[group] = [];
      }

      groups[group].push(p.permission);
    });

    return groups;
  }

  function renderPermissions(permissions) {
    const groups = groupPermissions(permissions);

    return Object.entries(groups)
      .map(([groupName, items]) => {
        return `
        <div class="permission-group">
          <h4>${capitalize(groupName)}</h4>

          ${items
            .map((permission) => {
              const parts = permission.split(":");

              let label;

              if (parts.length === 2) {
                label = parts[1];
              } else {
                label = parts.slice(2).join(" ");
              }

              return `
                <label class="permission-item">
                  <input
                    type="checkbox"
                    name="permissions"
                    value="${permission}"
                  />
                  ${capitalize(label)}
                </label>
              `;
            })
            .join("")}
        </div>
      `;
      })
      .join("");
  }

  async function handleCreateRole(event) {
    console.log("Submitting role...");
    event.preventDefault();

    const form = event.currentTarget;
    const workspaceId = body.dataset.workspaceId;

    const formData = new FormData(form);

    const name = formData.get("name");

    const permissions = Array.from(
      form.querySelectorAll('input[name="permissions"]:checked'),
    ).map((cb) => cb.value);

    if (!name) {
      toast("Please provide a role name.");
      return;
    }

    try {
      await request(`/workspace/${workspaceId}/roles`, {
        method: "POST",
        body: {
          name,
          permission: permissions,
        },
      });
      toast("Role created successfully!");
      form.reset();
      loadDetail();
      modal.classList.add("hidden");
    } catch (error) {
      toast(error.message);
    }
  }

  async function loadPermissions() {
    const host = qs("#permissions-container");
    const workspaceId = body.dataset.workspaceId;

    if (!host) return;

    try {
      const response = await request(`/workspace/${workspaceId}/permissions`);

      const permissions = Array.isArray(response.data) ? response.data : [];

      host.innerHTML = permissions.length
        ? renderPermissions(permissions)
        : `<p class="muted">No permissions found.</p>`;
    } catch (error) {
      toast(error.message);
    }
  }

  async function loadIndex() {
    const host = qs("#workspace-list");
    const preview = qs("#pending-preview");
    try {
      const response = await request("/workspace");
      const workspaces = Array.isArray(response.data) ? response.data : [];
      if (host) {
        host.innerHTML = workspaces.length
          ? workspaces.map(renderWorkspaceCard).join("")
          : `<p class="muted">No workspaces yet.</p>`;
      }

      const pending = await request("/workspace/invitations/pending");
      if (preview) {
        const items = Array.isArray(pending.data)
          ? pending.data.slice(0, 3)
          : [];
        preview.innerHTML = items.length
          ? items.map(renderInviteRow).join("")
          : `<p class="muted">No pending invitations.</p>`;
      }
    } catch (error) {
      toast(error.message);
    }
  }

  function renderWorkspaceCard(workspace) {
    return `
      <a class="card" href="/dashboard/workspaces/${workspace.id}">
        <div class="card__head">
          <h3>${escapeHtml(workspace.name)}</h3>
          <span class="badge">${escapeHtml(workspace.plan_name || `Plan ${workspace.plan_id}`)}</span>
        </div>
        <p class="muted">${escapeHtml(workspace.description || "No description")}</p>
        <div class="chips">
          <span class="chip">Members: ${escapeHtml(workspace.member_count ?? 0)}</span>
          <span class="chip">${escapeHtml(workspace.slug || "")}</span>
        </div>
      </a>
    `;
  }

  function renderInviteRow(invite) {
    return `
      <div class="card">
        <div class="card__head">
          <h3>${escapeHtml(invite.workspace_name || invite.workspace_id)}</h3>
          <span class="badge">${escapeHtml(invite.status || "pending")}</span>
        </div>
        <p class="muted">${escapeHtml(invite.role || "")}</p>
      </div>
    `;
  }

  async function loadPending() {
    const host = qs("#pending-invitations");
    if (!host) return;
    try {
      const response = await request("/workspace/invitations/pending");
      const items = Array.isArray(response.data) ? response.data : [];
      host.innerHTML = items.length
        ? items
            .map(
              (invite) => `
          <div class="card">
            <div class="card__head">
              <h3>${escapeHtml(invite.workspace_name || invite.workspace_id || invite.project_name || invite.project_id)}</h3>
              <span class="badge">${escapeHtml(invite.status || "pending")}</span>
            </div>
            <p class="muted">${escapeHtml(invite.role || "")}</p>
            <div class="topbar__actions">
              <button class="button" data-accept="${invite.id}" data-type="${invite.project_id ? "project" : "workspace"}"> Accept</button>
              <button class="button button--ghost" data-decline="${invite.id}" data-type="${invite.project_id ? "project" : "workspace"}">Decline</button>
            </div>
          </div>
        `,
            )
            .join("")
        : `<p class="muted">No pending invitations.</p>`;

      host.querySelectorAll("[data-accept]").forEach((button) => {
        button.addEventListener("click", () =>
          processInvite(button.getAttribute("data-accept"), "accept", button),
        );
      });
      host.querySelectorAll("[data-decline]").forEach((button) => {
        button.addEventListener("click", () =>
          processInvite(button.getAttribute("data-decline"), "decline", button),
        );
      });
    } catch (error) {
      toast(error.message);
    }
  }

  async function processInvite(id, action, button) {
    try {
      const type = button.getAttribute("data-type");
      if (type === "project") {
        await request(`/workspace/project/invitation/${id}/${action}`, {
          method: "PATCH",
        });
      } else {
        await request(`/workspace/invitations/${id}/${action}`, {
          method: "PATCH",
        });
      }
      toast(`Invitation ${action}ed`);
      loadPending();
    } catch (error) {
      toast(error.message);
    }
  }

  async function loadDetail() {
    const workspaceId = body.dataset.workspaceId;
    const summary = qs("#workspace-meta");
    const rolesHost = qs("#workspace-roles");
    const invitesHost = qs("#workspace-invitations");
    const membersHost = qs("#workspace-members");
    const roleSelect = qs("#invite-role-select");
    const link = qs("#workspace-projects-link");
    if (link) link.href = `/dashboard/workspaces/${workspaceId}/projects`;

    try {
      const workspaceResponse = await request(`/workspace/${workspaceId}`);
      const workspace = workspaceResponse.data;
      if (summary) {
        summary.innerHTML = `
          <div><strong>${escapeHtml(workspace.name)}</strong></div>
          <div>${escapeHtml(workspace.description || "No description")}</div>
          <div class="muted">Slug: ${escapeHtml(workspace.slug)}</div>
        `;
      }

      const roleResponse = await request(`/workspace/${workspaceId}/roles`);
      const roles = Array.isArray(roleResponse.data) ? roleResponse.data : [];
      const uniqueRoles = Array.from(
        new Map(roles.map((role) => [role.id, role])).values(),
      );
      if (rolesHost) {
        rolesHost.innerHTML = uniqueRoles.length
          ? uniqueRoles
              .map(
                (role) => `<span class="chip">${escapeHtml(role.name)}</span>`,
              )
              .join("")
          : `<p class="muted">No roles found.</p>`;
      }
      if (roleSelect) {
        roleSelect.innerHTML = uniqueRoles.length
          ? uniqueRoles
              .map(
                (role) =>
                  `<option value="${role.id}">${escapeHtml(role.name)}</option>`,
              )
              .join("")
          : `<option value="">No roles</option>`;
      }

      const invitesResponse = await request(
        `/workspace/${workspaceId}/invitations/stats`,
      );
      const invites = Array.isArray(invitesResponse.data)
        ? invitesResponse.data
        : [];
      if (invitesHost) {
        invitesHost.innerHTML = invites.length
          ? invites.map(renderInviteRow).join("")
          : `<p class="muted">No invitations yet.</p>`;
      }
    } catch (error) {
      toast(error.message);
    }

    const membersResponse = await request(`/workspace/${workspaceId}/members`);
    const members = Array.isArray(membersResponse.data)
      ? membersResponse.data
      : [];

    console.log("members", members);
    if (membersHost) {
      membersHost.innerHTML = members.length
        ? members.map(renderMemberRow).join("")
        : `<p class="muted">No members yet.</p>`;
    }
  }

  function renderMemberRow(member) {
    return `
      <div class="card">
      
        <div class="card__head">
          <h3>${escapeHtml(member.user_name)}</h3>
          <span class="badge">${escapeHtml(member.role_name || "")}</span>
        </div>
        <p class="muted">${escapeHtml(member.user_email)}</p>
        <div class="topbar__actions">
          ${member.user_id !== userId ? `<button data-remove="${member.user_id}" class="button button--ghost">Remove</button>` : ""}
        </div>
      </div>
    `;
  }

  function renderInviteRow(invite) {
    return `
      <div class="card">
        <div class="card__head">
          <h3>${escapeHtml(invite.email || invite.invited_by_email || "Invitation")}</h3>
          <span class="badge">${escapeHtml(invite.status || "pending")}</span>
        </div>
        <p class="muted">Role: ${escapeHtml(invite.role || "")}</p>
      </div>
    `;
  }

  function bindCreateForm() {
    const form = qs("#workspace-form");
    if (!form) return;
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        const payload = Object.fromEntries(new FormData(form).entries());
        console.log(payload);
        await request("/workspace", { method: "POST", body: payload });
        window.location.href = "/dashboard/workspaces";
      } catch (error) {
        toast(error.message);
      }
    });
  }

  function bindInviteForm() {
    const form = qs("#invite-form");
    if (!form) return;
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const workspaceId = body.dataset.workspaceId;
      try {
        const payload = Object.fromEntries(new FormData(form).entries());
        payload.role_id = Number(payload.role_id);
        console.log(payload);
        await request(`/workspace/${workspaceId}/invite`, {
          method: "POST",
          body: payload,
        });
        toast("Invitation sent");
        form.reset();
        loadDetail();
      } catch (error) {
        toast(error.message);
      }
    });
  }

  if (page === "workspaces-index") loadIndex();
  if (page === "workspaces-create") bindCreateForm();
  if (page === "workspaces-pending") loadPending();
  if (page === "workspaces-detail") {
    loadDetail();
    bindInviteForm();
  }
})();
