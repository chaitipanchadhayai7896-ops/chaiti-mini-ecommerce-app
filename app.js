const STORAGE_KEY = "chaiti_minishop_cart_v1";
const FREE_DELIVERY_THRESHOLD = 2000;
const DELIVERY_FEE = 99;

// 8 made-up products with numeric prices (formatted only when displayed)
const products = [
  { id: "p-01", name: "Mechanical Desk Keyboard", category: "Audio & Input", price: 2499, imageText: "KEY-87" },
  { id: "p-02", name: "Wireless Ergonomic Mouse", category: "Audio & Input", price: 1199, imageText: "ERGO-M2" },
  { id: "p-03", name: "Aluminum Laptop Stand", category: "Desk Setup", price: 899, imageText: "STAND-PRO" },
  { id: "p-04", name: "USB-C 7-in-1 Hub", category: "Accessories", price: 1599, imageText: "HUB-C7" },
  { id: "p-05", name: "Studio Monitor Headphones", category: "Audio & Input", price: 3299, imageText: "SOUND-HD" },
  { id: "p-06", name: "Minimalist Desk Mat (XL)", category: "Desk Setup", price: 649, imageText: "MAT-XL" },
  { id: "p-07", name: "LED Monitor Light Bar", category: "Desk Setup", price: 1899, imageText: "LUMI-BAR" },
  { id: "p-08", name: "Braided Fast-Charge Cable", category: "Accessories", price: 399, imageText: "USB-C 2M" }
];

// Cart object keyed by product id -> quantity
let cart = loadCart();
let activeCategory = "All";

// DOM Elements
const categoryFiltersEl = document.getElementById("category-filters");
const productGridEl = document.getElementById("product-grid");
const cartCountEl = document.getElementById("cart-count");
const emptyCartMsgEl = document.getElementById("empty-cart-msg");
const cartContentEl = document.getElementById("cart-content");
const cartBodyEl = document.getElementById("cart-body");
const clearCartBtn = document.getElementById("clear-cart-btn");
const summarySubtotalEl = document.getElementById("summary-subtotal");
const summaryDeliveryEl = document.getElementById("summary-delivery");
const deliveryLabelEl = document.getElementById("delivery-label");
const summaryTotalEl = document.getElementById("summary-total");
const checkoutBtn = document.getElementById("checkout-btn");

// Dialog Elements
const checkoutDialog = document.getElementById("checkout-dialog");
const closeDialogBtn = document.getElementById("close-dialog-btn");
const continueShoppingBtn = document.getElementById("continue-shopping-btn");
const confirmDemoBtn = document.getElementById("confirm-demo-btn");
const dialogItemsEl = document.getElementById("dialog-items");
const dialogSubtotalEl = document.getElementById("dialog-subtotal");
const dialogDeliveryEl = document.getElementById("dialog-delivery");
const dialogTotalEl = document.getElementById("dialog-total");
const demoConfirmationEl = document.getElementById("demo-confirmation");

function formatINR(amount) {
  return amount.toLocaleString("en-IN", { style: "currency", currency: "INR" });
}

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Ignore storage errors
  }
}

function findProductById(id) {
  return products.find((product) => product.id === id);
}

// Cart Management Functions
function addToCart(id) {
  const product = findProductById(id);
  if (!product) return;

  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  renderCart();
}

function changeQuantity(id, delta) {
  if (!cart[id]) return;

  const nextQty = cart[id] + delta;
  if (nextQty <= 0) {
    removeItem(id);
    return;
  }

  cart[id] = nextQty;
  saveCart();
  renderCart();
}

function removeItem(id) {
  delete cart[id];
  saveCart();
  renderCart();
}

function clearCart() {
  cart = {};
  saveCart();
  renderCart();
}

// Totals calculation using reduce
function calculateTotals() {
  const entries = Object.entries(cart)
    .map(([id, qty]) => {
      const product = findProductById(id);
      return product ? { product, qty, lineTotal: product.price * qty } : null;
    })
    .filter(Boolean);

  const itemCount = entries.reduce((sum, entry) => sum + entry.qty, 0);
  const subtotal = entries.reduce((sum, entry) => sum + entry.lineTotal, 0);
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const grandTotal = subtotal + delivery;

  return { entries, itemCount, subtotal, delivery, grandTotal };
}

function renderFilters() {
  const categories = ["All", ...new Set(products.map((p) => p.category))];
  categoryFiltersEl.textContent = "";

  categories.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `filter-btn${cat === activeCategory ? " is-active" : ""}`;
    btn.textContent = cat;
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(cat === activeCategory));
    btn.addEventListener("click", () => {
      activeCategory = cat;
      renderFilters();
      renderCatalogue();
    });
    categoryFiltersEl.appendChild(btn);
  });
}

function renderCatalogue() {
  const visible =
    activeCategory === "All"
      ? products
      : products.filter((p) => p.category === activeCategory);

  productGridEl.textContent = "";

  visible.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";

    const thumb = document.createElement("div");
    thumb.className = "product-thumb";
    thumb.textContent = product.imageText;

    const category = document.createElement("p");
    category.className = "product-category";
    category.textContent = product.category;

    const name = document.createElement("h3");
    name.className = "product-name";
    name.textContent = product.name;

    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = formatINR(product.price);

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "btn btn-primary";
    addBtn.textContent = "Add to Cart";
    addBtn.dataset.productId = product.id;
    addBtn.addEventListener("click", () => addToCart(product.id));

    card.append(thumb, category, name, price, addBtn);
    productGridEl.appendChild(card);
  });
}

function renderCart() {
  const { entries, itemCount, subtotal, delivery, grandTotal } = calculateTotals();
  cartCountEl.textContent = String(itemCount);

  if (entries.length === 0) {
    emptyCartMsgEl.hidden = false;
    cartContentEl.hidden = true;
    clearCartBtn.hidden = true;
    return;
  }

  emptyCartMsgEl.hidden = true;
  cartContentEl.hidden = false;
  clearCartBtn.hidden = false;
  cartBodyEl.textContent = "";

  entries.forEach(({ product, qty, lineTotal }) => {
    const tr = document.createElement("tr");

    const tdName = document.createElement("td");
    tdName.textContent = product.name;

    const tdPrice = document.createElement("td");
    tdPrice.textContent = formatINR(product.price);

    const tdQty = document.createElement("td");
    const qtyWrap = document.createElement("div");
    qtyWrap.className = "qty-control";

    const minusBtn = document.createElement("button");
    minusBtn.type = "button";
    minusBtn.className = "qty-btn";
    minusBtn.textContent = "−";
    minusBtn.setAttribute("aria-label", `Decrease quantity of ${product.name}`);
    minusBtn.addEventListener("click", () => changeQuantity(product.id, -1));

    const qtyVal = document.createElement("span");
    qtyVal.className = "qty-value";
    qtyVal.textContent = String(qty);

    const plusBtn = document.createElement("button");
    plusBtn.type = "button";
    plusBtn.className = "qty-btn";
    plusBtn.textContent = "+";
    plusBtn.setAttribute("aria-label", `Increase quantity of ${product.name}`);
    plusBtn.addEventListener("click", () => changeQuantity(product.id, 1));

    qtyWrap.append(minusBtn, qtyVal, plusBtn);
    tdQty.appendChild(qtyWrap);

    const tdTotal = document.createElement("td");
    tdTotal.textContent = formatINR(lineTotal);

    const tdRemove = document.createElement("td");
    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "remove-btn";
    removeBtn.textContent = "Remove";
    removeBtn.setAttribute("aria-label", `Remove ${product.name} from cart`);
    removeBtn.addEventListener("click", () => removeItem(product.id));
    tdRemove.appendChild(removeBtn);

    tr.append(tdName, tdPrice, tdQty, tdTotal, tdRemove);
    cartBodyEl.appendChild(tr);
  });

  summarySubtotalEl.textContent = formatINR(subtotal);
  deliveryLabelEl.textContent =
    delivery === 0 ? "Delivery Fee (Free unlocked!)" : "Delivery Fee (Free over ₹2,000)";
  summaryDeliveryEl.textContent = delivery === 0 ? "FREE" : formatINR(delivery);
  summaryTotalEl.textContent = formatINR(grandTotal);
}

function openCheckoutPreview() {
  const { entries, subtotal, delivery, grandTotal } = calculateTotals();
  if (entries.length === 0) return;

  demoConfirmationEl.hidden = true;
  dialogItemsEl.textContent = "";

  entries.forEach(({ product, qty, lineTotal }) => {
    const row = document.createElement("div");
    row.className = "dialog-item-row";

    const left = document.createElement("span");
    left.textContent = `${product.name} × ${qty}`;

    const right = document.createElement("strong");
    right.textContent = formatINR(lineTotal);

    row.append(left, right);
    dialogItemsEl.appendChild(row);
  });

  dialogSubtotalEl.textContent = formatINR(subtotal);
  dialogDeliveryEl.textContent = delivery === 0 ? "FREE" : formatINR(delivery);
  dialogTotalEl.textContent = formatINR(grandTotal);

  checkoutDialog.showModal();
}

// Event Listeners
clearCartBtn.addEventListener("click", clearCart);
checkoutBtn.addEventListener("click", openCheckoutPreview);
closeDialogBtn.addEventListener("click", () => checkoutDialog.close());
continueShoppingBtn.addEventListener("click", () => checkoutDialog.close());
confirmDemoBtn.addEventListener("click", () => {
  demoConfirmationEl.hidden = false;
});

// Initial render
renderFilters();
renderCatalogue();
renderCart();
