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
        document.getElementById("error-message").textContent =
        error.message;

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
        document.getElementById("error-message").textContent =
        error.message;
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
        const email = document.getElementById("email").value;
        sessionStorage.setItem("forgotEmail", email);
        window.location.href = "/email";
      } catch (error) {
        toast(error.message);
        document.getElementById("error-message").textContent =
        error.message;
      }
    });
  }

  const showOtp = document.getElementById("showOtp");
  if(showOtp){
    document.addEventListener("DOMContentLoaded", async ()=> {
      try{
        const email = sessionStorage.getItem("forgotEmail");
        console.log("sessionStorage: ", email)
        if(!email) return;

        const res = await fetch("/auth/getOtp", {
          method: 'POST',
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email }),
        });
        const result = await res.json();
        
        showOtp.innerText = result.otp;
      }catch(error){
        alert("Something went wrong");

      }
    })
  }

  const resetForm = document.getElementById("reset-form");
  if (resetForm) {
    resetForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        await request("/auth/reset-password", { method: "POST", body: toFormData(resetForm) });
        window.location.href = "/login";
      } catch (error) {
        document.getElementById("error-message").textContent = error.message;
      }
    }); 
  }
})();
