const msg = document.getElementById("msg");
const topEl = document.getElementById("topItems");
const revEl = document.getElementById("revenue");

async function load() {
  try {
    clearMsg(msg);
    if (!getToken()) throw new Error("Login first (admin)");
    const top = await api("/api/v1/analytics/top-items", { auth:true });
    const rev = await api("/api/v1/analytics/revenue-by-day", { auth:true });

    topEl.textContent = JSON.stringify(top, null, 2);
    revEl.textContent = JSON.stringify(rev, null, 2);
    showMsg(msg, "Analytics loaded ✅", true);
  } catch(e) {
    showMsg(msg, e.message, false);
  }
}

document.getElementById("btnLoad").onclick = load;
load();
