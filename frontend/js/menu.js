const msg = document.getElementById("msg");
const listEl = document.getElementById("list");
const filterRestaurantEl = document.getElementById("restaurantFilter");
const cartEl = document.getElementById("cart");
const btnClear = document.getElementById("btnClearCart");
const btnCreateOrder = document.getElementById("btnCreateOrder");

let restaurants = [];
let items = [];
let cart = []; // {menuItemId, name, price, qty}

function isAdmin() {
  const u = getUser();
  return u?.role === "admin";
}

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}
function loadCart() {
  try { cart = JSON.parse(localStorage.getItem("cart") || "[]"); }
  catch { cart = []; }
}

function renderCart() {
  cartEl.innerHTML = "";
  if (!cart.length) {
    cartEl.innerHTML = `<div class="small">Cart is empty</div>`;
    return;
  }
  let total = 0;
  cart.forEach((c, idx) => {
    total += (c.price || 0) * c.qty;
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `
      <div class="row" style="justify-content:space-between;">
        <div>
          <b>${c.name}</b> <span class="badge">${c.price}</span>
          <div class="small">qty: ${c.qty}</div>
        </div>
        <div class="actions">
          <button data-i="${idx}" data-act="minus">-</button>
          <button data-i="${idx}" data-act="plus">+</button>
          <button data-i="${idx}" data-act="del">Remove</button>
        </div>
      </div>
    `;
    cartEl.appendChild(div);
  });

  const sum = document.createElement("div");
  sum.className = "small";
  sum.textContent = `Total: ${total}`;
  cartEl.appendChild(sum);

  cartEl.querySelectorAll("button").forEach(b => {
    b.onclick = () => {
      const i = Number(b.dataset.i);
      const act = b.dataset.act;
      if (act === "minus") cart[i].qty = Math.max(1, cart[i].qty - 1);
      if (act === "plus") cart[i].qty += 1;
      if (act === "del") cart.splice(i, 1);
      saveCart();
      renderCart();
    };
  });
}

function addToCart(mi) {
  const found = cart.find(x => x.menuItemId === mi._id);
  if (found) found.qty += 1;
  else cart.push({ menuItemId: mi._id, name: mi.name, price: mi.price, qty: 1 });
  saveCart();
  renderCart();
}

function renderItems(rows) {
  listEl.innerHTML = "";
  rows.forEach(mi => {
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `
      <div class="row" style="justify-content:space-between;">
        <div>
          <b>${mi.name}</b> <span class="badge">${mi.category || "food"}</span>
          <div class="small">price: ${mi.price}</div>
          <div class="small">restaurantId: ${mi.restaurantId || mi.restaurant || "-"}</div>
        </div>
        <div class="actions">
          <button data-id="${mi._id}" data-act="add">Add to cart</button>
        </div>
      </div>
    `;
    listEl.appendChild(div);
  });

  listEl.querySelectorAll("button").forEach(b => {
    b.onclick = () => {
      const id = b.dataset.id;
      const mi = rows.find(x => x._id === id);
      addToCart(mi);
      showMsg(msg, "Added to cart ✅", true);
    };
  });
}

async function loadRestaurants() {
  const data = await api("/api/v1/restaurants");
  restaurants = Array.isArray(data) ? data : (data.items || data.data || []);
  filterRestaurantEl.innerHTML = `<option value="">All restaurants</option>` +
    restaurants.map(r => `<option value="${r._id}">${r.name}</option>`).join("");
}

async function loadMenuItems() {
  // You have GET /api/v1/menu-items in Swagger.
  // We'll use optional restaurantId filter on client side.
  const data = await api("/api/v1/menu-items");
  items = Array.isArray(data) ? data : (data.items || data.data || []);
  applyFilter();
}

function applyFilter() {
  const rid = filterRestaurantEl.value;
  const filtered = rid ? items.filter(i => String(i.restaurantId || i.restaurant) === rid) : items;
  renderItems(filtered);
}

filterRestaurantEl.onchange = applyFilter;

btnClear.onclick = () => {
  cart = [];
  saveCart();
  renderCart();
  showMsg(msg, "Cart cleared", true);
};

btnCreateOrder.onclick = async () => {
  try {
    clearMsg(msg);
    if (!getToken()) throw new Error("Login first");
    if (!cart.length) throw new Error("Cart is empty");

    // If your createOrder expects restaurantId, choose from first item
    // Best: enforce that cart items come from same restaurant.
    const first = items.find(i => i._id === cart[0].menuItemId);
    const restaurantId = String(first?.restaurantId || first?.restaurant || "");
    const sameRestaurant = cart.every(c => {
      const mi = items.find(i => i._id === c.menuItemId);
      return String(mi?.restaurantId || mi?.restaurant || "") === restaurantId;
    });
    if (!sameRestaurant) throw new Error("Cart must contain items from ONE restaurant");

    const body = {
      restaurantId,
      items: cart.map(c => ({ menuItemId: c.menuItemId, qty: c.qty }))
    };

    await api("/api/v1/orders", { method:"POST", body, auth:true });
    cart = [];
    saveCart();
    renderCart();
    showMsg(msg, "Order created ✅ (check My Orders page)", true);
  } catch(e) {
    showMsg(msg, e.message, false);
  }
};

(async function init(){
  try{
    clearMsg(msg);
    loadCart();
    renderCart();
    await loadRestaurants();
    await loadMenuItems();
  } catch(e){
    showMsg(msg, e.message, false);
  }
})();
