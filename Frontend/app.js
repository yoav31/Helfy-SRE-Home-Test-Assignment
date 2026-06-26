function validate(email, password) {
  if (!email || !password) {
    return "Email and password are required";
  }

  if (password.length < 4) {
    return "Password too short";
  }

  return null;
}

async function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const error = validate(email, password);
  if (error) {
    document.getElementById("msg").innerText = error;
    return;
  }

  try {
    const res = await fetch("http://localhost:5000/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ username: email, password })
    });

    if (!res.ok) {
      document.getElementById("msg").innerText = "Login failed";
      return;
    }

    const data = await res.json();
    document.getElementById("msg").innerText =
      "Login success: " + JSON.stringify(data);

  } catch (err) {
    document.getElementById("msg").innerText = err.message;
  }
}