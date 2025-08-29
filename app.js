/* Config à personnaliser */
const CONFIG = {
  shopName: "Obulle shop",
  whatsappNumber: "+213560054274", // ← Remplacer par ton numéro (format international, ex: +2135xxxxxxx)
  supportEmail: "obullecontact@gmail.com", // ← Remplacer par ton email
  currency: "DA",
  shippingPresets: { none: 0, local: 200, national: 600 }
};

const state = {
  products: [],
  cart: JSON.parse(localStorage.getItem("cart") || "[]"),
  search: "",
  category: "",
  sort: "pop"
};

/* Utils */
const fmt = n => new Intl.NumberFormat("fr-DZ", { maximumFractionDigits: 0 }).format(n) + " " + CONFIG.currency;
const el = s => document.querySelector(s);
const els = s => [...document.querySelectorAll(s)];
function saveCart() { localStorage.setItem("cart", JSON.stringify(state.cart)); updateCartCount(); }

/* Load */
document.addEventListener("DOMContentLoaded", async () => {
  // Load products
  const res = await fetch("./products.json");
  state.products = await res.json();
  buildCategoryFilter();
  renderGrid();
  hydrateContact();
  updateCart();
  bindUI();
  fillWilayas();
  el("#year").textContent = new Date().getFullYear();
});

/* Filters & grid */
function buildCategoryFilter() {
  const cats = [...new Set(state.products.map(p => p.category))].sort();
  const sel = el("#category");
  cats.forEach(c => {
    const o = document.createElement("option");
    o.value = c; o.textContent = c;
    sel.appendChild(o);
  });
}
function renderGrid() {
  const grid = el("#grid"); grid.innerHTML = "";
  const q = state.search.toLowerCase();
  let list = state.products.filter(p =>
    (!state.category || p.category === state.category) &&
    (p.name.toLowerCase().includes(q) || (p.tags||[]).some(t=>t.toLowerCase().includes(q)))
  );
  switch (state.sort) {
    case "price-asc": list.sort((a,b)=>a.price-b.price); break;
    case "price-desc": list.sort((a,b)=>b.price-a.price); break;
    case "name": list.sort((a,b)=>a.name.localeCompare(b.name)); break;
    default: list.sort((a,b)=> (b.pop||0)-(a.pop||0));
  }
  for (const p of list) {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <img class="img" src="${p.image}" alt="${p.name}">
      <div class="body">
        <h3 class="title">${p.name}</h3>
        <p class="muted">${p.category}</p>
        <div class="row space-between center">
          <strong class="price">${fmt(p.price)}</strong>
          <div class="qty">
            <label style="display:none" for="qty-${p.id}">Quantité</label>
            <input id="qty-${p.id}" type="number" min="1" value="1">
          </div>
        </div>
        <div class="actions">
          <button class="btn" data-id="${p.id}" data-action="add">Ajouter</button>
          <button class="btn" data-id="${p.id}" data-action="details">Détails</button>
        </div>
      </div>`;
    grid.appendChild(card);
  }
}

/* Cart */
function addToCart(id, qty=1) {
  const p = state.products.find(x=>x.id===id);
  if (!p) return;
  const item = state.cart.find(x=>x.id===id);
  if (item) item.qty += qty; else state.cart.push({ id, qty, price: p.price });
  saveCart(); updateCart();
}
function removeFromCart(id) { state.cart = state.cart.filter(x=>x.id!==id); saveCart(); updateCart(); }
function updateQty(id, qty) { const it = state.cart.find(x=>x.id===id); if (it){ it.qty = Math.max(1, qty); saveCart(); updateCart(); } }

function cartItemsDetailed() {
  return state.cart.map(it => {
    const p = state.products.find(x=>x.id===it.id) || {};
    return { ...it, name: p.name, image: p.image, price: p.price };
  });
}

function subtotal() { return state.cart.reduce((s,it)=> s + it.price*it.qty, 0); }

function updateCart() {
  const wrap = el("#cart-items"); wrap.innerHTML = "";
  for (const it of cartItemsDetailed()) {
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <img src="${it.image}" alt="${it.name}">
      <div>
        <p class="title">${it.name}</p>
        <p class="muted">${fmt(it.price)} × 
          <input type="number" min="1" value="${it.qty}" data-id="${it.id}" data-action="qty" style="width:56px">
        </p>
        <button class="icon-btn" data-id="${it.id}" data-action="remove">Retirer</button>
      </div>
      <div><strong>${fmt(it.price*it.qty)}</strong></div>`;
    wrap.appendChild(row);
  }
  const sub = subtotal();
  el("#subtotal").textContent = fmt(sub);
  const ship = Number(el("#shipping").value || 0);
  el("#total").textContent = fmt(sub + ship);
  updateCartCount();
}

function updateCartCount() {
  const count = state.cart.reduce((s,it)=>s+it.qty,0);
  el("#cart-count").textContent = count;
}

/* Checkout via WhatsApp */
function buildWhatsAppMessage(formData) {
  const lines = [];
  lines.push(`*${CONFIG.shopName} — Nouvelle commande*`);
  lines.push("");
  for (const it of cartItemsDetailed()) {
    lines.push(`• ${it.name} × ${it.qty} — ${fmt(it.price*it.qty)}`);
  }
  const ship = Number(el("#shipping").value || 0);
  lines.push("");
  lines.push(`Sous-total: ${fmt(subtotal())}`);
  lines.push(`Livraison: ${fmt(ship)}`);
  lines.push(`Total: *${fmt(subtotal()+ship)}*`);
  lines.push("");
  lines.push(`Client: ${formData.get('name')}`);
  lines.push(`Tél: ${formData.get('phone')}`);
  lines.push(`Wilaya: ${formData.get('wilaya')}`);
  lines.push(`Adresse: ${formData.get('address')}`);
  lines.push(`Paiement: ${formData.get('payment')}`);
  return encodeURIComponent(lines.join("\n"));
}

function openWhatsAppWithOrder(form) {
  const msg = buildWhatsAppMessage(new FormData(form));
  const url = `https://wa.me/${CONFIG.whatsappNumber.replace(/[^+\d]/g,"")}?text=${msg}`;
  window.open(url, "_blank");
}

/* UI bindings */
function bindUI() {
  el("#search").addEventListener("input", (e)=>{ state.search = e.target.value; renderGrid(); });
  el("#category").addEventListener("change", (e)=>{ state.category = e.target.value; renderGrid(); });
  el("#sort").addEventListener("change", (e)=>{ state.sort = e.target.value; renderGrid(); });
  el("#grid").addEventListener("click", (e)=>{
    const btn = e.target.closest("button[data-action]"); if(!btn) return;
    const id = (btn.dataset.id||"").trim(); const p = state.products.find(x=>x.id===id);
    if (!p) return;
    if (btn.dataset.action === "add") {
      const qtyInput = document.querySelector(`#qty-${id}`); const qty = Number(qtyInput?.value || 1);
      addToCart(id, qty);
      openCart();
    }
    if (btn.dataset.action === "details") { alert(p.description || "Détails à venir."); }
  });
  el("#open-cart").addEventListener("click", (e)=>{ e.preventDefault(); openCart(); });
  el("#close-cart").addEventListener("click", closeCart);
  el("#cart-backdrop").addEventListener("click", closeCart);
  el("#cart-items").addEventListener("input", (e)=>{
    const inp = e.target.closest("input[data-action='qty']"); if(!inp) return;
    updateQty(inp.dataset.id, Number(inp.value||1));
  });
  el("#cart-items").addEventListener("click", (e)=>{
    const btn = e.target.closest("button[data-action='remove']"); if(!btn) return;
    removeFromCart(btn.dataset.id);
  });
  el("#shipping").addEventListener("change", updateCart);
  el("#checkout-form").addEventListener("submit", (e)=>{
    e.preventDefault();
    if (state.cart.length===0) return alert("Votre panier est vide.");
    openWhatsAppWithOrder(e.target);
  });
}

function openCart(){ el("#cart").classList.add("open"); el("#cart-backdrop").classList.add("open"); }
function closeCart(){ el("#cart").classList.remove("open"); el("#cart-backdrop").classList.remove("open"); }

function hydrateContact() {
  const wa = el("#wa-link");
  wa.href = `https://wa.me/${CONFIG.whatsappNumber.replace(/[^+\d]/g,"")}`;
  const em = el("#email-link");
  em.href = `mailto:${CONFIG.supportEmail}`;
}

/* Wilayas of Algeria */
const WILAYAS = [
  "Adrar","Chlef","Laghouat","Oum El Bouaghi","Batna","Béjaïa","Biskra","Béchar","Blida","Bouira","Tamanrasset","Tébessa","Tlemcen","Tiaret","Tizi Ouzou","Alger","Djelfa","Jijel","Sétif","Saïda","Skikda","Sidi Bel Abbès","Annaba","Guelma","Constantine","Médéa","Mostaganem","MSila","Mascara","Ouargla","Oran","El Bayadh","Illizi","Bordj Bou Arréridj","Boumerdès","El Tarf","Tindouf","Tissemsilt","El Oued","Khenchela","Souk Ahras","Tipaza","Mila","Aïn Defla","Naâma","Aïn Témouchent","Ghardaïa","Relizane"
];
function fillWilayas(){
  const sel = el("#wilaya"); sel.innerHTML = "";
  WILAYAS.forEach(w=>{
    const o = document.createElement("option");
    o.value = w; o.textContent = w; sel.appendChild(o);
  });
}
