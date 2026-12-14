const token = localStorage.getItem("token");
const role = localStorage.getItem("role");

if (!token) {
  window.location.href = "login.html";
}
if (role === "agent") {
  const employeeId = document.getElementById("employeeId");
  employeeId.value = localStorage.getItem("employeeId");
  employeeId.disabled = true;
}

const form = document.getElementById("filter");

function addCell(row, text) {
  const scoreCell = document.createElement("td");
  scoreCell.textContent = text;
  row.appendChild(scoreCell);
}

const logout = document.getElementById("logout");

logout.addEventListener("click", () => {
  localStorage.clear();
  window.location.href = "login.html";
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const employeeId = document.getElementById("employeeId").value;
  const period = document.getElementById("period").value;
  const response = await fetch(
    `/agents/${employeeId}/audits?period=${period}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );

  if (response.status === 401) {
    localStorage.clear();
    window.location.href = "login.html";
    return;
  }

  const result = await response.json();

  const para = document.getElementById("message");
  const tbody = document.getElementById("rows");
  tbody.innerHTML = "";
  if (!response.ok) {
    para.textContent = result.message;
    return;
  }
  if (result.audits.length === 0) {
    para.textContent = "No Audits in this period";
    return;
  }
  para.textContent = "";
  console.log(result);
  result.audits.forEach((element) => {
    const row = document.createElement("tr");
    addCell(row, new Date(element.auditDate).toLocaleDateString("en-IN"));
    addCell(row, element.total);
    addCell(row, element.auditor);
    addCell(row, element.callId);
    addCell(row, element.aoi);
    tbody.appendChild(row);
  });
});
