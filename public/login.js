const form = document.getElementById("loginForm");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  const response = await fetch("/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: username, password: password }),
  });

  const result = await response.json();

  if (!response.ok) {
    const para = document.getElementById("message");
    para.textContent = result.message;
    return;
  }
  localStorage.clear();
  localStorage.setItem("token", result.token);
  localStorage.setItem("role", result.role);
  if (result.employeeId !== null) {
    localStorage.setItem("employeeId", result.employeeId);
  }

  if (result.role === "auditor") {
    window.location.href = "audit.html";
  } else {
    window.location.href = "agents.html";
  }
});
