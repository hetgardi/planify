const workspaceMenu = () => {
  return `<a href="${url}" class="dropdown-item rounded active">
    <div class="d-flex align-items-center">
      <div class="bg-primary text-white rounded me-2 px-2 py-1">MT</div>
      <div>
        <div>${name}</div>
        <small class="text-muted">${members} Members</small>
      </div>
    </div>
  </a>`;
};

const fetchAllWorkspace = () => {
  const myHeaders = new Headers();
  myHeaders.append("Content-Type", "text/plain");

  const requestOptions = {
    method: "GET",
    headers: myHeaders,
    redirect: "follow",
  };

  fetch("http://localhost:3000/workspace", requestOptions)
    .then((response) => response.json())
    .then((result) => console.log(result))
    .catch((error) => console.error(error));
};

const createWorkspace = () => {
  const myHeaders = new Headers();
  myHeaders.append("Content-Type", "application/json");

  const raw = JSON.stringify({
    name: "dummy workspace",
    description: "Hey this is dummy workspace",
  });

  const requestOptions = {
    method: "POST",
    headers: myHeaders,
    body: raw,
    redirect: "follow",
  };

  fetch("http://localhost:3000/workspace", requestOptions)
    .then((response) => response.text())
    .then((result) => console.log(result))
    .catch((error) => console.error(error));
};

fetchAllWorkspace();
