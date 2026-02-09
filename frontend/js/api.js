const API_BASE = ""; // same origin (backend serves frontend)

function getToken() {
  return localStorage.getItem("token");
}

function getUser() {
  try { return JSON.parse(localStorage.getItem("user") || "null"); }
  catch { return null; }
}

function setUser(u) {
  localStorage.setItem("user", JSON.stringify(u));
}

function logoutLocal() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

async function api(path, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const t = getToken();
    if (t) headers.Authorization = `Bearer ${t}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; }
  catch { data = { raw: text }; }

  if (!res.ok) {
    throw new Error(data?.message || `Request failed (${res.status})`);
  }
  return data;
}

function showMsg(el, text, ok = true) {
  el.className = `msg ${ok ? "ok" : "err"}`;
  el.textContent = text;
  el.style.display = "block";
}

function clearMsg(el) {
  el.style.display = "none";
  el.textContent = "";
}
