(function () {
  const { request, toast } = window.App;

  function toFormData(form) {
    return Object.fromEntries(new FormData(form).entries());
  }

  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        await request("/auth/login", { method: "POST", body: toFormData(loginForm) });
        window.location.href = "/dashboard/workspaces";
      } catch (error) {
        toast(error.message);
      }
    });
  }

  const registerForm = document.getElementById("register-form");
  if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        await request("/auth/register", { method: "POST", body: toFormData(registerForm) });
        window.location.href = "/dashboard/workspaces";
      } catch (error) {
        toast(error.message);
      }
    });
  }

  const forgotForm = document.getElementById("forgot-form");
  if (forgotForm) {
    forgotForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        await request("/auth/forgot-password", { method: "POST", body: toFormData(forgotForm) });
        toast("OTP sent");
        window.location.href = "/reset-password";
      } catch (error) {
        toast(error.message);
      }
    });
  }

  const resetForm = document.getElementById("reset-form");
  if (resetForm) {
    resetForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        await request("/auth/reset-password", { method: "POST", body: toFormData(resetForm) });
        window.location.href = "/login";
      } catch (error) {
        toast(error.message);
      }
    });
  }
})();
