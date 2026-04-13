async function upload() {
  const file = document.getElementById("file").files[0];
  if (!file) return alert("Select a file");

  const form = new FormData();
  form.append("file", file);

  document.getElementById("status").innerText = "Uploading...";

  const res = await fetch("/upload", {
    method: "POST",
    body: form
  });

  const data = await res.json();

  if (data.success) {
    document.getElementById("status").innerText =
      "Uploaded successfully!";
    loadHistory();
  } else {
    document.getElementById("status").innerText =
      "Upload failed!";
  }
}

async function loadHistory() {
  const res = await fetch("/history");
  const history = await res.json();

  const tbody = document.getElementById("history");
  tbody.innerHTML = "";

  history.forEach(h => {
    tbody.innerHTML += `
      <tr>
        <td>${h.filename}</td>
        <td>
          <a href="https://gateway.pinata.cloud/ipfs/${h.hash}" target="_blank">
            ${h.hash}
          </a>
        </td>
        <td>${h.prevHash}</td>
        <td>${new Date(h.timestamp).toLocaleString()}</td>
      </tr>`;
  });
}

loadHistory();
