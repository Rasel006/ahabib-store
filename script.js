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
  heroHeadline: "Timeless Elegance"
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

const STARTER_PRODUCTS = [
  {
    id: "p1",
    name: "Emerald Zari Gown",
    category: "women",
    price: 6500,
    compareAtPrice: 7800,
    sold: 48,
    description: "Floor-grazing festive gown in deep emerald silk blend with hand-worked gold zari motifs and breathable inner lining.",
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80",
    reviews: [
      { author: "Nusrat J.", rating: 5, comment: "Rich fabric and exact fitting. Got so many compliments!" },
      { author: "Tania R.", rating: 5, comment: "Gold zari detailing looks even better in person." }
    ]
  },
  {
    id: "p2",
    name: "Royal Velvet Sherwani",
    category: "men",
    price: 8200,
    compareAtPrice: 9500,
    sold: 31,
    description: "Structured evening sherwani crafted from plush velvet with subtle antique gold collar accents.",
    image: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800&q=80",
    reviews: [
      { author: "Tanvir H.", rating: 5, comment: "Very regal cut and comfortable for long events." }
    ]
  },
  {
    id: "p3",
    name: "Gold Embroidered Silk Set",
    category: "women",
    price: 5400,
    compareAtPrice: 6200,
    sold: 64,
    description: "Three-piece luxury ensemble featuring fluid drape, delicate gold threadwork, and matching dupatta.",
    image: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=800&q=80",
    reviews: [
      { author: "Farhana M.", rating: 4, comment: "Lightweight and classy. Fast delivery too." }
    ]
  },
  {
    id: "p4",
    name: "Artisan Tailored Panjabi",
    category: "men",
    price: 3800,
    compareAtPrice: 4400,
    sold: 92,
    description: "Crisp handloom-inspired panjabi with concealed placket and clean tailored shoulders for day-to-night wear.",
    image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=800&q=80",
    reviews: [
      { author: "Rafiul K.", rating: 5, comment: "Best everyday panjabi in my wardrobe." }
    ]
  },
  {
    id: "p5",
    name: "Amber & Cedar Lifestyle Diffuser Set",
    category: "lifestyle",
    price: 2650,
    compareAtPrice: 3200,
    sold: 53,
    description: "Warm amber, cedarwood, and gold-cap glass vessel designed to elevate living spaces, study rooms, and lounges.",
    image: "https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?w=800&q=80",
    reviews: [
      { author: "Mahira S.", rating: 5, comment: "Calming luxury aroma without being overpowering." }
    ]
  },
  {
    id: "p6",
    name: "Heritage Leather Weekender & Card Set",
    category: "accessories",
    price: 4900,
    compareAtPrice: 5600,
    sold: 27,
    description: "Full-grain structured carryall with brass hardware, ideal for short escapes, work commutes, and gifting.",
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80",
    reviews: [
      { author: "Saif A.", rating: 5, comment: "Strong zippers and clean stitching." }
    ]
  },
  {
    id: "p7",
    name: "Obsidian & Gold Loafer Edit",
    category: "footwear",
    price: 4300,
    compareAtPrice: 4900,
    sold: 39,
    description: "Supple cushioned dress loafers finished with a minimal gold bar detail for effortless smart styling.",
    image: "https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=800&q=80",
    reviews: [
      { author: "Imran D.", rating: 4, comment: "Soft insole, easy to wear all day." }
    ]
  },
  {
    id: "p8",
    name: "Oud Gold Extrait Reserve",
    category: "fragrance",
    price: 3450,
    compareAtPrice: 4000,
    sold: 71,
    description: "Long-lasting woody-amber signature scent blended with warm spice and smooth sandalwood base notes.",
    image: "https://images.unsplash.com/photo-1541643600914-78b084683601?w=800&q=80",
    reviews: [
      { author: "Zarin T.", rating: 5, comment: "Stays on clothes for hours. Packaging is premium." }
    ]
  }
];

const DEFAULT_NOTIFICATIONS = [
  {
    id: "n1",
    title: "Signature Festive & Lifestyle Drop Live",
    message: "New dresses, home lifestyle pieces, and gold-accented essentials are now open for guest checkout.",
    time: "Today"
  },
  {
    id: "n2",
    title: "Instant Order Tracking & WhatsApp Concierge",
    message: "Every order generates a tracking ID you can check anytime in the Track Order section.",
    time: "This Week"
  }
];

let firestoreProducts = [];
let notifications = [...DEFAULT_NOTIFICATIONS];
let activeCategory = "all";
let searchTerm = "";
let sortMode = "featured";
let bag = JSON.parse(localStorage.getItem("ahabib_bag") || "[]");
let currentSlide = 0;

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

function initBrandAndLinks() {
  document.getElementById("page-title").textContent = `${STORE_CONFIG.brandName} — Luxury Apparel & Lifestyle`;
  document.getElementById("brand-name-header").textContent = STORE_CONFIG.brandName;
  document.getElementById("brand-name-footer").textContent = STORE_CONFIG.brandName;
  document.getElementById("hero-headline").textContent = STORE_CONFIG.heroHeadline;
  document.getElementById("year-now").textContent = new Date().getFullYear();

  const waUrl = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(`Hello ${STORE_CONFIG.brandName}, I would like to know more about your dresses and lifestyle products.`)}`;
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

/* Slideshow */
function initSlideshow() {
  const track = document.getElementById("slides-track");
  const dotsWrap = document.getElementById("slide-dots");
  const total = track.children.length;

  dotsWrap.innerHTML = Array.from({ length: total }, (_, i) =>
    `<button class="slide-dot ${i === 0 ? "active" : ""}" data-slide="${i}" aria-label="Slide ${i + 1}"></button>`
  ).join("");

  function goToSlide(idx) {
    currentSlide = (idx + total) % total;
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
    dotsWrap.querySelectorAll(".slide-dot").forEach((d, i) => d.classList.toggle("active", i === currentSlide));
  }

  document.getElementById("prev-slide").onclick = () => goToSlide(currentSlide - 1);
  document.getElementById("next-slide").onclick = () => goToSlide(currentSlide + 1);
  dotsWrap.querySelectorAll(".slide-dot").forEach(dot => {
    dot.onclick = () => goToSlide(Number(dot.dataset.slide));
  });

  setInterval(() => goToSlide(currentSlide + 1), 5500);
}

/* Scroll Animations */
function initScrollAnimations() {
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add("visible");
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal-on-scroll").forEach(el => observer.observe(el));
}

/* Realtime Firestore Listeners */
function listenCatalogRealtime() {
  try {
    const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
    onSnapshot(q, (snap) => {
      firestoreProducts = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      renderProducts();
    }, (err) => {
      console.error("Products listener error:", err);
      renderProducts();
    });
  } catch (e) {
    renderProducts();
  }
}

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
      }
      renderNotifications();
    }, () => renderNotifications());
  } catch (e) {
    renderNotifications();
  }
}

function renderNotifications() {
  const badge = document.getElementById("notif-badge");
  if (badge) badge.textContent = notifications.length;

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

function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderProducts() {
  const grid = document.getElementById("product-grid");
  const countLabel = document.getElementById("result-count");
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
  } else if (sortMode === "price-low") {
    list.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
  } else if (sortMode === "price-high") {
    list.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
  }

  countLabel.textContent = `Showing ${list.length} ${list.length === 1 ? "piece" : "pieces"}${activeCategory !== "all" ? ` in ${activeCategory}` : ""}`;

  if (!list.length) {
    grid.innerHTML = `<div style="grid-column:1/-1; background:#fff; padding:28px; border-radius:10px; text-align:center; border:1px solid var(--border);">
      <p style="font-weight:600; color:var(--emerald);">No matching dress or product found.</p>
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
    const { avg, count } = getAverageRating(p);
    const safeImg = p.image || "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80";

    return `
      <article class="product-card">
        <div class="img-stage" onclick="window.openProductModal('${p.id}')">
          <img src="${escapeHtml(safeImg)}" alt="${escapeHtml(p.name)}" loading="lazy" />
          ${discount > 0 ? `<span class="discount-badge">-${discount}% OFF</span>` : ""}
          <span class="zoom-pill">🔍 View & Zoom</span>
        </div>

        <div class="product-info">
          <div>
            <div class="top-meta">
              <span class="product-cat">${escapeHtml(p.category || "collection")}</span>
              <span class="sold-tag">${soldCount} sold</span>
            </div>

            <h3 class="product-title" onclick="window.openProductModal('${p.id}')">${escapeHtml(p.name)}</h3>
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
            <select id="size-${p.id}" class="size-select">
              <option value="Standard">Option: Standard / Free</option>
              <option value="S">Size: S</option>
              <option value="M" selected>Size: M</option>
              <option value="L">Size: L</option>
              <option value="XL">Size: XL</option>
            </select>
            <div class="card-cta-row">
              <button type="button" class="btn-gold" onclick="window.addToBag('${p.id}')">Add to Bag</button>
              <button type="button" class="btn-ghost-sm" onclick="window.openProductModal('${p.id}')">Details</button>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

/* Product Modal with Zoom & Reviews */
window.openProductModal = (id) => {
  const p = getCombinedCatalog().find(item => item.id === id);
  if (!p) return;

  const discount = getDiscountPercent(p);
  const { avg, count } = getAverageRating(p);
  const reviews = Array.isArray(p.reviews) ? p.reviews : [];
  const safeImg = p.image || "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80";

  const modalCard = document.getElementById("product-modal-content");
  modalCard.innerHTML = `
    <div class="drawer-header">
      <div>
        <span class="eyebrow-sm">${escapeHtml(p.category || "Ahabib")} • ${Number(p.sold) || 0} sold</span>
        <h3 style="font-size:1.65rem; color:var(--emerald);">${escapeHtml(p.name)}</h3>
      </div>
      <button type="button" class="close-btn" id="close-prod-modal">&times;</button>
    </div>

    <div class="modal-product-grid">
      <div>
        <div class="zoom-box">
          <img id="modal-zoom-img" src="${escapeHtml(safeImg)}" alt="${escapeHtml(p.name)}" />
        </div>
        <p style="font-size:0.75rem; color:var(--text-muted); margin-top:6px;">
          Tap image to toggle 1.65x zoom • Full preview active
        </p>
      </div>

      <div>
        <div class="price-line">
          <strong style="font-size:1.3rem; color:var(--emerald);">${STORE_CONFIG.currency}${Number(p.price || 0).toLocaleString()}</strong>
          ${Number(p.compareAtPrice) > Number(p.price)
            ? `<span class="old-price">${STORE_CONFIG.currency}${Number(p.compareAtPrice).toLocaleString()}</span>`
            : ""}
          ${discount > 0 ? `<span class="discount-badge" style="position:static;">Save ${discount}%</span>` : ""}
        </div>

        <p style="font-size:0.85rem; color:var(--text-dark); margin-bottom:12px;">
          ${escapeHtml(p.description || "Crafted with luxury finishing and careful quality checks.")}
        </p>

        <select id="modal-size-select" class="size-select">
          <option value="Standard">Option: Standard / Free</option>
          <option value="S">Size: S</option>
          <option value="M" selected>Size: M</option>
          <option value="L">Size: L</option>
          <option value="XL">Size: XL</option>
        </select>

        <button type="button" class="btn-gold full-width" id="modal-add-bag-btn">Add to Shopping Bag</button>

        <div class="reviews-box">
          <div class="rating-row">
            <strong>Customer Reviews (★ ${avg} • ${count})</strong>
          </div>

          <div id="modal-reviews-list">
            ${reviews.length
              ? reviews.map(r => `
                  <div class="review-entry">
                    <strong>${escapeHtml(r.author || "Verified Buyer")}</strong> — <span class="stars">${"★".repeat(Number(r.rating) || 5)}</span>
                    <p style="margin-top:2px;">${escapeHtml(r.comment || "")}</p>
                  </div>
                `).join("")
              : `<p style="font-size:0.78rem; color:var(--text-muted); margin-bottom:8px;">No written reviews yet. Be the first to review!</p>`}
          </div>

          <form id="add-review-form" class="checkout-form" style="margin-top:8px;">
            <input type="text" id="rev-author" placeholder="Your Name" required />
            <select id="rev-rating">
              <option value="5">5 Stars — Excellent</option>
              <option value="4">4 Stars — Very Good</option>
              <option value="3">3 Stars — Good</option>
            </select>
            <input type="text" id="rev-comment" placeholder="Write your review about quality or fit..." required />
            <button type="submit" class="btn-emerald full-width">Submit Review</button>
            <p id="rev-status" class="status-text"></p>
          </form>
        </div>
      </div>
    </div>
  `;

  document.getElementById("product-modal").classList.remove("hidden");
  document.getElementById("close-prod-modal").onclick = () => document.getElementById("product-modal").classList.add("hidden");

  const zoomImg = document.getElementById("modal-zoom-img");
  zoomImg.onclick = () => zoomImg.classList.toggle("zoomed");

  document.getElementById("modal-add-bag-btn").onclick = () => {
    const chosenSize = document.getElementById("modal-size-select").value;
    addItemToBag(p, chosenSize);
    document.getElementById("product-modal").classList.add("hidden");
    document.getElementById("bag-drawer").classList.remove("hidden");
  };

  document.getElementById("add-review-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const author = document.getElementById("rev-author").value.trim();
    const rating = Number(document.getElementById("rev-rating").value) || 5;
    const comment = document.getElementById("rev-comment").value.trim();
    const revStatus = document.getElementById("rev-status");
    const newReview = { author, rating, comment };

    if (!p.isStarter) {
      try {
        await updateDoc(doc(db, "products", p.id), {
          reviews: arrayUnion(newReview)
        });
      } catch (err) {
        console.error(err);
      }
    }

    p.reviews = [...reviews, newReview];
    revStatus.textContent = "Thank you! Your review has been posted.";
    document.getElementById("modal-reviews-list").innerHTML = p.reviews.map(r => `
      <div class="review-entry">
        <strong>${escapeHtml(r.author)}</strong> — <span class="stars">${"★".repeat(Number(r.rating) || 5)}</span>
        <p style="margin-top:2px;">${escapeHtml(r.comment)}</p>
      </div>
    `).join("");
    e.target.reset();
    renderProducts();
  });
};

/* Bag & Guest Checkout */
function addItemToBag(product, size) {
  const existing = bag.find(item => item.id === product.id && item.size === size);
  if (existing) {
    existing.qty += 1;
  } else {
    bag.push({
      id: product.id,
      name: product.name,
      price: Number(product.price) || 0,
      size,
      qty: 1,
      isStarter: Boolean(product.isStarter)
    });
  }
  saveAndRenderBag();
}

window.addToBag = (id) => {
  const product = getCombinedCatalog().find(p => p.id === id);
  if (!product) return;
  const sizeEl = document.getElementById(`size-${id}`);
  const size = sizeEl ? sizeEl.value : "M";
  addItemToBag(product, size);
  document.getElementById("bag-drawer").classList.remove("hidden");
};

window.updateQty = (index, delta) => {
  bag[index].qty += delta;
  if (bag[index].qty <= 0) bag.splice(index, 1);
  saveAndRenderBag();
};

function saveAndRenderBag() {
  localStorage.setItem("ahabib_bag", JSON.stringify(bag));
  const totalQty = bag.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = bag.reduce((sum, i) => sum + i.price * i.qty, 0);

  document.getElementById("bag-count").textContent = totalQty;
  document.getElementById("bag-subtotal").textContent = `${STORE_CONFIG.currency}${subtotal.toLocaleString()}`;

  const container = document.getElementById("bag-items");
  if (!bag.length) {
    container.innerHTML = `<p style="color:#666; padding:16px 0;">Your bag is currently empty.</p>`;
    return;
  }

  container.innerHTML = bag.map((item, idx) => `
    <div class="bag-item">
      <div>
        <strong>${escapeHtml(item.name)}</strong><br/>
        <small>Size: ${escapeHtml(item.size)} • ${STORE_CONFIG.currency}${Number(item.price).toLocaleString()}</small>
      </div>
      <div class="qty-controls">
        <button type="button" class="qty-btn" onclick="window.updateQty(${idx}, -1)">-</button>
        <span>${item.qty}</span>
        <button type="button" class="qty-btn" onclick="window.updateQty(${idx}, 1)">+</button>
      </div>
    </div>
  `).join("");
}

document.getElementById("checkout-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const status = document.getElementById("order-status");
  const receiptBox = document.getElementById("last-order-receipt");
  if (!bag.length) {
    status.textContent = "Please add at least one item first.";
    return;
  }

  const trackingCode = `AHB-${Math.floor(100000 + Math.random() * 900000)}`;
  const orderData = {
    trackingCode,
    channel: "Web Guest Checkout",
    customerName: document.getElementById("cust-name").value.trim(),
    customerPhone: document.getElementById("cust-phone").value.trim(),
    address: document.getElementById("cust-address").value.trim(),
    paymentMethod: document.getElementById("payment-method").value,
    items: bag,
    totalAmount: bag.reduce((s, i) => s + i.price * i.qty, 0),
    status: "Pending",
    createdAt: serverTimestamp()
  };

  try {
    const docRef = await addDoc(collection(db, "orders"), orderData);
    for (const item of bag) {
      if (!item.isStarter && item.id) {
        updateDoc(doc(db, "products", item.id), { sold: increment(item.qty) }).catch(() => {});
      }
    }
    bag = [];
    saveAndRenderBag();
    e.target.reset();
    status.textContent = "Order placed successfully!";
    receiptBox.classList.remove("hidden");
    receiptBox.innerHTML = `
      <strong>Tracking ID:</strong> ${trackingCode}<br/>
      <strong>Reference:</strong> ${docRef.id}<br/>
      Use this ID or your phone number in <em>Track Your Order</em> anytime.
    `;
  } catch (err) {
    console.error("Order error:", err);
    status.textContent = "Could not save order. You can also order instantly on WhatsApp below.";
  }
});

document.getElementById("wa-order-btn").addEventListener("click", async () => {
  if (!bag.length) return alert("Add items to your bag first.");
  const name = document.getElementById("cust-name").value.trim() || "Guest Customer";
  const phone = document.getElementById("cust-phone").value.trim() || "Not provided";
  const address = document.getElementById("cust-address").value.trim() || "Not provided yet";
  const payment = document.getElementById("payment-method").value;
  const total = bag.reduce((s, i) => s + i.price * i.qty, 0);
  const trackingCode = `WA-${Math.floor(100000 + Math.random() * 900000)}`;

  // Log WhatsApp order in Firestore so Admin sees it too
  try {
    await addDoc(collection(db, "orders"), {
      trackingCode,
      channel: "WhatsApp Order",
      customerName: name,
      customerPhone: phone,
      address,
      paymentMethod: payment,
      items: bag,
      totalAmount: total,
      status: "Pending",
      createdAt: serverTimestamp()
    });
  } catch (e) {
    console.warn("Could not pre-log WhatsApp order:", e);
  }

  const lines = bag.map(i => `• ${i.name} (${i.size}) x${i.qty} = ${STORE_CONFIG.currency}${i.price * i.qty}`).join("\n");
  const text = `New Order for ${STORE_CONFIG.brandName} [${trackingCode}]:\n\n${lines}\n\nTotal: ${STORE_CONFIG.currency}${total}\nPayment: ${payment}\nName: ${name}\nPhone: ${phone}\nAddress: ${address}`;
  window.open(`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank");
});

/* Order Tracking */
document.getElementById("track-order-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const qVal = document.getElementById("track-query").value.trim();
  const box = document.getElementById("track-result");
  box.classList.remove("hidden");
  box.innerHTML = `<p style="font-size:0.84rem;">Searching orders...</p>`;

  try {
    let matchedDoc = null;
    const byCode = await getDocs(query(collection(db, "orders"), where("trackingCode", "==", qVal.toUpperCase())));
    if (!byCode.empty) {
      matchedDoc = byCode.docs[0];
    } else {
      const byPhone = await getDocs(query(collection(db, "orders"), where("customerPhone", "==", qVal)));
      if (!byPhone.empty) {
        matchedDoc = byPhone.docs[byPhone.docs.length - 1];
      }
    }

    if (!matchedDoc) {
      box.innerHTML = `<p style="font-size:0.85rem; color:var(--danger);">No order found for "<strong>${escapeHtml(qVal)}</strong>". Double-check your Tracking ID or phone number.</p>`;
      return;
    }

    const o = matchedDoc.data();
    const stages = ["Pending", "Packed", "Out for Delivery", "Delivered"];
    const currentIdx = Math.max(0, stages.indexOf(o.status || "Pending"));
    const itemsSummary = (o.items || []).map(i => `${i.name} (${i.size}) x${i.qty}`).join(", ");

    box.innerHTML = `
      <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;">
        <div>
          <strong>Tracking ID: ${escapeHtml(o.trackingCode || matchedDoc.id)}</strong><br/>
          <small>Customer: ${escapeHtml(o.customerName)} • Total: ${STORE_CONFIG.currency}${Number(o.totalAmount || 0).toLocaleString()}</small>
        </div>
        <span class="discount-badge" style="position:static;">${escapeHtml(o.status || "Pending")}</span>
      </div>
      <p style="font-size:0.8rem; margin-top:8px; color:var(--text-muted);">Items: ${escapeHtml(itemsSummary)}</p>
      <div class="steps-bar">
        ${stages.map((st, i) => `<div class="step-pill ${i <= currentIdx ? "done" : ""}">${st}</div>`).join("")}
      </div>
    `;
  } catch (err) {
    console.error(err);
    box.innerHTML = `<p style="font-size:0.84rem; color:var(--danger);">Unable to fetch order status right now. Please check your connection.</p>`;
  }
});

/* Studio Inquiry */
document.getElementById("inquiry-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const status = document.getElementById("inq-status");
  try {
    await addDoc(collection(db, "messages"), {
      name: document.getElementById("inq-name").value.trim(),
      phone: document.getElementById("inq-phone").value.trim(),
      message: document.getElementById("inq-message").value.trim(),
      createdAt: serverTimestamp()
    });
    e.target.reset();
    status.textContent = "Message sent! Our studio team will reach out shortly.";
  } catch (err) {
    status.textContent = "Could not send message. Please tap WhatsApp above.";
  }
});

/* Category, Search, Sort, Left Drawer & Modals */
function setActiveCategoryTab(cat) {
  document.querySelectorAll(".filter-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.filter === cat);
  });
}

document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    activeCategory = btn.dataset.filter;
    setActiveCategoryTab(activeCategory);
    renderProducts();
  });
});

document.querySelectorAll("[data-jump-cat]").forEach(btn => {
  btn.addEventListener("click", () => {
    activeCategory = btn.dataset.jumpCat;
    setActiveCategoryTab(activeCategory);
    renderProducts();
    document.getElementById("collections").scrollIntoView({ behavior: "smooth" });
  });
});

document.querySelectorAll(".slide-cat-btn, .footer-cat-link").forEach(el => {
  el.addEventListener("click", (e) => {
    const cat = el.dataset.cat;
    if (!cat) return;
    activeCategory = cat;
    setActiveCategoryTab(cat);
    renderProducts();
    document.getElementById("collections").scrollIntoView({ behavior: "smooth" });
  });
});

const searchInput = document.getElementById("product-search");
const clearSearchBtn = document.getElementById("clear-search-btn");
searchInput.addEventListener("input", () => {
  searchTerm = searchInput.value;
  clearSearchBtn.classList.toggle("hidden", !searchTerm.trim());
  renderProducts();
});
clearSearchBtn.onclick = () => {
  searchInput.value = "";
  searchTerm = "";
  clearSearchBtn.classList.add("hidden");
  renderProducts();
};

document.getElementById("sort-select").addEventListener("change", (e) => {
  sortMode = e.target.value;
  renderProducts();
});

const leftDrawer = document.getElementById("left-drawer");
document.getElementById("open-left-menu").onclick = () => leftDrawer.classList.remove("hidden");
document.getElementById("close-left-menu").onclick = () => leftDrawer.classList.add("hidden");
leftDrawer.addEventListener("click", (e) => {
  if (e.target === leftDrawer) leftDrawer.classList.add("hidden");
});
document.querySelectorAll(".close-left-trigger").forEach(el => {
  el.addEventListener("click", () => leftDrawer.classList.add("hidden"));
});

const notifModal = document.getElementById("notif-modal");
const openNotifs = () => notifModal.classList.remove("hidden");
document.getElementById("open-notif-btn").onclick = openNotifs;
document.getElementById("nav-notif-btn").onclick = openNotifs;
document.getElementById("menu-open-notif").onclick = openNotifs;
document.getElementById("slide-notif-btn").onclick = openNotifs;
document.getElementById("footer-open-notif").onclick = openNotifs;
document.getElementById("close-notif-btn").onclick = () => notifModal.classList.add("hidden");
notifModal.addEventListener("click", (e) => {
  if (e.target === notifModal) notifModal.classList.add("hidden");
});

const productModal = document.getElementById("product-modal");
productModal.addEventListener("click", (e) => {
  if (e.target === productModal) productModal.classList.add("hidden");
});

const bagDrawer = document.getElementById("bag-drawer");
document.getElementById("open-bag-btn").onclick = () => bagDrawer.classList.remove("hidden");
document.getElementById("footer-open-bag").onclick = () => bagDrawer.classList.remove("hidden");
document.getElementById("close-bag-btn").onclick = () => bagDrawer.classList.add("hidden");
bagDrawer.addEventListener("click", (e) => {
  if (e.target === bagDrawer) bagDrawer.classList.add("hidden");
});

initBrandAndLinks();
initSlideshow();
initScrollAnimations();
saveAndRenderBag();
renderProducts();
renderNotifications();
listenCatalogRealtime();
listenNotificationsRealtime();
