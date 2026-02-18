async function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const res = await fetch("http://localhost:1337/api/auth/local", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      identifier: email,
      password: password
    })
  });

  const data = await res.json();

  if (data.jwt) {
    localStorage.setItem("token", data.jwt);
    alert("Login sukses!");
    window.location.href = "dashboard.html";
  } else {
    alert("Login gagal");
  }
}
