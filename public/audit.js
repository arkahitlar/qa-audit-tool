const token = localStorage.getItem("token");
const role = localStorage.getItem("role");

if (!token) {
  window.location.href = "login.html";
} else if (role !== "auditor") {
  window.location.href = "agents.html";
}

const logout = document.getElementById("logout");

logout.addEventListener("click", () => {
  localStorage.clear();
  window.location.href = "login.html";
});

const form = document.getElementById("audit");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submit = document.getElementById("saveButton");
  submit.disabled = true;
  console.log("submitted");
  const audit = {
    agent: document.getElementById("agent").value,
    tl: document.getElementById("tl").value,
    auditor: document.getElementById("auditor").value,
    callId: document.getElementById("callId").value,
    callDate: document.getElementById("callDate").value,
    parameters: {
      greeting: document.getElementById("greeting").checked,
      acknowledgement: document.getElementById("acknowledgement").checked,
      sentenceFormation: document.getElementById("sentenceFormation").checked,
      empathy: document.getElementById("empathy").checked,
      fumbling: document.getElementById("fumbling").checked,
      longPauses: document.getElementById("longPauses").checked,
      deadAir: document.getElementById("deadAir").checked,
      resolution: document.getElementById("resolution").checked,
      closing: document.getElementById("closing").checked,
    },
    fatal: document.getElementById("fatal").checked,
    ztp: document.getElementById("ztp").checked,
    aoi: document.getElementById("aoi").value,
  };
  const response = await fetch("/audits", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(audit),
  });

  const result = await response.json();

  const publishScore = document.getElementById("result");

  if (response.ok) {
    publishScore.textContent = `Audit saved. Score: ${result.audit.total}`;
  } else {
    publishScore.textContent = result.message;
  }
  submit.disabled = false;
});

async function loadAgents() {
  const response = await fetch("/agents", {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (response.status === 401) {
    localStorage.clear();
    window.location.href = "login.html";
    return;
  }
  const agents = await response.json();
  const dropdown = document.getElementById("agent");
  agents.forEach((element) => {
    const option = document.createElement("option");
    option.value = element._id;
    option.textContent = `${element.name}  ${element.employeeId}`;

    dropdown.appendChild(option);
  });
}
loadAgents();
