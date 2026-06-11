import {
  validateCaptcha,
  validateEmail,
  validationPassword,
} from "../common/validate.js";

// validation start
document.getElementById("email").addEventListener("change", () => {
  document.getElementById("email_error").innerText = validateEmail(
    document.getElementById("email").value,
  );
});

document.getElementById("password").addEventListener("change", () => {
  document.getElementById("password_error").innerText = validationPassword(
    document.getElementById("password").value,
  );
});
// validation end

document.getElementById("submit-btn").addEventListener("click", () => {
  const validEmail = validateEmail(document.getElementById("email").value);
  const validPassword = validationPassword(
    document.getElementById("password").value,
  );

  document.getElementById("email_error").innerText = validEmail;
  document.getElementById("password_error").innerText = validPassword;

  if (validEmail === "" && validPassword === "") {
    const body = {
      email: document.getElementById("email").value,
      password: document.getElementById("password").value,
      /* rememberMe: document.getElementById("remember").checked, */
    };

    login(body);
  }
});

function login(body) {
  const myHeaders = new Headers();
  myHeaders.append("Content-Type", "application/x-www-form-urlencoded");

  const params = new URLSearchParams();
  params.append("email", body.email);
  params.append("password", body.password);

  const requestOptions = {
    method: "POST",
    headers: myHeaders,
    body: params,
    redirect: "follow",
  };

  fetch("http://localhost:3000/auth/login", requestOptions)
    .then(async (response) => {
      const data = await response.json();

      if (response.status == 401) {
        document.getElementById("authentication_error").innerText = "Invalid Email & Password !";
        return Promise.reject(new Error(`Invalid Email & Password !`));
      }

      if (response.status === 400) {
        if (data.errors) {
          data.errors.forEach((element) => {
            const fieldElement = document.getElementById(
              `${element.field}_error`,
            );
            if (fieldElement) fieldElement.innerText = element.message;
          });
        }
        throw new Error("Validation failed");
      }

      if (response.ok) {
        return data;
      }

      alert("Internal Server Error !");
      return Promise.reject(new Error(`Internal Server Error !`));
    })
    .then((result) => {
      localStorage.setItem("data", JSON.stringify(result.data.user));
      localStorage.setItem("token", result.data.accessToken);

      if (result.success) {
        window.location.href = "http://localhost:3000/dashboard";
      }
    })
    .catch((error) => console.error(error));
}
