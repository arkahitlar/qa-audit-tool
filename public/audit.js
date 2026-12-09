async function loadAgents() {
  const response = await fetch("/agents");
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
