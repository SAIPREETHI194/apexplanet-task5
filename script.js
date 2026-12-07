/* ---------- DATA ---------- */
const products = [
  { id: 1, name: "Wireless Headphones", category: "Electronics", price: 2499, rating: 4.5 },
  { id: 2, name: "Smart Watch", category: "Electronics", price: 3999, rating: 4.2 },
  { id: 3, name: "Bluetooth Speaker", category: "Electronics", price: 1799, rating: 4.3 },
  { id: 4, name: "Power Bank", category: "Electronics", price: 1299, rating: 4.1 },
  { id: 5, name: "Running Shoes", category: "Fashion", price: 2999, rating: 4.6 },
  { id: 6, name: "Denim Jacket", category: "Fashion", price: 2199, rating: 4.0 },
  { id: 7, name: "Backpack", category: "Fashion", price: 1299, rating: 4.4 },
  { id: 8, name: "Sunglasses", category: "Fashion", price: 899, rating: 4.2 },
  { id: 9, name: "Coffee Mug Set", category: "Home", price: 599, rating: 4.1 },
  { id: 10, name: "Table Lamp", category: "Home", price: 899, rating: 3.9 },
  { id: 11, name: "Wall Clock", category: "Home", price: 749, rating: 4.2 },
  { id: 12, name: "Cushion Covers", category: "Home", price: 499, rating: 4.0 },
  { id: 13, name: "JavaScript Book", category: "Books", price: 499, rating: 4.8 },
  { id: 14, name: "Notebook Pack", category: "Books", price: 199, rating: 4.0 },
  { id: 15, name: "Web Design Guide", category: "Books", price: 699, rating: 4.7 },
  { id: 16, name: "Python Handbook", category: "Books", price: 599, rating: 4.6 }
];

const CART_KEY = "apexshop_cart";
const THEME_KEY = "apexshop_theme";

/* ---------- ELEMENTS ---------- */
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortSelect = document.getElementById("sortSelect");
const productGrid = document.getElementById("productGrid");
const resultCount = document.getElementById("resultCount");

const cartBtn = document.getElementById("cartBtn");
const cartCount = document.getElementById("cartCount");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const closeCart = document.getElementById("closeCart");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const checkoutBtn = document.getElementById("checkoutBtn");

const checkoutModal = document.getElementById("checkoutModal");
const closeModal = document.getElementById("closeModal");
const checkoutFormWrap = document.getElementById("checkoutFormWrap");
const checkoutForm = document.getElementById("checkoutForm");
const orderSuccess = document.getElementById("orderSuccess");
const orderMsg = document.getElementById("orderMsg");
const doneBtn = document.getElementById("doneBtn");

const themeBtn = document.getElementById("themeBtn");

/* ---------- HELPERS ---------- */
function formatPrice(value) {
  return "\u20B9" + value.toLocaleString("en-IN");
}

function findProduct(id) {
  return products.find(function (p) {
    return p.id === id;
  });
}

/* ---------- STORAGE ---------- */
function loadCart() {
  try {
    const saved = localStorage.getItem(CART_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch (error) {
    return {};
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (error) {
    /* storage unavailable: cart still works for this visit */
  }
}

let cart = loadCart();

/* ---------- PRODUCTS ---------- */
function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const sortBy = sortSelect.value;

  const list = products.filter(function (p) {
    const matchCategory = category === "all" || p.category === category;
    const matchSearch = p.name.toLowerCase().indexOf(query) !== -1;
    return matchCategory && matchSearch;
  });

  list.sort(function (a, b) {
    if (sortBy === "price-asc") {
      return a.price - b.price;
    }
    if (sortBy === "price-desc") {
      return b.price - a.price;
    }
    if (sortBy === "name-asc") {
      return a.name.localeCompare(b.name);
    }
    return b.rating - a.rating;
  });

  productGrid.innerHTML = "";
  resultCount.textContent = list.length + " product(s) found";

  if (list.length === 0) {
    const empty = document.createElement("p");
    empty.className = "no-results";
    empty.textContent = "No products match your search.";
    productGrid.appendChild(empty);
    return;
  }

  const fragment = document.createDocumentFragment();

  list.forEach(function (p) {
    const card = document.createElement("div");
    card.className = "product-card";

    const img = document.createElement("img");
    img.src = "https://picsum.photos/seed/apexshop" + p.id + "/300/200";
    img.alt = p.name;
    img.width = 300;
    img.height = 200;
    img.loading = "lazy";
    img.addEventListener("error", function () {
      img.style.visibility = "hidden";
    });

    const info = document.createElement("div");
    info.className = "product-info";

    const title = document.createElement("h3");
    title.textContent = p.name;

    const cat = document.createElement("p");
    cat.className = "product-category";
    cat.textContent = p.category;

    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = formatPrice(p.price);

    const rating = document.createElement("p");
    rating.className = "product-rating";
    rating.textContent = "\u2605 " + p.rating;

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "btn";
    addBtn.textContent = "Add to Cart";
    addBtn.addEventListener("click", function () {
      addToCart(p.id);
    });

    info.appendChild(title);
    info.appendChild(cat);
    info.appendChild(price);
    info.appendChild(rating);
    info.appendChild(addBtn);

    card.appendChild(img);
    card.appendChild(info);
    fragment.appendChild(card);
  });

  productGrid.appendChild(fragment);
}

/* Debounce the search box so it does not re-render on every keystroke */
let searchTimer;
searchInput.addEventListener("input", function () {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(renderProducts, 200);
});
categoryFilter.addEventListener("change", renderProducts);
sortSelect.addEventListener("change", renderProducts);

/* ---------- CART ---------- */
function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  renderCart();
  openCart();
}

function changeQty(id, change) {
  cart[id] = (cart[id] || 0) + change;
  if (cart[id] <= 0) {
    delete cart[id];
  }
  saveCart();
  renderCart();
}

function removeItem(id) {
  delete cart[id];
  saveCart();
  renderCart();
}

function renderCart() {
  cartItems.innerHTML = "";
  const ids = Object.keys(cart);
  let total = 0;
  let count = 0;

  if (ids.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-cart";
    empty.textContent = "Your cart is empty.";
    cartItems.appendChild(empty);
  }

  ids.forEach(function (key) {
    const id = Number(key);
    const product = findProduct(id);
    if (!product) {
      delete cart[key];
      return;
    }
    const qty = cart[key];
    total += product.price * qty;
    count += qty;

    const row = document.createElement("div");
    row.className = "cart-item";

    const left = document.createElement("div");
    const name = document.createElement("div");
    name.className = "cart-item-name";
    name.textContent = product.name;
    const price = document.createElement("div");
    price.className = "cart-item-price";
    price.textContent = formatPrice(product.price) + " x " + qty;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-btn";
    remove.textContent = "Remove";
    remove.addEventListener("click", function () {
      removeItem(id);
    });
    left.appendChild(name);
    left.appendChild(price);
    left.appendChild(remove);

    const controls = document.createElement("div");
    controls.className = "qty-controls";
    const minus = document.createElement("button");
    minus.type = "button";
    minus.className = "qty-btn";
    minus.textContent = "-";
    minus.setAttribute("aria-label", "Decrease quantity");
    minus.addEventListener("click", function () {
      changeQty(id, -1);
    });
    const qtyText = document.createElement("span");
    qtyText.textContent = qty;
    const plus = document.createElement("button");
    plus.type = "button";
    plus.className = "qty-btn";
    plus.textContent = "+";
    plus.setAttribute("aria-label", "Increase quantity");
    plus.addEventListener("click", function () {
      changeQty(id, 1);
    });
    controls.appendChild(minus);
    controls.appendChild(qtyText);
    controls.appendChild(plus);

    row.appendChild(left);
    row.appendChild(controls);
    cartItems.appendChild(row);
  });

  cartTotal.textContent = formatPrice(total);
  cartCount.textContent = count;
  checkoutBtn.disabled = count === 0;
}

function openCart() {
  cartDrawer.classList.add("open");
  overlay.classList.add("open");
}

function closeCartDrawer() {
  cartDrawer.classList.remove("open");
  overlay.classList.remove("open");
}

cartBtn.addEventListener("click", openCart);
closeCart.addEventListener("click", closeCartDrawer);
overlay.addEventListener("click", closeCartDrawer);

/* ---------- CHECKOUT ---------- */
const cName = document.getElementById("cName");
const cEmail = document.getElementById("cEmail");
const cAddress = document.getElementById("cAddress");
const cNameError = document.getElementById("cNameError");
const cEmailError = document.getElementById("cEmailError");
const cAddressError = document.getElementById("cAddressError");

function setError(input, errorEl, message) {
  errorEl.textContent = message;
  if (message) {
    input.classList.add("invalid");
  } else {
    input.classList.remove("invalid");
  }
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function openCheckout() {
  closeCartDrawer();
  checkoutForm.reset();
  setError(cName, cNameError, "");
  setError(cEmail, cEmailError, "");
  setError(cAddress, cAddressError, "");
  checkoutFormWrap.classList.remove("hidden");
  orderSuccess.classList.add("hidden");
  checkoutModal.classList.add("open");
}

function closeCheckout() {
  checkoutModal.classList.remove("open");
}

checkoutBtn.addEventListener("click", openCheckout);
closeModal.addEventListener("click", closeCheckout);
doneBtn.addEventListener("click", closeCheckout);
checkoutModal.addEventListener("click", function (event) {
  if (event.target === checkoutModal) {
    closeCheckout();
  }
});

checkoutForm.addEventListener("submit", function (event) {
  event.preventDefault();
  let valid = true;

  if (cName.value.trim() === "") {
    setError(cName, cNameError, "Name is required.");
    valid = false;
  } else {
    setError(cName, cNameError, "");
  }

  if (cEmail.value.trim() === "") {
    setError(cEmail, cEmailError, "Email is required.");
    valid = false;
  } else if (!isValidEmail(cEmail.value.trim())) {
    setError(cEmail, cEmailError, "Enter a valid email address.");
    valid = false;
  } else {
    setError(cEmail, cEmailError, "");
  }

  if (cAddress.value.trim().length < 10) {
    setError(cAddress, cAddressError, "Address must be at least 10 characters.");
    valid = false;
  } else {
    setError(cAddress, cAddressError, "");
  }

  if (!valid) {
    return;
  }

  const orderId = "AP" + Date.now().toString().slice(-6);
  orderMsg.textContent =
    "Thank you, " + cName.value.trim() + "! Your order " + orderId + " has been placed.";

  cart = {};
  saveCart();
  renderCart();

  checkoutFormWrap.classList.add("hidden");
  orderSuccess.classList.remove("hidden");
});

/* ---------- KEYBOARD ---------- */
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeCartDrawer();
    closeCheckout();
  }
});

/* ---------- DARK MODE ---------- */
function applyTheme(theme) {
  if (theme === "dark") {
    document.body.classList.add("dark");
  } else {
    document.body.classList.remove("dark");
  }
}

try {
  applyTheme(localStorage.getItem(THEME_KEY));
} catch (error) {
  /* ignore */
}

themeBtn.addEventListener("click", function () {
  const isDark = document.body.classList.toggle("dark");
  try {
    localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
  } catch (error) {
    /* ignore */
  }
});

/* ---------- START ---------- */
renderProducts();
renderCart();