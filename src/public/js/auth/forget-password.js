import {
  validateEmail,
  validateOtp,
  validationPassword,
  validationConfirmPassword,
} from "../common/validate.js";

// validation start
document.getElementById("email").addEventListener("change", () => {
  document.getElementById("email_error").innerText = validateEmail(
    document.getElementById("email").value,
  );
});

document.getElementById("otp").addEventListener("change", () => {
  document.getElementById("otp_error").innerText = validateOtp(
    document.getElementById("otp").value,
  );
});

document.getElementById("password").addEventListener("change", () => {
  document.getElementById("password_error").innerText = validationPassword(
    document.getElementById("password").value,
  );
});

document.getElementById("confirm_password").addEventListener("change", () => {
  document.getElementById("confirm_password_error").innerText =
    validationConfirmPassword(
      document.getElementById("password").value,
      document.getElementById("confirm_password").value,
    );
});
// validation end

document.getElementById("send-otp-btn").addEventListener("click", () => {
  const validEmail = validateEmail(document.getElementById("email").value);
  document.getElementById("email_error").innerText = validEmail;

  if (validEmail === "") {
    const body = { email: document.getElementById("email").value };
    forgetPassword(body);
  }
});

document.getElementById("verify-otp-btn").addEventListener("click", () => {
  const validOtp = validateOtp(document.getElementById("otp").value);
  document.getElementById("otp_error").innerText = validOtp;

  const validPassword = validationPassword(document.getElementById("password").value);
  document.getElementById("password_error").innerText = validPassword;
  
  const validConfirmPassword = validationConfirmPassword(document.getElementById("password").value,document.getElementById("confirm_password").value);
  document.getElementById("confirm_password_error").innerText = validConfirmPassword;

  if (validOtp === "" && validPassword === "" && validConfirmPassword === "") {
    const body = { otp: document.getElementById("otp").value, newPassword: document.getElementById("password").value };
    resetPassword(body);
  }
});

function forgetPassword(body) {
  const myHeaders = new Headers();
  myHeaders.append("Content-Type", "application/x-www-form-urlencoded");

  const params = new URLSearchParams();
  params.append("email", body.email);

  const requestOptions = {
    method: "POST",
    headers: myHeaders,
    body: params,
    redirect: "follow",
  };

  fetch("http://localhost:3000/auth/forgot-password", requestOptions)
    .then(async (response) => {
      const data = await response.json();

      if (response.status == 401) {
        document.getElementById("authentication_error").innerText =
          data.message;
        return Promise.reject(new Error(data.message));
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
      console.log(result.data.otp);
      document.getElementById("reset-password").style = "display:none;";
      document.getElementById("verify-otp").style = "display:block;";
    })
    .catch((error) => console.error(error));
}

function resetPassword(body) {
  const myHeaders = new Headers();
  myHeaders.append("Content-Type", "application/x-www-form-urlencoded");

  const params = new URLSearchParams();
  params.append("otp", body.otp);
  params.append("newPassword", body.newPassword);

  const requestOptions = {
    method: "POST",
    headers: myHeaders,
    body: params,
    redirect: "follow",
  };

  fetch("http://localhost:3000/auth/reset-password", requestOptions)
    .then(async (response) => {
      const data = await response.json();

      if (response.status == 401) {
        document.getElementById("otp_check_error").innerText =
          data.message;
        return Promise.reject(new Error(data.message));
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
      window.location.href = "http://localhost:3000/login";
    })
    .catch((error) => console.error(error));
}
