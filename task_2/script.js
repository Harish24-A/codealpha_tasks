
// =====================================
// CARTCRAFT - PRODUCT DATABASE
// =====================================

const imageLibrary = {
  Electronics: [
    "photo-1505740420928-5e560c06d30e",
    "photo-1593359677879-a4bb92f829d1",
    "photo-1509347528160-9a9e33742cdb",
    "photo-1546868871-7041f2a55e12"
  ],
  Fashion: [
    "photo-1490481651871-ab68de25d43d",
    "photo-1529139574466-a303027c1d8b",
    "photo-1483985988355-763728e1935b",
    "photo-1539109136881-3be0616acf4b"
  ],
  Shoes: [
    "photo-1542291026-7eec264c27ff",
    "photo-1549298916-b41d501d3772",
    "photo-1460353581641-37baddab0fa2"
  ],
  Watches: [
    "photo-1523275335684-37898b6baf30",
    "photo-1524592094714-0f0654e20314",
    "photo-1524805444758-089113d48a6d"
  ],
  Accessories: [
    "photo-1503602642458-232111445657",
    "photo-1511499767150-a48a237f0083",
    "photo-1526170375885-4d8ecf77b99f"
  ]
};

const categories = Object.keys(imageLibrary);
const products = [];

const productNames = {
  Electronics: ["Wireless Headphones", "Smart Speaker", "Premium Camera", "Smart Watch"],
  Fashion: ["Classic Jacket", "Designer Outfit", "Premium Shirt", "Urban Collection"],
  Shoes: ["Street Sneakers", "Classic Shoes", "Sport Runner", "Premium Trainers"],
  Watches: ["Luxury Watch", "Classic Timepiece", "Minimal Watch", "Elite Chronograph"],
  Accessories: ["Designer Bag", "Premium Sunglasses", "Travel Accessory", "Style Collection"]
};

// Generate 1500 demo products.
for (let i = 1; i <= 1500; i++) {
  const category = categories[(i - 1) % categories.length];
  const names = productNames[category];
  const images = imageLibrary[category];

  products.push({
    id: i,
    name: names[(i - 1) % names.length] + " " + i,
    category: category,
    price: 499 + ((i * 137) % 25000),
    image: images[(i - 1) % images.length],
    description: "Discover thoughtful design and premium quality with this carefully selected CartCraft collection. Made for everyday style and exceptional experiences."
  });
}

// =====================================
// APP DATA
// =====================================

let cart = JSON.parse(localStorage.getItem("cc_cart") || "[]");
let orders = JSON.parse(localStorage.getItem("cc_orders") || "[]");

let visibleProducts = [];
let currentPage = 0;
const pageSize = 20;

let authMode = "register";
let currentUser = JSON.parse(localStorage.getItem("cc_user") || "null");

function money(amount) {
  return "₹" + Number(amount).toLocaleString("en-IN");
}

function saveCart() {
  localStorage.setItem("cc_cart", JSON.stringify(cart));
  updateCartCount();
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function imageURL(id) {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=700&q=85`;
}

// =====================================
// PRODUCT LISTING
// =====================================

function filterProducts() {
  const search = document.getElementById("searchInput").value.toLowerCase();
  const category = document.getElementById("categoryFilter").value;
  const sort = document.getElementById("sortFilter").value;

  visibleProducts = products.filter(product => {
    const matchesSearch =
      product.name.toLowerCase().includes(search) ||
      product.category.toLowerCase().includes(search);

    const matchesCategory =
      category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  if (sort === "low") {
    visibleProducts.sort((a, b) => a.price - b.price);
  } else if (sort === "high") {
    visibleProducts.sort((a, b) => b.price - a.price);
  }

  currentPage = 0;
  document.getElementById("productGrid").innerHTML = "";
  document.getElementById("resultCount").textContent =
    `${visibleProducts.length} PRODUCTS FOUND`;

  loadMore();
}

function loadMore() {
  const grid = document.getElementById("productGrid");
  const start = currentPage * pageSize;
  const page = visibleProducts.slice(start, start + pageSize);

  page.forEach((product, index) => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.style.animationDelay = `${index * 35}ms`;

    card.innerHTML = `
      <div class="product-image">
        <img src="${imageURL(product.image)}"
             alt="${escapeHTML(product.name)}"
             loading="lazy">
        <span class="product-tag">CURATED</span>
      </div>
      <div class="product-info">
        <span class="product-category">${product.category.toUpperCase()}</span>
        <h3 class="product-name">${escapeHTML(product.name)}</h3>
        <div class="product-bottom">
          <span class="product-price">${money(product.price)}</span>
          <button class="view-btn" onclick="showProduct(${product.id})">
            VIEW →
          </button>
        </div>
      </div>
    `;

    grid.appendChild(card);
  });

  currentPage++;

  document.getElementById("loadMore").style.display =
    currentPage * pageSize >= visibleProducts.length ? "none" : "inline-block";
}

// =====================================
// PRODUCT DETAILS
// =====================================

function showProduct(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;

  document.getElementById("productDetails").innerHTML = `
    <div class="detail-layout">
      <img src="${imageURL(product.image)}" alt="${escapeHTML(product.name)}">
      <div>
        <p class="eyebrow">${product.category.toUpperCase()}</p>
        <h2>${escapeHTML(product.name)}</h2>
        <p>${escapeHTML(product.description)}</p>
        <div class="detail-price">${money(product.price)}</div>
        <p>✓ Premium collection</p>
        <p>✓ Quality selected</p>
        <button class="primary-btn" onclick="addToCart(${product.id});closeModal('productModal')"
          ADD TO BAG +
        </button>
      </div>
    </div>
  `;

  openModal("productModal");
}

// =====================================
// SHOPPING CART
// =====================================

function addToCart(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;

  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  saveCart();
  showToast("Added to your shopping bag");
}

function updateCartCount() {
  const count = cart.reduce((total, item) => total + item.qty, 0);
  document.getElementById("cartCount").textContent = count;
}

function openCart() {
  renderCart();
  openModal("cartModal");
}

function renderCart() {
  const container = document.getElementById("cartItems");

  if (!cart.length) {
    container.innerHTML = `
      <div class="empty-cart">
        <h3>Your bag is waiting.</h3>
        <p>Discover something exceptional.</p>
      </div>`;
  } else {
    container.innerHTML = cart.map(item => `
      <div class="cart-item">
        <img src="${imageURL(item.image)}" alt="${escapeHTML(item.name)}">
        <div class="cart-item-info">
          <h4>${escapeHTML(item.name)}</h4>
          <p>${money(item.price)}</p>
        </div>
        <div>
          <div class="qty-control">
            <button onclick="changeQty(${item.id},-1)">−</button>
            <span>${item.qty}</span>
            <button onclick="changeQty(${item.id},1)">+</button>
          </div>
          <button class="remove-btn" onclick="removeItem(${item.id})">Remove</button>
        </div>
      </div>
    `).join("");
  }

  document.getElementById("cartTotal").textContent = money(getTotal());
}

function getTotal() {
  return cart.reduce((total, item) => total + item.price * item.qty, 0);
}

function changeQty(id, change) {
  const item = cart.find(p => p.id === id);
  if (!item) return;

  item.qty += change;

  if (item.qty <= 0) {
    removeItem(id);
    return;
  }

  saveCart();
  renderCart();
}

function removeItem(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  renderCart();
  showToast("Product removed");
}

// =====================================
// CHECKOUT AND ORDER PROCESSING
// =====================================

function goCheckout() {
  if (!cart.length) {
    showToast("Your shopping bag is empty");
    return;
  }

  closeModal("cartModal");
  document.getElementById("checkoutTotal").textContent = money(getTotal());
  openModal("checkoutModal");
}

document.getElementById("checkoutForm").addEventListener("submit", function(event) {
  event.preventDefault();

  if (!cart.length) return;

  const form = new FormData(this);
  const payment = form.get("payment");

  const order = {
    id: "CC" + Date.now(),
    name: form.get("name"),
    phone: form.get("phone"),
    address: form.get("address"),
    payment: payment,
    items: cart.map(item => ({ ...item })),
    total: getTotal(),
    date: new Date().toLocaleString("en-IN"),
    status: payment === "Cash on Delivery"
      ? "Confirmed - Pay on Delivery"
      : "Demo Order - Payment Not Processed"
  };

  orders.unshift(order);
  localStorage.setItem("cc_orders", JSON.stringify(orders));

  cart = [];
  saveCart();
  this.reset();

  closeModal("checkoutModal");

  document.getElementById("successDetails").innerHTML = `
    Order ID: <strong>${escapeHTML(order.id)}</strong><br>
    Total: <strong>${money(order.total)}</strong><br>
    Payment: ${escapeHTML(order.payment)}<br>
    Status: ${escapeHTML(order.status)}
  `;

  openModal("successModal");
});

// =====================================
// USER REGISTRATION AND LOGIN - DEMO
// =====================================

function openAuth() {
  authMode = "register";
  updateAuthUI();
  openModal("authModal");
}

function toggleAuth(event) {
  event.preventDefault();
  authMode = authMode === "register" ? "login" : "register";
  updateAuthUI();
}

function updateAuthUI() {
  const isRegister = authMode === "register";

  document.getElementById("authTitle").textContent =
    isRegister ? "Create Account" : "Welcome Back";

  document.getElementById("authName").style.display =
    isRegister ? "block" : "none";

  document.getElementById("authName").required = isRegister;

  document.getElementById("authSwitch").innerHTML =
    isRegister
      ? 'Already registered? <a href="#" onclick="toggleAuth(event)">Login</a>'
      : 'New to CartCraft? <a href="#" onclick="toggleAuth(event)">Create Account</a>';
}

document.getElementById("authForm").addEventListener("submit", function(event) {
  event.preventDefault();

  const form = new FormData(this);
  const email = form.get("email").trim().toLowerCase();
  const password = form.get("password");

  // Frontend demonstration only. Use Django authentication in production.
  let users = JSON.parse(localStorage.getItem("cc_demo_users") || "[]");

  if (authMode === "register") {
    if (users.some(user => user.email === email)) {
      showToast("Account already exists. Please login.");
      return;
    }

    users.push({
      name: form.get("name").trim(),
      email: email,
      password: password
    });

    localStorage.setItem("cc_demo_users", JSON.stringify(users));
    showToast("Demo account created successfully");
  } else {
    const user = users.find(
      user => user.email === email && user.password === password
    );

    if (!user) {
      showToast("Invalid email or password");
      return;
    }

    currentUser = { name: user.name, email: user.email };
    localStorage.setItem("cc_user", JSON.stringify(currentUser));
    showToast("Welcome back, " + user.name);
  }

  closeModal("authModal");
  this.reset();
});

// =====================================
// ORDER HISTORY
// =====================================

function showOrders() {
  const container = document.getElementById("ordersList");

  if (!orders.length) {
    container.innerHTML = `<div class="empty-cart">No orders yet.</div>`;
  } else {
    container.innerHTML = orders.map(order => `
      <div class="order-box">
        <strong>Order ${escapeHTML(order.id)}</strong><br>
        Customer: ${escapeHTML(order.name)}<br>
        Date: ${escapeHTML(order.date)}<br>
        Payment: ${escapeHTML(order.payment)}<br>
        Products: ${order.items.map(item =>
          escapeHTML(item.name) + " × " + item.qty
        ).join(", ")}<br>
        Total: <strong>${money(order.total)}</strong><br>
        Status: ${escapeHTML(order.status)}
      </div>
    `).join("");
  }

  openModal("ordersModal");
}

// =====================================
// MODAL CONTROLS
// =====================================

function openModal(id) {
  document.getElementById(id).classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeModal(id) {
  document.getElementById(id).classList.remove("active");

  if (!document.querySelector(".modal.active")) {
    document.body.style.overflow = "";
  }
}

document.querySelectorAll(".modal").forEach(modal => {
  modal.addEventListener("click", event => {
    if (event.target === modal) {
      closeModal(modal.id);
    }
  });
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    document.querySelectorAll(".modal.active").forEach(modal => {
      closeModal(modal.id);
    });
  }
});

// =====================================
// NEWSLETTER DEMO
// =====================================

function subscribe(event) {
  event.preventDefault();
  document.getElementById("subscribeMessage").textContent =
    "Thank you for joining CartCraft!";
  document.getElementById("emailSubscribe").value = "";
}

// =====================================
// TOAST NOTIFICATION
// =====================================

let toastTimer;

function showToast(message) {
  let toast = document.getElementById("toast");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.style.cssText = `
      position:fixed;bottom:30px;left:50%;
      transform:translateX(-50%);
      background:#d7b477;color:#111;
      padding:14px 24px;z-index:500;
      font-size:12px;font-weight:bold;
      box-shadow:0 5px 25px #0008;
    `;
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.style.display = "block";

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.style.display = "none";
  }, 2400);
}

// =====================================
// CINEMATIC CURSOR EFFECT
// =====================================

const glow = document.getElementById("cursorGlow");

document.addEventListener("mousemove", event => {
  if (window.innerWidth > 700) {
    glow.style.left = event.clientX + "px";
    glow.style.top = event.clientY + "px";
  }
});

// =====================================
// INITIALIZE
// =====================================

filterProducts();
updateCartCount();
