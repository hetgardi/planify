(function () {
  const { request, toast, qs } = window.App;

  const workspacesMetric = qs("#metric-workspaces");
  const invitesMetric = qs("#metric-invites");

  async function load() {
    try {
      const workspaces = await request("/workspace");
      if (workspacesMetric) workspacesMetric.textContent = Array.isArray(workspaces.data) ? workspaces.data.length : "0";

      const invites = await request("/workspace/invitations/pending");
      if (invitesMetric) invitesMetric.textContent = Array.isArray(invites.data) ? invites.data.length : "0";
    } catch (error) {
      toast(error.message);
    }
  }

  load();
})();
