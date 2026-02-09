const msg = document.getElementById("msg");
const listEl = document.getElementById("list");
const formEl = document.getElementById("form");
const idEl = document.getElementById("rid");
const nameEl = document.getElementById("name");
const cityEl = document.getElementById("city");
const addressEl = document.getElementById("address");
const phoneEl = document.getElementById("phone");
const deliveryFeeEl = document.getElementById("deliveryFee");
const isOpenEl = document.getElementById("isOpen");

function isAdmin() {
  const u = getUser();
  return u?.role === "admin";
}

function setAdminUI() {
  const adminBox = document.getElementById("adminBox");
  adminBox.style.display = isAdmin() ? "block" : "none";
}

function resetForm() {
  idEl.value = "";
  nameEl.value = "";
  cityEl.value = "";
  addressEl.value = "";
  phoneEl.value = "";
  deliveryFeeEl.value = "";
  isOpenEl.checked = true;
}

function render(rows) {
  listEl.innerHTML = "";
  rows.forEach(r => {
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `
      <div class="row" style="justify-content:space-between;">
        <div>
          <h3 style="margin:0">${r.name || "(no name)"}</h3>
          <div class="small">
            city: <b>${r.city || "-"}</b> • fee: <b>${r.deliveryFee ?? "-"}</b> •
            <span class="badge">${r.isOpen ? "Open" : "Closed"}</span>
          </div>
          <div class="small">address: ${r.address || "-"}</div>
          <div class="small">phone: ${r.phone || "-"}</div>
          <div class="small">id: ${r._id}</div>
        </div>
        <div class="actions">
          <button data-act="view" data-id="${r._id}">View</button>
          ${isAdmin() ? `
            <button data-act="edit" data-id="${r._id}">Edit</button>
            <button data-act="del" data-id="${r._id}">Delete</button>
          ` : ``}
        </div>
      </div>
    `;
    listEl.appendChild(div);
  });

  listEl.querySelectorAll("button").forEach(btn => {
    btn.onclick = async () => {
      const id = btn.dataset.id;
      const act = btn.dataset.act;
      try {
        clearMsg(msg);
        if (act === "view") {
          const one = await api(`/api/v1/restaurants/${id}`);
          showMsg(msg, `Loaded: ${one.name}`, true);
        }
        if (act === "edit") {
          const one = await api(`/api/v1/restaurants/${id}`);
          idEl.value = one._id;
          nameEl.value = one.name || "";
          cityEl.value = one.city || "";
          addressEl.value = one.address || "";
          phoneEl.value = one.phone || "";
          deliveryFeeEl.value = one.deliveryFee ?? "";
          isOpenEl.checked = !!one.isOpen;
          showMsg(msg, "Loaded into form (Edit mode)", true);
        }
        if (act === "del") {
          if (!confirm("Delete restaurant?")) return;
          await api(`/api/v1/restaurants/${id}`, { method:"DELETE", auth:true });
          showMsg(msg, "Deleted ✅", true);
          await load();
        }
      } catch(e) {
        showMsg(msg, e.message, false);
      }
    };
  });
}

async function load() {
  try {
    clearMsg(msg);
    const data = await api("/api/v1/restaurants");
    // backend might return {items:[]} or [].
    const rows = Array.isArray(data) ? data : (data.items || data.data || []);
    render(rows);
  } catch(e) {
    showMsg(msg, e.message, false);
  }
}

formEl.onsubmit = async (e) => {
  e.preventDefault();
  try {
    clearMsg(msg);
    const payload = {
      name: nameEl.value.trim(),
      city: cityEl.value.trim(),
      address: addressEl.value.trim(),
      phone: phoneEl.value.trim(),
      deliveryFee: deliveryFeeEl.value === "" ? undefined : Number(deliveryFeeEl.value),
      isOpen: !!isOpenEl.checked,
    };

    if (!payload.name) throw new Error("Name is required");

    if (idEl.value) {
      await api(`/api/v1/restaurants/${idEl.value}`, { method:"PATCH", body: payload, auth:true });
      showMsg(msg, "Updated ✅", true);
    } else {
      await api("/api/v1/restaurants", { method:"POST", body: payload, auth:true });
      showMsg(msg, "Created ✅", true);
    }

    resetForm();
    await load();
  } catch(e) {
    showMsg(msg, e.message, false);
  }
};

document.getElementById("btnReset").onclick = resetForm;

setAdminUI();
load();
