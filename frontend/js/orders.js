const msg = document.getElementById("msg");
const listEl = document.getElementById("list");
const refreshBtn = document.getElementById("btnRefresh");

function fmt(o){ return JSON.stringify(o, null, 2); }

async function loadMyOrders() {
  try {
    clearMsg(msg);
    if (!getToken()) throw new Error("Login first");
    const data = await api("/api/v1/orders/my", { auth:true });
    const rows = Array.isArray(data) ? data : (data.items || data.data || []);
    render(rows);
  } catch(e) {
    showMsg(msg, e.message, false);
  }
}

function render(rows) {
  listEl.innerHTML = "";
  if (!rows.length) {
    listEl.innerHTML = `<div class="small">No orders yet</div>`;
    return;
  }

  rows.forEach(o => {
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `
      <div class="row" style="justify-content:space-between;">
        <div>
          <b>Order</b> <span class="badge">${o.status || "created"}</span>
          <div class="small">id: ${o._id}</div>
          <div class="small">restaurantId: ${o.restaurantId || o.restaurant || "-"}</div>
          <div class="small">createdAt: ${o.createdAt || "-"}</div>
        </div>
        <div class="actions">
          <button data-id="${o._id}" data-act="view">View</button>
          <button data-id="${o._id}" data-act="cancel">Cancel (my)</button>
        </div>
      </div>
      <pre class="small">${fmt(o.items || [])}</pre>
    `;
    listEl.appendChild(div);
  });

  listEl.querySelectorAll("button").forEach(b => {
    b.onclick = async () => {
      const id = b.dataset.id;
      const act = b.dataset.act;
      try {
        clearMsg(msg);
        if (act === "view") {
          const one = await api(`/api/v1/orders/${id}`, { auth:true });
          showMsg(msg, `Loaded order ${one._id}`, true);
        }
        if (act === "cancel") {
          await api(`/api/v1/orders/${id}/cancel`, { method:"PATCH", auth:true });
          showMsg(msg, "Cancelled ✅", true);
          await loadMyOrders();
        }
      } catch(e) {
        showMsg(msg, e.message, false);
      }
    };
  });
}

refreshBtn.onclick = loadMyOrders;
loadMyOrders();
