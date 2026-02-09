const msg = document.getElementById("msg");
const whoEl = document.getElementById("who");

function show(text, ok = true) {
  showMsg(msg, text, ok);
}

function renderWho() {
  if (!whoEl) return;
  whoEl.textContent = JSON.stringify(getUser(), null, 2);
}

document.getElementById("btnRegister").onclick = async () => {
  try {
    clearMsg(msg);

    // ВАЖНО: backend ждёт fullName, не name
    const body = {
      fullName: document.getElementById("r_name").value.trim(),
      email: document.getElementById("r_email").value.trim(),
      password: document.getElementById("r_pass").value,
      // role: "admin" // включай только если хочешь сразу админа
    };

    const data = await api("/api/v1/auth/register", { method: "POST", body });
    localStorage.setItem("token", data.token);
    setUser(data.user);

    renderWho();
    show("Registered + logged in ✅");
  } catch (e) {
    show(e.message, false);
  }
};

document.getElementById("btnLogin").onclick = async () => {
  try {
    clearMsg(msg);
    const body = {
      email: document.getElementById("l_email").value.trim(),
      password: document.getElementById("l_pass").value,
    };

    const data = await api("/api/v1/auth/login", { method: "POST", body });
    localStorage.setItem("token", data.token);
    setUser(data.user);

    renderWho();
    show("Logged in ✅");
  } catch (e) {
    show(e.message, false);
  }
};

document.getElementById("btnLogout").onclick = () => {
  logoutLocal();
  renderWho();
  show("Logged out ✅");
};

renderWho();
