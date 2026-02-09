const msg = document.getElementById("msg");
const listEl = document.getElementById("list");
const formEl = document.getElementById("form");

const midEl = document.getElementById("mid");
const restaurantIdEl = document.getElementById("restaurantId");
const nameEl = document.getElementById("name");
const categoryEl = document.getElementById("category");
const priceEl = document.getElementById("price");
const tagsEl = document.getElementById("tags");
const isAvailableEl = document.getElementById("isAvailable");

const removeTagValueEl = document.getElementById("removeTagValue");
const btnRemoveTag = document.getElementById("btnRemoveTag");

function isAdmin() {
  const u = getUser();
  return u?.role === "admin";
}

function requireAdmin() {
  if (!getToken()) throw new Error("Login first");
  if (!isAdmin()) throw new Error("Admin role required");
}

function resetForm() {
  midEl.value = "";
  nameEl.value = "";
  categoryEl.value = "";
  priceEl.value = "";
  tagsEl.value = "";
  isAvailableEl.checked = true;
  removeTagValueEl.value = "";
}

async function loadRestaurantsIntoSelect() {
  const data = await api("/api/v1/restaurants");
  const rows = Array.isArray(data) ? data : (data.items || data.data || []);
  restaurantIdEl.innerHTML = rows.map(r => `<option value="${r._id}">${r.name} (${r.city})</option>`).join("");
}

function parseTags(str) {
  return (str || "")
    .split(",")
    .map(s => s.trim())
    .filter(Boolean);
}

function render(rows) {
  listEl.innerHTML = "";
  if (!rows.length) {
    listEl.innerHTML = `<div class="small">No menu items yet</div>`;
    return;
  }

  rows.forEach(mi => {
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `
      <div class="row" style="justify-content:space-between;">
        <div>
          <b>${mi.name}</b> <span class="badge">${mi.category || "General"}</span>
          <div class="small">price: ${mi.price} • available: ${mi.isAvailable}</div>
          <div class="small">restaurantId: ${mi.restaurantId}</div>
          <div class="small">tags: ${(mi.tags || []).join(", ") || "-"}</div>
          <div class="small">id: ${mi._id}</div>
        </div>
        <div class="actions">
          <button data-act="edit" data-id="${mi._id}">Edit</button>
          <button data-act="del" data-id="${mi._id}">Delete</button>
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
        requireAdmin();

        if (act === "edit") {
          const one = await api(`/api/v1/menu-items/${id}`);
          midEl.value = one._id;
          restaurantIdEl.value = one.restaurantId;
          nameEl.value = one.name || "";
          categoryEl.value = one.category || "";
          priceEl.value = one.price ?? "";
          tagsEl.value = (one.tags || []).join(", ");
          isAvailableEl.checked = !!one.isAvailable;
          showMsg(msg, "Loaded into form (Edit mode)", true);
        }

        if (act === "del") {
          if (!confirm("Delete menu item?")) return;
          await api(`/api/v1/menu-items/${id}`, { method: "DELETE", auth: true });
          showMsg(msg, "Deleted ✅", true);
          await loadItems();
        }
      } catch (e) {
        showMsg(msg, e.message, false);
      }
    };
  });
}

async function loadItems() {
  try {
    clearMsg(msg);
    const data = await api("/api/v1/menu-items");
    const rows = Array.isArray(data) ? data : (data.items || data.data || []);
    render(rows);
  } catch (e) {
    showMsg(msg, e.message, false);
  }
}

formEl.onsubmit = async (e) => {
  e.preventDefault();
  try {
    clearMsg(msg);
    requireAdmin();

    const payload = {
      restaurantId: restaurantIdEl.value,
      name: nameEl.value.trim(),
      category: categoryEl.value.trim() || "General",
      price: Number(priceEl.value),
      isAvailable: !!isAvailableEl.checked,
      tags: parseTags(tagsEl.value),
    };

    if (!payload.restaurantId) throw new Error("restaurantId is required");
    if (!payload.name) throw new Error("name is required");
    if (Number.isNaN(payload.price)) throw new Error("price must be number");

    if (midEl.value) {
      await api(`/api/v1/menu-items/${midEl.value}`, { method: "PATCH", body: payload, auth: true });
      showMsg(msg, "Updated ✅", true);
    } else {
      await api("/api/v1/menu-items", { method: "POST", body: payload, auth: true });
      showMsg(msg, "Created ✅", true);
    }

    resetForm();
    await loadItems();
  } catch (e) {
    showMsg(msg, e.message, false);
  }
};

document.getElementById("btnReset").onclick = resetForm;
document.getElementById("btnRefresh").onclick = loadItems;

btnRemoveTag.onclick = async () => {
  try {
    clearMsg(msg);
    requireAdmin();

    if (!midEl.value) throw new Error("Select item (Edit) first");
    const tag = removeTagValueEl.value.trim();
    if (!tag) throw new Error("Enter tag to remove");

    await api(`/api/v1/menu-items/${midEl.value}/remove-tag`, {
      method: "PATCH",
      body: { tag },
      auth: true,
    });

    showMsg(msg, "Tag removed via $pull ✅", true);
    await loadItems();
  } catch (e) {
    showMsg(msg, e.message, false);
  }
};

(async function init(){
  try {
    await loadRestaurantsIntoSelect();
    await loadItems();
  } catch(e) {
    showMsg(msg, e.message, false);
  }
})();
