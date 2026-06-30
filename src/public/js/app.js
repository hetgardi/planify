(function () {
  const root = document.body;

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  async function request(url, options = {}) {
    const headers = new Headers(options.headers || {});
    const init = {
      method: options.method || "GET",
      credentials: "same-origin",
      ...options,
      headers,
    };

    if (options.body && !(options.body instanceof FormData)) {
      headers.set("Content-Type", "application/json");
      headers.set("Accept", "application/json");
      init.body = JSON.stringify(options.body);
    }

    if (options.body instanceof FormData) {
      init.body = options.body;
    }

    const response = await fetch(url, init);
    const contentType = response.headers.get("content-type") || "";
    const payload = contentType.includes("application/json")
      ? await response.json()
      : await response.text();

    if (!response.ok || (payload && payload.success === false)) {
      console.log("Payload: ", payload)
      throw new Error(payload?.errors || payload?.messages || payload?.message || `Request failed (${response.status})`);
    }

    return payload;
  }

  function toast(message) {
    const host = document.getElementById("toast-root");
    if (!host) return;
    const node = document.createElement("div");
    node.className = "toast";
    node.textContent = message;
    host.appendChild(node);
    setTimeout(() => node.remove(), 2600);
  }

  function qs(selector, scope = document) {
    return scope.querySelector(selector);
  }

  function qsa(selector, scope = document) {
    return Array.from(scope.querySelectorAll(selector));
  }

  function connectSocket(namespace, onConnect) {
    if (typeof window.io !== "function") return null;
    const socket = window.io(namespace, { transports: ["websocket", "polling"] });
    if (onConnect) onConnect(socket);
    return socket;
  }

  function connectNotifications(userId, onNotification, onConnect) {
    if (!userId) return null;
    const socket = connectSocket("/notifications", (socket) => {
      socket.emit("register_notification_user", Number(userId));
      socket.on("connect", () => {
        if (onConnect) onConnect();
      });
      socket.on("new_invitation", (payload) => {
        toast(payload.message || "New invitation received");
        if (onNotification) onNotification(payload);
      });
      socket.on("comment_mention", (payload) => {
        toast(payload.message || "New comment mention");
        if (onNotification) onNotification(payload);
      });
    });
    return socket;
  }

  function connectKanban(projectId, handlers = {}) {
    if (!projectId) return null;
    const socket = connectSocket("/kanban", (socket) => {
      socket.emit("join_project_board", Number(projectId));
      socket.on("card_moved", (payload) => {
        toast("Task updated live");
        if (handlers.cardMoved) handlers.cardMoved(payload);
      });
      socket.on("column_updated", (payload) => {
        if (handlers.columnUpdated) handlers.columnUpdated(payload);
      });
      window.addEventListener("beforeunload", () => {
        socket.emit("leave_project_board", Number(projectId));
      });
    });
    return socket;
  }

  const logoutButton = document.getElementById("logout-button");
  if (logoutButton) {
    logoutButton.addEventListener("click", async () => {
      try {
        await request("/auth/logout", { method: "POST" });
        window.location.href = "/login";
      } catch (error) {
        toast(error.message);
      }
    });
  }

  // Auto-connect notifications globally if user is logged in
  const userId = root.dataset.userId;
  let notificationSocket = null;

  if (userId) {
    const statusDot = document.getElementById("socket-status-dot");
    const updateStatus = (isConnected) => {
      if (!statusDot) return;
      if (isConnected) {
        statusDot.classList.add("connected");
        statusDot.classList.remove("disconnected");
        statusDot.title = "Connected";
      } else {
        statusDot.classList.add("disconnected");
        statusDot.classList.remove("connected");
        statusDot.title = "Disconnected";
      }
    };

    notificationSocket = connectNotifications(
      userId,
      // Notification received callback
      (payload) => {
        window.dispatchEvent(new CustomEvent("app:notification", { detail: payload }));
      },
      // Connection successful callback
      () => {
        console.log("Global notifications connected");
        updateStatus(true);
      }
    );

    if (notificationSocket) {
      notificationSocket.on("disconnect", () => {
        console.log("Global notifications disconnected");
        updateStatus(false);
      });
      notificationSocket.on("connect_error", () => {
        updateStatus(false);
      });
    }
  }

  window.App = {
    root,
    escapeHtml,
    request,
    toast,
    qs,
    qsa,
    connectSocket,
    connectNotifications,
    connectKanban,
  };
})();
