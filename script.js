import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore, collection, getDocs, addDoc, serverTimestamp, query, orderBy
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const STORE_CONFIG = {
  brandName: "Ahabib",
  currency: "৳",
  whatsappNumber: "8801824218467", // নিজের WhatsApp নম্বর (880 দিয়ে শুরু)
  messengerUsername: "rizumohammadrussell.env", // নিজের Facebook Page username
  heroHeadline: "Timeless Elegance"
};

// Firebase Console -> Project Settings থেকে পাওয়া নিজের config বসাও
const firebaseConfig = {
  apiKey: "AIzaSyCn2QXgW6vMgcR4EBEhj7s6iavvnfCVINQ",
  authDomain: "ahabib-store.firebaseapp.com",
  projectId: "ahabib-store",
  storageBucket: "ahabib-store.firebasestorage.app",
  messagingSenderId: "579103995347",
  appId: "1:579103995347:web:d50855dc68ea3f54da2b26",
  measurementId: "G-7PXD945CTR"
};

let db = null;
try {
  if (firebaseConfig.apiKey !== "YOUR_API_KEY") {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
  }
} catch (e) {
  console.warn("Running in local preview mode until Firebase keys are added.");
}

const DEFAULT_PRODUCTS = [
  { id: "p1", name: "Emerald Zari Gown", category: "women", price: 6500, image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&q=80" },
  { id: "p2", name: "Royal Velvet Sherwani", category: "men", price: 8200, image: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&q=80" },
  { id: "p3", name: "Gold Embroidered Silk Set", category: "women", price: 5400, image: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&q=80" },
  { id: "p4", name: "Artisan Tailored Panjabi", category: "men", price: 3800, image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=600&q=80" }
];

let products = [...DEFAULT_PRODUCTS];
let bag = JSON.parse(localStorage.getItem("ahabib_bag") || "[]");

function initBrandUI() {
  document.getElementById("page-title").textContent = `${STORE_CONFIG.brandName} — Luxury Apparel`;
  document.getElementById("brand-name-header").textContent = STORE_CONFIG.brandName;
  document.getElementById("brand-name-footer").textContent = STORE_CONFIG.brandName;
  document.getElementById("hero-headline").textContent = STORE_CONFIG.heroHeadline;

  const waBase = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(`Hello ${STORE_CONFIG.brandName}, I would like to inquire about your collection.`)}`;
  const msgBase = `https://m.me/${STORE_CONFIG.messengerUsername}`;

  ["wa-direct-link", "footer-wa", "floating-wa"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.href = waBase;
  });
  ["msg-direct-link", "footer-msg"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.href = msgBase;
  });
}

async function loadProducts() {
  if (db) {
    try {
      const snap = await getDocs(query(collection(db, "products"), orderBy("createdAt", "desc")));
      if (!snap.empty) {
        products = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      }
    } catch (err) {
      console.error("Using starter catalog:", err);
    }
  }
  renderProducts("all");
}

function renderProducts(filter) {
  const grid = document.getElementById("product-grid");
  const filtered = filter === "all" ? products : products.filter(p => p.category === filter);

  grid.innerHTML = filtered.map(p => `
    <div class="product-card">
      <img src="${p.image}" alt="${p.name}" loading="lazy" />
      <div class="product-info">
        <div>
          <span class="product-cat">${p.category}</span>
          <h3 class="product-title">${p.name}</h3>
          <p class="product-price">${STORE_CONFIG.currency}${Number(p.price).toLocaleString()}</p>
        </div>
        <div>
          <select id="size-${p.id}" class="size-select">
            <option value="S">Size: S</option>
            <option value="M" selected>Size: M</option>
            <option value="L">Size: L</option>
            <option value="XL">Size: XL</option>
          </select>
          <button class="btn-gold full-width" onclick="window.addToBag('${p.id}')">Add to Bag</button>
        </div>
      </div>
    </div>
  `).join("");
}

window.addToBag = (id) => {
  const product = products.find(p => p.id === id);
  const size = document.getElementById(`size-${id}`).value;
  const existing = bag.find(item => item.id === id && item.size === size);

  if (existing) existing.qty += 1;
  else bag.push({ id: product.id, name: product.name, price: Number(product.price), size, qty: 1 });

  saveAndRenderBag();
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
  if (bag.length === 0) {
    container.innerHTML = `<p style="color:#666; padding:16px 0;">Your bag is currently empty.</p>`;
    return;
  }

  container.innerHTML = bag.map((item, idx) => `
    <div class="bag-item">
      <div>
        <strong>${item.name}</strong><br/>
        <small>Size: ${item.size} • ${STORE_CONFIG.currency}${item.price.toLocaleString()}</small>
      </div>
      <div class="qty-controls">
        <button class="qty-btn" onclick="window.updateQty(${idx}, -1)">-</button>
        <span>${item.qty}</span>
        <button class="qty-btn" onclick="window.updateQty(${idx}, 1)">+</button>
      </div>
    </div>
  `).join("");
}

document.getElementById("checkout-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const status = document.getElementById("order-status");
  if (bag.length === 0) return (status.textContent = "Please add at least one item first.");

  const orderData = {
    customerName: document.getElementById("cust-name").value.trim(),
    customerPhone: document.getElementById("cust-phone").value.trim(),
    address: document.getElementById("cust-address").value.trim(),
    paymentMethod: document.getElementById("payment-method").value,
    items: bag,
    totalAmount: bag.reduce((s, i) => s + i.price * i.qty, 0),
    status: "Pending",
    createdAt: serverTimestamp()
  };

  if (!db) {
    status.textContent = "Preview mode: Connect Firebase config to save live orders.";
    return;
  }

  try {
    await addDoc(collection(db, "orders"), orderData);
    bag = [];
    saveAndRenderBag();
    e.target.reset();
    status.textContent = "Order confirmed! Our team will call/WhatsApp you shortly.";
  } catch (err) {
    status.textContent = "Could not submit order. Please try WhatsApp order below.";
  }
});

document.getElementById("wa-order-btn").addEventListener("click", () => {
  if (bag.length === 0) return alert("Add items to your bag first.");
  const name = document.getElementById("cust-name").value.trim() || "Guest";
  const address = document.getElementById("cust-address").value.trim() || "Not provided yet";
  const total = bag.reduce((s, i) => s + i.price * i.qty, 0);

  const lines = bag.map(i => `• ${i.name} (Size ${i.size}) x${i.qty} = ${STORE_CONFIG.currency}${i.price * i.qty}`).join("\n");
  const text = `New Order for ${STORE_CONFIG.brandName}:\n\n${lines}\n\nTotal: ${STORE_CONFIG.currency}${total}\nName: ${name}\nAddress: ${address}`;
  window.open(`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank");
});

document.getElementById("inquiry-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const status = document.getElementById("inq-status");
  if (!db) return (status.textContent = "Connect Firebase to save inquiries, or tap WhatsApp.");

  await addDoc(collection(db, "messages"), {
    name: document.getElementById("inq-name").value.trim(),
    phone: document.getElementById("inq-phone").value.trim(),
    message: document.getElementById("inq-message").value.trim(),
    createdAt: serverTimestamp()
  });
  e.target.reset();
  status.textContent = "Message sent! We will reach out shortly.";
});

document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderProducts(btn.dataset.filter);
  });
});

document.getElementById("open-bag-btn").onclick = () => document.getElementById("bag-drawer").classList.remove("hidden");
document.getElementById("close-bag-btn").onclick = () => document.getElementById("bag-drawer").classList.add("hidden");

initBrandUI();
saveAndRenderBag();
loadProducts();
