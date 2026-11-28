import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  getDocs,
  onSnapshot,
  addDoc,
  doc,
  updateDoc,
  arrayUnion,
  increment,
  serverTimestamp,
  query,
  orderBy,
  where
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const STORE_CONFIG = {
  brandName: "Ahabib",
  currency: "৳",
  whatsappNumber: "8801307013788", // Replace with your WhatsApp number (880..., no +)
  messengerUsername: "rizumohammadrussell.env", // Replace with your Facebook Page username
  heroHeadline: "Timeless Elegance",
  dhakaDeliveryCharge: 60,
  outsideDhakaDeliveryCharge: 100,
  paymentNumbers: {
    bkash: "01307013788",
    nagad: "01824218467",
    rocket: "01824218467"
  },
  // Direct email alert when a customer submits a web order request or studio inquiry
  adminOrderEmail: "rizurasel.cse@gmail.com",
  adminDashboardUrl: "https://rasel006.github.io/ahabib-store/admin.html"
};

const firebaseConfig = {
  apiKey: "AIzaSyCn2QXgW6vMgcR4EBEhj7s6iavvnfCVINQ",
  authDomain: "ahabib-store.firebaseapp.com",
  projectId: "ahabib-store",
  storageBucket: "ahabib-store.firebasestorage.app",
  messagingSenderId: "579103995347",
  appId: "1:579103995347:web:d50855dc68ea3f54da2b26",
  measurementId: "G-7PXD945CTR"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Dress / wear categories that display size selection
const DRESS_CATEGORIES = new Set([
  "men-shirt",
  "panjabi",
  "t-shirt",
  "long-pant",
  "underwear",
  "women",
  "baby"
]);

const STARTER_PRODUCTS = [
  {
    id: "p1",
    name: "Executive Poplin Men Shirt",
    category: "men-shirt",
    price: 1850,
    compareAtPrice: 2200,
    stock: 18,
    sold: 54,
    description: "Crisp cotton-blend tailored shirt with refined collar and clean cuffs.",
    image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&q=80",
    reviews: [{ author: "Nabil H.", rating: 5, comment: "Sharp fit and comfortable fabric." }]
  },
  {
    id: "p2",
    name: "Royal Embroidered Panjabi",
    category: "panjabi",
    price: 3200,
    compareAtPrice: 3800,
    stock: 12,
    sold: 78,
    description: "Classic panjabi with subtle tonal embroidery for festive and Friday wear.",
    image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=800&q=80",
    reviews: [{ author: "Rafiul K.", rating: 5, comment: "Great stitching and breathable weave." }]
  },
  {
    id: "p3",
    name: "Heavyweight Luxury T-Shirt",
    category: "t-shirt",
    price: 1150,
    compareAtPrice: 1400,
    stock: 25,
    sold: 112,
    description: "Soft combed cotton t-shirt that keeps its shape wash after wash.",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80",
    reviews: [{ author: "Sabbir M.", rating: 5, comment: "Thick fabric, feels premium." }]
  },
  {
    id: "p4",
    name: "Tailored Chino Long Pant",
    category: "long-pant",
    price: 2150,
    compareAtPrice: 2500,
    stock: 15,
    sold: 46,
    description: "Stretch-comfort long pant cut for smart daily wear and travel.",
    image: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800&q=80",
    reviews: [{ author: "Imran D.", rating: 4, comment: "Clean taper and nice stretch." }]
  },
  {
    id: "p5",
    name: "Breathable Bamboo Trunk Underwear",
    category: "underwear",
    price: 750,
    compareAtPrice: 900,
    stock: 32,
    sold: 89,
    description: "Tag-free, moisture-wicking waistband trunk designed for all-day comfort.",
    image: "https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?w=800&q=80",
    reviews: [{ author: "Tanvir H.", rating: 5, comment: "Very soft and non-irritating." }]
  },
  {
    id: "p6",
    name: "Emerald Zari Festive Dress",
    category: "women",
    price: 6500,
    compareAtPrice: 7800,
    stock: 9,
    sold: 63,
    description: "Elegant women dress in rich emerald drape with delicate gold zari accents.",
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80",
    reviews: [{ author: "Nusrat J.", rating: 5, comment: "Stunning color and drape." }]
  },
  {
    id: "p7",
    name: "Soft Organic Baby Dress & Romper Set",
    category: "baby",
    price: 1650,
    compareAtPrice: 1950,
    stock: 20,
    sold: 58,
    description: "Ultra-gentle baby dress set made for delicate skin with easy snap closure.",
    image: "https://images.unsplash.com/photo-1522771930-78848d9293e8?w=800&q=80",
    reviews: [{ author: "Farhana M.", rating: 5, comment: "So soft for little ones!" }]
  },
  {
    id: "p8",
    name: "Amber & Cedar Lifestyle Set",
    category: "lifestyle",
    price: 2650,
    compareAtPrice: 3200,
    stock: 14,
    sold: 41,
    description: "Refined lifestyle home piece for warm ambiance and modern living spaces.",
    image: "https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?w=800&q=80",
    reviews: [{ author: "Mahira S.", rating: 5, comment: "Makes the room feel cozy." }]
  },
  {
    id: "p9",
    name: "Smart Fitness & Call Device Watch",
    category: "device",
    price: 4200,
    compareAtPrice: 4900,
    stock: 8,
    sold: 37,
    description: "Sleek smart device with bright display, health tracking, and long battery life.",
    image: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&q=80",
    reviews: [{ author: "Saif A.", rating: 4, comment: "Smooth UI and good battery backup." }]
  },
  {
    id: "p10",
    name: "MagSafe Braided Mobile Charger & Power Kit",
    category: "mobile-accessories",
    price: 1490,
    compareAtPrice: 1750,
    stock: 28,
    sold: 84,
    description: "Fast-charging mobile accessory bundle with reinforced cable and surge protection.",
    image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&q=80",
    reviews: [{ author: "Rohan M.", rating: 5, comment: "Charges quickly without heating up." }]
  },
  {
    id: "p11",
    name: "Aluminum Laptop Stand & USB-C Hub",
    category: "laptop-accessories",
    price: 2850,
    compareAtPrice: 3300,
    stock: 11,
    sold: 49,
    description: "Ergonomic laptop accessory elevating screen angle with multi-port connectivity.",
    image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&q=80",
    reviews: [{ author: "Adnan B.", rating: 5, comment: "Sturdy metal build for daily desk work." }]
  },
  {
    id: "p12",
    name: "Heritage Leather Bag",
    category: "leather-bag",
    price: 4900,
    compareAtPrice: 5600,
    stock: 0,
    sold: 66,
    description: "Structured leather bag with brass hardware and spacious interior compartments.",
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80",
    reviews: [{ author: "Zarin T.", rating: 5, comment: "Classic leather bag, high quality." }]
  }
];

const DEFAULT_NOTIFICATIONS = [
  {
    id: "n1",
    title: "Full Category Catalog & Dark Mode Live",
    message: "Browse shirts, panjabis, t-shirts, long pants, underwear, women & baby wear, lifestyle, devices, and accessories.",
    time: "Today"
  },
  {
    id: "n2",
    title: "Delivery Charge & Order Tracking",
    message: "Dhaka ৳60 and Outside Dhaka ৳100 via bKash, Nagad, or Rocket. Track step-by-step with your Order ID.",
    time: "Notice"
  }
];

let firestoreProducts = [];
let notifications = [...DEFAULT_NOTIFICATIONS];
let activeCategory = "all";
let searchTerm = "";
let sortMode = "featured";
let bag = JSON.parse(localStorage.getItem("ahabib_bag") || "[]");
let unreadNotifCount = Number(localStorage.getItem("ahabib_unread_notifs") || "2");
let currentSlide = 0;

/* Dark Mode Toggle */
function initTheme() {
  const savedTheme = localStorage.getItem("ahabib_theme") || "light";
  applyTheme(savedTheme === "dark");
}

function applyTheme(isDark) {
  document.body.classList.toggle("dark-mode", isDark);
  localStorage.setItem("ahabib_theme", isDark ? "dark" : "light");
  const btn = document.getElementById("theme-toggle-btn");
  if (btn) btn.textContent = isDark ? "☀️" : "🌙";
}

function toggleTheme() {
  const isCurrentlyDark = document.body.classList.contains("dark-mode");
  applyTheme(!isCurrentlyDark);
}

function isDressCategory(cat) {
  return DRESS_CATEGORIES.has((cat || "").toLowerCase());
}

function getDeliveryCharge() {
  const zone = document.getElementById("delivery-zone")?.value || "dhaka";
  return zone === "outside" ? STORE_CONFIG.outsideDhakaDeliveryCharge : STORE_CONFIG.dhakaDeliveryCharge;
}

function getCombinedCatalog() {
  const map = new Map();
  STARTER_PRODUCTS.forEach(p => map.set(p.id, { ...p, isStarter: true }));
  firestoreProducts.forEach(p => map.set(p.id, { ...p, isStarter: false }));
  return Array.from(map.values());
}

function getDiscountPercent(p) {
  const price = Number(p.price) || 0;
  const compare = Number(p.compareAtPrice) || 0;
  if (compare > price && price > 0) {
    return Math.round(((compare - price) / compare) * 100);
  }
  return 0;
}

function getAverageRating(p) {
  const list = Array.isArray(p.reviews) ? p.reviews : [];
  if (!list.length) return { avg: "4.9", count: 0 };
  const sum = list.reduce((acc, r) => acc + (Number(r.rating) || 5), 0);
  return { avg: (sum / list.length).toFixed(1), count: list.length };
}

function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function initBrandAndLinks() {
  document.getElementById("page-title").textContent = `${STORE_CONFIG.brandName} — Luxury Apparel & Lifestyle`;
  document.getElementById("brand-name-header").textContent = STORE_CONFIG.brandName;
  document.getElementById("brand-name-footer").textContent = STORE_CONFIG.brandName;
  document.getElementById("hero-headline").textContent = STORE_CONFIG.heroHeadline;
  document.getElementById("year-now").textContent = new Date().getFullYear();

  document.getElementById("pay-bkash-display").textContent = STORE_CONFIG.paymentNumbers.bkash;
  document.getElementById("pay-nagad-display").textContent = STORE_CONFIG.paymentNumbers.nagad;
  document.getElementById("pay-rocket-display").textContent = STORE_CONFIG.paymentNumbers.rocket;

  const waUrl = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(`Hello ${STORE_CONFIG.brandName}, I would like to inquire about a product.`)}`;
  const msgUrl = `https://m.me/${STORE_CONFIG.messengerUsername}`;

  ["wa-direct-link", "footer-wa", "floating-wa", "slide-wa-btn"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.href = waUrl;
  });
  ["msg-direct-link", "footer-msg"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.href = msgUrl;
  });
}

function initSlideshow() {
  const track = document.getElementById("slides-track");
  const dotsWrap = document.getElementById("slide-dots");
  if (!track || !dotsWrap) return;
  const total = track.children.length;

  dotsWrap.innerHTML = Array.from({ length: total }, (_, i) =>
    `<button class="slide-dot ${i === 0 ? "active" : ""}" data-slide="${i}" aria-label="Slide ${i + 1}"></button>`
  ).join("");

  function goToSlide(idx) {
    currentSlide = (idx + total) % total;
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
    dotsWrap.querySelectorAll(".slide-dot").forEach((d, i) => d.classList.toggle("active", i === currentSlide));
  }

  const prevBtn = document.getElementById("prev-slide");
  const nextBtn = document.getElementById("next-slide");
  if (prevBtn) prevBtn.onclick = () => goToSlide(currentSlide - 1);
  if (nextBtn) nextBtn.onclick = () => goToSlide(currentSlide + 1);
  dotsWrap.querySelectorAll(".slide-dot").forEach(dot => {
    dot.onclick = () => goToSlide(Number(dot.dataset.slide));
  });

  setInterval(() => goToSlide(currentSlide + 1), 5500);
}

function initScrollAnimations() {
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add("visible");
      });
    },
    { threshold: 0.08 }
  );
  document.querySelectorAll(".reveal-on-scroll").forEach(el => observer.observe(el));
}

function listenAboutRealtime() {
  try {
    onSnapshot(doc(db, "settings", "about"), (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (data.title) document.getElementById("about-title").textContent = data.title;
        if (data.body) document.getElementById("about-body").textContent = data.body;
      }
    });
  } catch (e) {}
}

function listenCatalogRealtime() {
  try {
    const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
    onSnapshot(q, (snap) => {
      firestoreProducts = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      renderProducts();
    }, () => renderProducts());
  } catch (e) {
    renderProducts();
  }
}

let firstNotifSnapshot = true;
function listenNotificationsRealtime() {
  try {
    const q = query(collection(db, "notifications"), orderBy("createdAt", "desc"));
    onSnapshot(q, (snap) => {
      if (!snap.empty) {
        notifications = snap.docs.map(d => {
          const data = d.data();
          return {
            id: d.id,
            title: data.title || "Store Update",
            message: data.message || "",
            time: data.createdAt?.toDate ? data.createdAt.toDate().toLocaleDateString() : "Just now"
          };
        });
        if (!firstNotifSnapshot) {
          unreadNotifCount = Math.min(99, unreadNotifCount + 1);
          localStorage.setItem("ahabib_unread_notifs", String(unreadNotifCount));
        }
        firstNotifSnapshot = false;
      }
      renderNotifications();
    }, () => renderNotifications());
  } catch (e) {
    renderNotifications();
  }
}

function updateNotifBadgeUI() {
  const badge = document.getElementById("notif-badge");
  if (!badge) return;
  if (unreadNotifCount > 0) {
    badge.textContent = String(unreadNotifCount);
    badge.classList.remove("hidden");
  } else {
    badge.textContent = "0";
    badge.classList.add("hidden");
  }
}

function renderNotifications() {
  updateNotifBadgeUI();
  const listEl = document.getElementById("notifications-list");
  if (!listEl) return;

  listEl.innerHTML = notifications.map(n => `
    <div class="notif-item">
      <strong>${escapeHtml(n.title)}</strong>
      <p>${escapeHtml(n.message)}</p>
      <span class="notif-time">${escapeHtml(n.time)}</span>
    </div>
  `).join("");
}

function openNotificationsModal() {
  unreadNotifCount = 0;
  localStorage.setItem("ahabib_unread_notifs", "0");
  updateNotifBadgeUI();
  document.getElementById("notif-modal")?.classList.remove("hidden");
}

function setActiveCategoryTab(cat) {
  document.querySelectorAll("#category-bar .filter-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.filter === cat);
  });
}

function renderProducts() {
  const grid = document.getElementById("product-grid");
  const countLabel = document.getElementById("result-count");
  if (!grid || !countLabel) return;

  let list = getCombinedCatalog();

  if (activeCategory !== "all") {
    list = list.filter(p => (p.category || "").toLowerCase() === activeCategory);
  }

  if (searchTerm.trim()) {
    const term = searchTerm.trim().toLowerCase();
    list = list.filter(p =>
      (p.name || "").toLowerCase().includes(term) ||
      (p.category || "").toLowerCase().includes(term) ||
      (p.description || "").toLowerCase().includes(term)
    );
  }

  if (sortMode === "discount") {
    list.sort((a, b) => getDiscountPercent(b) - getDiscountPercent(a));
  } else if (sortMode === "sold") {
    list.sort((a, b) => (Number(b.sold) || 0) - (Number(a.sold) || 0));
  } else if (sortMode === "stock") {
    list.sort((a, b) => (Number(b.stock) || 0) - (Number(a.stock) || 0));
  } else if (sortMode === "price-low") {
    list.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
  } else if (sortMode === "price-high") {
    list.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
  }

  countLabel.textContent = `Showing ${list.length} ${list.length === 1 ? "piece" : "pieces"}`;

  if (!list.length) {
    grid.innerHTML = `<div style="grid-column:1/-1; background:var(--white); padding:28px; border-radius:10px; text-align:center; border:1px solid var(--border);">
      <p style="font-weight:600; color:var(--text-dark);">No matching product found.</p>
      <button class="btn-gold" style="margin-top:10px;" id="reset-filter-btn">Show All Products</button>
    </div>`;
    const resetBtn = document.getElementById("reset-filter-btn");
    if (resetBtn) {
      resetBtn.onclick = () => {
        activeCategory = "all";
        searchTerm = "";
        document.getElementById("product-search").value = "";
        document.getElementById("clear-search-btn").classList.add("hidden");
        setActiveCategoryTab("all");
        renderProducts();
      };
    }
    return;
  }

  grid.innerHTML = list.map(p => {
    const discount = getDiscountPercent(p);
    const soldCount = Number(p.sold) || 0;
    const stockCount = Math.max(0, Number(p.stock ?? 0));
    const isOut = stockCount <= 0;
    const { avg, count } = getAverageRating(p);
    const showSize = isDressCategory(p.category);
    const safeImg = p.image || "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80";

    return `
      <article class="product-card">
        <div class="img-stage" onclick="window.openProductModal('${p.id}')">
          <img src="${escapeHtml(safeImg)}" alt="${escapeHtml(p.name)}" loading="lazy" />
          ${discount > 0 ? `<span class="discount-badge">-${discount}% OFF</span>` : ""}
          ${isOut ? `<span class="stock-out-badge">Stock Out</span>` : ""}
          <span class="zoom-pill">🔍 Zoom</span>
        </div>

        <div class="product-info">
          <div>
            <div class="top-meta">
              <span class="product-cat">${escapeHtml(p.category || "lifestyle")}</span>
              <span class="sold-tag">${soldCount} sold</span>
            </div>

            <h3 class="product-title" onclick="window.openProductModal('${p.id}')">${escapeHtml(p.name)}</h3>
            <div class="stock-line ${isOut ? "out" : ""}">
              ${isOut ? "Not Available — Stock Out (0)" : `Stock Available: ${stockCount}`}
            </div>
            <p class="product-desc">${escapeHtml(p.description || "Refined luxury craftsmanship by Ahabib.")}</p>

            <div class="rating-row">
              <span class="stars">★ ${avg}</span>
              <button type="button" class="review-link-btn" onclick="window.openProductModal('${p.id}')">
                ${count} ${count === 1 ? "review" : "reviews"}
              </button>
            </div>

            <div class="price-line">
              <span class="product-price">${STORE_CONFIG.currency}${Number(p.price || 0).toLocaleString()}</span>
              ${Number(p.compareAtPrice) > Number(p.price)
                ? `<span class="old-price">${STORE_CONFIG.currency}${Number(p.compareAtPrice).toLocaleString()}</span>`
                : ""}
            </div>
          </div>

          <div>
            ${showSize ? `
              <select id="size-${p.id}" class="size-select" ${isOut ? "disabled" : ""}>
                <option value="S">Size: S</option>
                <option value="M" selected>Size: M</option>
                <option value="L">Size: L</option>
                <option value="XL">Size: XL</option>
              </select>
            ` : ""}
            <div class="card-cta-row">
              <button type="button" class="btn-gold" onclick="window.addToBag('${p.id}')" ${isOut ? "disabled" : ""}>
                ${isOut ? "Stock Out" : "Add to Bag"}
              </button>
              <button type="button" class="btn-ghost-sm" onclick="window.openProductModal('${p.id}')">View</button>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

window.openProductModal = (id) => {
  const p = getCombinedCatalog().find(item => item.id === id);
  if (!p) return;

  const discount = getDiscountPercent(p);
  const stockCount = Math.max(0, Number(p.stock ?? 0));
  const isOut = stockCount <= 0;
  const { avg, count } = getAverageRating(p);
  const showSize = isDressCategory(p.category);
  const safeImg = p.image || "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80";
  const reviews = Array.isArray(p.reviews) ? p.reviews : [];

  const modalContent = document.getElementById("product-modal-content");
  if (!modalContent) return;

  modalContent.innerHTML = `
    <div class="drawer-header">
      <div>
        <span class="eyebrow-sm">${escapeHtml(p.category || "Ahabib")}</span>
        <h3>${escapeHtml(p.name)}</h3>
      </div>
      <button type="button" class="close-btn" id="close-product-modal">&times;</button>
    </div>

    <div class="product-modal-body">
      <div class="modal-img-box">
        <img src="${escapeHtml(safeImg)}" alt="${escapeHtml(p.name)}" />
        ${discount > 0 ? `<span class="discount-badge">-${discount}% OFF</span>` : ""}
      </div>

      <div class="modal-details-box">
        <div class="price-line">
          <span class="product-price">${STORE_CONFIG.currency}${Number(p.price || 0).toLocaleString()}</span>
          ${Number(p.compareAtPrice) > Number(p.price)
            ? `<span class="old-price">${STORE_CONFIG.currency}${Number(p.compareAtPrice).toLocaleString()}</span>`
            : ""}
        </div>

        <div class="stock-line ${isOut ? "out" : ""}">
          ${isOut ? "Not Available — Stock Out (0)" : `Stock Available: ${stockCount} • ${Number(p.sold) || 0} sold`}
        </div>

        <p class="product-desc">${escapeHtml(p.description || "Refined luxury craftsmanship by Ahabib.")}</p>

        ${showSize ? `
          <select id="modal-size-${p.id}" class="size-select" ${isOut ? "disabled" : ""}>
            <option value="S">Size: S</option>
            <option value="M" selected>Size: M</option>
            <option value="L">Size: L</option>
            <option value="XL">Size: XL</option>
          </select>
        ` : ""}

        <button type="button" class="btn-gold full-width" onclick="window.addToBag('${p.id}', true)" ${isOut ? "disabled" : ""}>
          ${isOut ? "Stock Out" : "Add to Bag"}
        </button>

        <div class="reviews-box">
          <h4>Customer Reviews (★ ${avg} • ${count})</h4>
          <div class="reviews-list">
            ${reviews.length
              ? reviews.map(r => `
                  <div class="review-item">
                    <strong>${escapeHtml(r.author || "Customer")}</strong> • <span>★ ${Number(r.rating) || 5}</span>
                    <p>${escapeHtml(r.comment || "")}</p>
                  </div>
                `).join("")
              : `<p class="muted-text">No reviews yet.</p>`}
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById("product-modal")?.classList.remove("hidden");
  document.getElementById("close-product-modal")?.addEventListener("click", () => {
    document.getElementById("product-modal")?.classList.add("hidden");
  });
};

/* Shopping Bag & Checkout */
function saveBag() {
  localStorage.setItem("ahabib_bag", JSON.stringify(bag));
  renderBag();
}

window.addToBag = (id, fromModal = false) => {
  const p = getCombinedCatalog().find(item => item.id === id);
  if (!p) return;
  const stockCount = Math.max(0, Number(p.stock ?? 0));
  if (stockCount <= 0) return;

  const showSize = isDressCategory(p.category);
  const sizeSelect = fromModal
    ? document.getElementById(`modal-size-${id}`)
    : document.getElementById(`size-${id}`);
  const selectedSize = showSize ? (sizeSelect?.value || "M") : "Standard";

  const existing = bag.find(item => item.id === id && item.size === selectedSize);
  const currentQty = existing ? existing.qty : 0;
  if (currentQty + 1 > stockCount) {
    alert(`Only ${stockCount} in stock.`);
    return;
  }

  if (existing) {
    existing.qty += 1;
  } else {
    bag.push({
      id: p.id,
      name: p.name,
      price: Number(p.price) || 0,
      size: selectedSize,
      qty: 1,
      image: p.image || "",
      isStarter: Boolean(p.isStarter)
    });
  }

  saveBag();
  document.getElementById("bag-drawer")?.classList.remove("hidden");
};

window.updateBagQty = (index, delta) => {
  const item = bag[index];
  if (!item) return;
  const product = getCombinedCatalog().find(p => p.id === item.id);
  const maxStock = Math.max(0, Number(product?.stock ?? 99));
  const nextQty = item.qty + delta;

  if (nextQty <= 0) {
    bag.splice(index, 1);
  } else if (nextQty <= maxStock) {
    item.qty = nextQty;
  }
  saveBag();
};

function renderBag() {
  const countEl = document.getElementById("bag-count");
  const itemsEl = document.getElementById("bag-items");
  const subtotalEl = document.getElementById("bag-subtotal");
  const deliveryEl = document.getElementById("bag-delivery");
  const grandTotalEl = document.getElementById("bag-grand-total");
  const zoneLabelEl = document.getElementById("zone-label-text");
  const payChargeEl = document.getElementById("pay-charge-amount");

  const totalQty = bag.reduce((sum, item) => sum + item.qty, 0);
  if (countEl) countEl.textContent = String(totalQty);

  const subtotal = bag.reduce((sum, item) => sum + (Number(item.price) || 0) * item.qty, 0);
  const delivery = bag.length > 0 ? getDeliveryCharge() : getDeliveryCharge();
  const zone = document.getElementById("delivery-zone")?.value || "dhaka";

  if (zoneLabelEl) zoneLabelEl.textContent = zone === "outside" ? "Outside Dhaka" : "Dhaka";
  if (subtotalEl) subtotalEl.textContent = `${STORE_CONFIG.currency}${subtotal.toLocaleString()}`;
  if (deliveryEl) deliveryEl.textContent = `${STORE_CONFIG.currency}${delivery.toLocaleString()}`;
  if (grandTotalEl) grandTotalEl.textContent = `${STORE_CONFIG.currency}${(subtotal + delivery).toLocaleString()}`;
  if (payChargeEl) payChargeEl.textContent = `${STORE_CONFIG.currency}${delivery.toLocaleString()}`;

  if (!itemsEl) return;
  if (!bag.length) {
    itemsEl.innerHTML = `<p class="muted-text" style="text-align:center; padding:20px;">Your bag is currently empty.</p>`;
    return;
  }

  itemsEl.innerHTML = bag.map((item, idx) => `
    <div class="bag-item">
      <img src="${escapeHtml(item.image || "")}" alt="${escapeHtml(item.name)}" />
      <div class="bag-item-info">
        <strong>${escapeHtml(item.name)}</strong>
        <small>Size: ${escapeHtml(item.size)} • ${STORE_CONFIG.currency}${Number(item.price).toLocaleString()}</small>
        <div class="qty-controls">
          <button type="button" onclick="window.updateBagQty(${idx}, -1)">-</button>
          <span>${item.qty}</span>
          <button type="button" onclick="window.updateBagQty(${idx}, 1)">+</button>
        </div>
      </div>
    </div>
  `).join("");
}

document.getElementById("delivery-zone")?.addEventListener("change", renderBag);

document.getElementById("checkout-form")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const statusEl = document.getElementById("order-status");
  const receiptEl = document.getElementById("last-order-receipt");

  if (!bag.length) {
    if (statusEl) statusEl.textContent = "Please add at least one product to your bag.";
    return;
  }

  const customerName = document.getElementById("cust-name").value.trim();
  const customerPhone = document.getElementById("cust-phone").value.trim();
  const address = document.getElementById("cust-address").value.trim();
  const paymentMethod = document.getElementById("payment-method").value;
  const senderNumber = document.getElementById("sender-number").value.trim();
  const trxId = document.getElementById("trx-id").value.trim();
  const zone = document.getElementById("delivery-zone")?.value || "dhaka";
  const deliveryCharge = zone === "outside" ? STORE_CONFIG.outsideDhakaDeliveryCharge : STORE_CONFIG.dhakaDeliveryCharge;
  const subtotal = bag.reduce((sum, item) => sum + (Number(item.price) || 0) * item.qty, 0);
  const total = subtotal + deliveryCharge;
  const orderId = `AHB-${Math.floor(100000 + Math.random() * 900000)}`;

  if (statusEl) statusEl.textContent = "Submitting order request...";

  try {
    await addDoc(collection(db, "orders"), {
      orderId,
      customerName,
      customerPhone,
      address,
      deliveryZone: zone === "outside" ? "Outside Dhaka" : "Inside Dhaka",
      deliveryCharge,
      paymentMethod,
      senderNumber,
      trxId,
      subtotal,
      total,
      status: "Pending",
      items: bag.map(i => ({ id: i.id, name: i.name, size: i.size, qty: i.qty, price: i.price })),
      createdAt: serverTimestamp()
    });

    for (const item of bag) {
      if (!item.isStarter) {
        try {
          await updateDoc(doc(db, "products", item.id), {
            stock: increment(-item.qty),
            sold: increment(item.qty)
          });
        } catch (err) {}
      }
    }

    const itemsSummary = bag.map(i => `${i.name} [${i.size}] x${i.qty}`).join(", ");
    const zoneText = zone === "outside" ? `Outside Dhaka (${STORE_CONFIG.currency}${deliveryCharge})` : `Inside Dhaka (${STORE_CONFIG.currency}${deliveryCharge})`;

    if (STORE_CONFIG.adminOrderEmail) {
      await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(STORE_CONFIG.adminOrderEmail)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
          _subject: `New Order Request: ${orderId} (${STORE_CONFIG.brandName})`,
          _template: "table",
          Order_ID: orderId,
          Customer: `${customerName} (${customerPhone})`,
          Delivery_Zone: zoneText,
          Payment: `${paymentMethod} | From: ${senderNumber} | TrxID: ${trxId}`,
          Total: `${STORE_CONFIG.currency}${total}`,
          Address: address,
          Items: itemsSummary,
          Accept_Order_Link: STORE_CONFIG.adminDashboardUrl
        })
      });
    }

    bag = [];
    saveBag();
    e.target.reset();

    if (statusEl) statusEl.textContent = "Order submitted! Save your Order ID to track progress.";
    if (receiptEl) {
      receiptEl.classList.remove("hidden");
      receiptEl.innerHTML = `
        <strong>Order ID: ${escapeHtml(orderId)}</strong><br/>
        Total: ${STORE_CONFIG.currency}${total.toLocaleString()} • Status: Pending
      `;
    }
  } catch (err) {
    console.error("Checkout error:", err);
    if (statusEl) statusEl.textContent = "Could not submit order. Please try again or order via WhatsApp.";
  }
});

document.getElementById("wa-order-btn")?.addEventListener("click", () => {
  if (!bag.length) {
    alert("Your bag is empty.");
    return;
  }
  const itemsText = bag.map(i => `• ${i.name} (${i.size}) x${i.qty} = ${STORE_CONFIG.currency}${i.price * i.qty}`).join("\n");
  const subtotal = bag.reduce((sum, item) => sum + item.price * item.qty, 0);
  const delivery = getDeliveryCharge();
  const msg = `Hello ${STORE_CONFIG.brandName}, I want to order:\n${itemsText}\nSubtotal: ${STORE_CONFIG.currency}${subtotal}\nDelivery: ${STORE_CONFIG.currency}${delivery}\nTotal: ${STORE_CONFIG.currency}${subtotal + delivery}`;
  window.open(`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`, "_blank");
});

/* Step-by-Step Order Tracker */
document.getElementById("track-order-form")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const qVal = document.getElementById("track-query")?.value.trim() || "";
  const resultEl = document.getElementById("track-result");
  if (!qVal || !resultEl) return;

  resultEl.classList.remove("hidden");
  resultEl.innerHTML = `<p class="muted-text">Searching order...</p>`;

  try {
    const byId = await getDocs(query(collection(db, "orders"), where("orderId", "==", qVal.toUpperCase())));
    let docs = byId.docs;

    if (!docs.length) {
      const byPhone = await getDocs(query(collection(db, "orders"), where("customerPhone", "==", qVal)));
      docs = byPhone.docs;
    }

    if (!docs.length) {
      resultEl.innerHTML = `<p class="muted-text">No order found for "<strong>${escapeHtml(qVal)}</strong>".</p>`;
      return;
    }

    const order = docs[0].data();
    const steps = ["Pending", "Accepted", "Out for Delivery", "Delivered"];
    const currentIdx = Math.max(0, steps.indexOf(order.status || "Pending"));
    const itemsText = Array.isArray(order.items)
      ? order.items.map(i => `${escapeHtml(i.name)} [${escapeHtml(i.size)}] x${i.qty}`).join(", ")
      : "";

    resultEl.innerHTML = `
      <div class="track-card-inner">
        <div class="track-top">
          <strong>Order ID: ${escapeHtml(order.orderId)}</strong>
          <span class="status-badge">${escapeHtml(order.status || "Pending")}</span>
        </div>
        <p class="muted-text">Customer: ${escapeHtml(order.customerName)} • Total: ${STORE_CONFIG.currency}${Number(order.total || 0).toLocaleString()}</p>
        <p class="muted-text">Items: ${itemsText}</p>
        <div class="track-steps">
          ${steps.map((s, idx) => `<div class="step-pill ${idx <= currentIdx ? "done" : ""}">${idx + 1}. ${s}</div>`).join("")}
        </div>
      </div>
    `;
  } catch (err) {
    resultEl.innerHTML = `<p class="muted-text">Unable to fetch tracking info right now.</p>`;
  }
});

/* UI Bindings: Drawers, Modals, Filters, Search & Sort */
function initUiBindings() {
  document.getElementById("theme-toggle-btn")?.addEventListener("click", toggleTheme);
  document.getElementById("drawer-theme-btn")?.addEventListener("click", toggleTheme);
  document.getElementById("footer-theme-btn")?.addEventListener("click", toggleTheme);

  const leftDrawer = document.getElementById("left-drawer");
  document.getElementById("open-left-menu")?.addEventListener("click", () => leftDrawer?.classList.remove("hidden"));
  document.getElementById("close-left-menu")?.addEventListener("click", () => leftDrawer?.classList.add("hidden"));
  document.querySelectorAll(".close-left-trigger").forEach(el => {
    el.addEventListener("click", () => leftDrawer?.classList.add("hidden"));
  });

  const bagDrawer = document.getElementById("bag-drawer");
  document.getElementById("open-bag-btn")?.addEventListener("click", () => bagDrawer?.classList.remove("hidden"));
  document.getElementById("footer-open-bag")?.addEventListener("click", () => bagDrawer?.classList.remove("hidden"));
  document.getElementById("close-bag-btn")?.addEventListener("click", () => bagDrawer?.classList.add("hidden"));

  document.getElementById("open-notif-btn")?.addEventListener("click", openNotificationsModal);
  document.getElementById("nav-notif-btn")?.addEventListener("click", openNotificationsModal);
  document.getElementById("menu-open-notif")?.addEventListener("click", openNotificationsModal);
  document.getElementById("footer-open-notif")?.addEventListener("click", openNotificationsModal);
  document.getElementById("close-notif-btn")?.addEventListener("click", () => {
    document.getElementById("notif-modal")?.classList.add("hidden");
  });

  const applyCategoryJump = (cat) => {
    activeCategory = (cat || "all").toLowerCase();
    setActiveCategoryTab(activeCategory);
    renderProducts();
    document.getElementById("collections")?.scrollIntoView({ behavior: "smooth" });
  };

  document.querySelectorAll("#category-bar .filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.filter || "all";
      setActiveCategoryTab(activeCategory);
      renderProducts();
    });
  });

  document.querySelectorAll("[data-jump-cat], .slide-cat-btn, .footer-cat-link").forEach(el => {
    el.addEventListener("click", () => applyCategoryJump(el.dataset.jumpCat || el.dataset.cat || "all"));
  });

  const searchInput = document.getElementById("product-search");
  const clearBtn = document.getElementById("clear-search-btn");
  searchInput?.addEventListener("input", (e) => {
    searchTerm = e.target.value || "";
    clearBtn?.classList.toggle("hidden", !searchTerm.trim());
    renderProducts();
  });
  clearBtn?.addEventListener("click", () => {
    if (searchInput) searchInput.value = "";
    searchTerm = "";
    clearBtn.classList.add("hidden");
    renderProducts();
  });

  document.getElementById("sort-select")?.addEventListener("change", (e) => {
    sortMode = e.target.value || "featured";
    renderProducts();
  });
}

/* Studio Inquiry — Direct Email via FormSubmit + Optional Firestore Backup */
const inquiryForm = document.getElementById("inquiry-form");
if (inquiryForm) {
  inquiryForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const status = document.getElementById("inq-status");
    const name = document.getElementById("inq-name")?.value.trim() || "";
    const phone = document.getElementById("inq-phone")?.value.trim() || "";
    const message = document.getElementById("inq-message")?.value.trim() || "";

    if (!name || !phone || !message) {
      if (status) status.textContent = "Please fill in your name, phone number, and message.";
      return;
    }

    if (status) status.textContent = "Sending message...";

    try {
      const emailRes = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(STORE_CONFIG.adminOrderEmail)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          _subject: `New Studio Inquiry from ${name} (${STORE_CONFIG.brandName})`,
          _template: "table",
          Customer_Name: name,
          Phone: phone,
          Message: message,
          Submitted_At: new Date().toISOString()
        })
      });

      if (!emailRes.ok) {
        throw new Error("FormSubmit request failed");
      }

      // ব্যাকআপ হিসেবে Firestore-এ সংরক্ষণ (আলাদা ইনবক্স বা রিপ্লাই প্যানেল ছাড়াই)
      await addDoc(collection(db, "messages"), {
        name,
        phone,
        message,
        channel: "direct_email",
        createdAt: serverTimestamp()
      });

      e.target.reset();
      if (status) status.textContent = "Message sent via email! Our team will reach out shortly.";
    } catch (err) {
      console.error("Studio inquiry error:", err);
      if (status) status.textContent = "Could not send message. Please tap WhatsApp above.";
    }
  });
}

/* Initialize Storefront */
initTheme();
initBrandAndLinks();
initSlideshow();
initScrollAnimations();
initUiBindings();
renderBag();
renderProducts();
renderNotifications();
listenAboutRealtime();
listenCatalogRealtime();
listenNotificationsRealtime();
