const API = "http://localhost:1337/api/auth/local";

loginForm.addEventListener("submit", async e => {
  e.preventDefault();

  const identifier = document.getElementById("identifier").value;
  const password = document.getElementById("password").value;

  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier, password })
  });

  const data = await res.json();

  if (data.jwt) {
    localStorage.setItem("token", data.jwt);
    window.location.href = "admin.html";
  } else {
    error.classList.remove("hidden");
  }
});
