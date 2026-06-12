import {
  validateName,
  validateEmail,
  validationPassword,
  validationConfirmPassword,
} from "../common/validate.js";

// validation start
document.getElementById("first_name").addEventListener("change", () => {
  document.getElementById("first_name_error").innerText = validateName(
    document.getElementById("first_name").value,
    "First Name",
  );
});

document.getElementById("last_name").addEventListener("change", () => {
  document.getElementById("last_name_error").innerText = validateName(
    document.getElementById("last_name").value,
    "Last Name",
  );
});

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

document.getElementById("confirm_password").addEventListener("change", () => {
  document.getElementById("confirm_password_error").innerText =
    validationConfirmPassword(
      document.getElementById("password").value,
      document.getElementById("confirm_password").value,
    );
});
// validation end

document.getElementById("submit-btn").addEventListener("click", () => {
  const validFirstName = validateName(
    document.getElementById("first_name").value,
    "First Name",
  );
  const validLastName = validateName(
    document.getElementById("last_name").value,
    "Last Name",
  );
  const validEmail = validateEmail(document.getElementById("email").value);
  const validPassword = validationPassword(
    document.getElementById("password").value,
  );
  const validConfirmPassword = validationConfirmPassword(
    document.getElementById("password").value,
    document.getElementById("confirm_password").value,
  );

  document.getElementById("first_name_error").innerText = validFirstName;
  document.getElementById("last_name_error").innerText = validLastName;
  document.getElementById("email_error").innerText = validEmail;
  document.getElementById("password_error").innerText = validPassword;
  document.getElementById("confirm_password_error").innerText = validConfirmPassword;

  if (
    validFirstName === "" &&
    validLastName === "" &&
    validEmail == "" &&
    validPassword === "" &&
    validConfirmPassword === ""
  ) {
    const body = {
      first_name: document.getElementById("first_name").value,
      last_name: document.getElementById("last_name").value,
      email: document.getElementById("email").value,
      password: document.getElementById("password").value,
    };

    register(body);
  }
});

function register(body) {
  const myHeaders = new Headers();
  myHeaders.append("Content-Type", "application/x-www-form-urlencoded");

  const urlencoded = new URLSearchParams();
  urlencoded.append("first_name", body.first_name);
  urlencoded.append("last_name", body.last_name);
  urlencoded.append("email", body.email);
  urlencoded.append("password", body.password);

  const requestOptions = {
    method: "POST",
    headers: myHeaders,
    body: urlencoded,
    redirect: "follow",
  };

  fetch("http://localhost:3000/auth/register", requestOptions)
    .then(async (response) => {
      const data = await response.json();

      if (response.status === 409) {
        console.log(data.message);
        
        document.getElementById("authentication_error").innerText = data.message;
        throw new Error("Validation failed");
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
        /* window.open(
          `http://localhost:5000/email/${result.data.slug}`,
          "_blank",
        ); */

        window.location.href = `http://localhost:3000/dashboard`;
      }
    })
    .catch((error) => console.error(error));
}
