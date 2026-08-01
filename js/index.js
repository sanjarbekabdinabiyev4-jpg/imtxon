let $box = document.querySelector("#container");
let $search = document.querySelector(".searchInp");
let $sort = document.querySelector("#tanlov");
let lout = document.querySelector("#logout");

// Header badges & modal triggers
let favBtn = document.querySelector("#favBtn");
let favCountEl = document.querySelector("#favCount");
let cartBtn = document.querySelector("#cartBtn");
let cartCountEl = document.querySelector("#cartCount");

// Modals
let favModal = document.querySelector("#favModal");
let closeFavModal = document.querySelector("#closeFavModal");
let favListEl = document.querySelector("#favList");

let cartModal = document.querySelector("#cartModal");
let closeCartModal = document.querySelector("#closeCartModal");
let cartListEl = document.querySelector("#cartList");
let cartTotalPriceEl = document.querySelector("#cartTotalPrice");
let clearCartBtn = document.querySelector("#clearCartBtn");
let checkoutBtn = document.querySelector("#checkoutBtn");

// Checkout Modal Elements
let checkoutModal = document.querySelector("#checkoutModal");
let closeCheckoutModal = document.querySelector("#closeCheckoutModal");
let cancelCheckoutBtn = document.querySelector("#cancelCheckoutBtn");
let checkoutForm = document.querySelector("#checkoutForm");

let payName = document.querySelector("#payName");
let payPhone = document.querySelector("#payPhone");
let payAddress = document.querySelector("#payAddress");
let payCardNumber = document.querySelector("#payCardNumber");
let payCardExpiry = document.querySelector("#payCardExpiry");
let payCardCvc = document.querySelector("#payCardCvc");

let cardVisual = document.querySelector("#cardVisual");
let cardBrandBadge = document.querySelector("#cardBrandBadge");
let cardVisualNumber = document.querySelector("#cardVisualNumber");
let cardVisualHolder = document.querySelector("#cardVisualHolder");
let cardVisualExpiry = document.querySelector("#cardVisualExpiry");

let checkoutItemCount = document.querySelector("#checkoutItemCount");
let checkoutSummaryItems = document.querySelector("#checkoutSummaryItems");
let checkoutTotalAmount = document.querySelector("#checkoutTotalAmount");
let payBtnAmount = document.querySelector("#payBtnAmount");
let submitPaymentBtn = document.querySelector("#submitPaymentBtn");

// Success Receipt Modal Elements
let successModal = document.querySelector("#successModal");
let closeSuccessBtn = document.querySelector("#closeSuccessBtn");
let receiptOrderId = document.querySelector("#receiptOrderId");
let receiptName = document.querySelector("#receiptName");
let receiptAddress = document.querySelector("#receiptAddress");
let receiptCardType = document.querySelector("#receiptCardType");
let receiptAmount = document.querySelector("#receiptAmount");

// Toast
let toast = document.querySelector("#toast");
let toastText = document.querySelector("#toastText");

// App State
let allProducts = [];
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// Auth Guard Check
let savedUser = JSON.parse(localStorage.getItem("user"));
if (savedUser) {
    initIndex();
} else {
    alert("Siz tizimga ro'yxatdan o'tishingiz yoki kirishingiz kerak!");
    setTimeout(() => {
        window.location.href = "../html/login.html";
    }, 1500);
}

function initIndex() {
    let storedProducts = localStorage.getItem("admin_products");
    if (storedProducts) {
        allProducts = JSON.parse(storedProducts);
        getdata(allProducts);
        updateBadges();
    } else {
        fetch("https://dummyjson.com/products")
            .then(res => res.json())
            .then(data => {
                allProducts = data.products.map(p => ({
                    id: p.id,
                    title: p.title,
                    price: p.price,
                    description: p.description,
                    thumbnail: p.thumbnail
                }));
                localStorage.setItem("admin_products", JSON.stringify(allProducts));
                getdata(allProducts);
                updateBadges();
            })
            .catch(err => {
                console.error("Mahsulotlarni yuklashda xatolik:", err);
            });
    }

    // Auto fill username in checkout form if logged in
    if (savedUser && savedUser.username) {
        let formattedName = savedUser.username.charAt(0).toUpperCase() + savedUser.username.slice(1);
        payName.value = formattedName;
        cardVisualHolder.textContent = formattedName.toUpperCase();
    }

    // Event listeners
    $search.addEventListener("keyup", searchandSort);
    $sort.addEventListener("change", searchandSort);
    
    lout.addEventListener("click", () => {
        localStorage.removeItem("user");
        window.location.href = "../html/login.html";
    });

    favBtn.addEventListener("click", openFavModal);
    closeFavModal.addEventListener("click", () => favModal.classList.remove("active"));

    cartBtn.addEventListener("click", openCartModal);
    closeCartModal.addEventListener("click", () => cartModal.classList.remove("active"));

    clearCartBtn.addEventListener("click", handleClearCart);
    checkoutBtn.addEventListener("click", openCheckoutModal);

    // Checkout modal actions & live inputs
    closeCheckoutModal.addEventListener("click", () => checkoutModal.classList.remove("active"));
    cancelCheckoutBtn.addEventListener("click", () => checkoutModal.classList.remove("active"));
    checkoutForm.addEventListener("submit", handlePaymentSubmit);

    // Live card inputs formatting & card visual update
    payCardNumber.addEventListener("input", updateCardNumberVisual);
    payCardExpiry.addEventListener("input", updateCardExpiryVisual);
    payName.addEventListener("input", updateCardHolderVisual);

    // Success Modal Close
    closeSuccessBtn.addEventListener("click", () => successModal.classList.remove("active"));

    // Close modals when clicking overlay
    favModal.addEventListener("click", (e) => {
        if (e.target === favModal) favModal.classList.remove("active");
    });
    cartModal.addEventListener("click", (e) => {
        if (e.target === cartModal) cartModal.classList.remove("active");
    });
    checkoutModal.addEventListener("click", (e) => {
        if (e.target === checkoutModal) checkoutModal.classList.remove("active");
    });
    successModal.addEventListener("click", (e) => {
        if (e.target === successModal) successModal.classList.remove("active");
    });
}

// Update Header Badges
function updateBadges() {
    favCountEl.textContent = favorites.length;
    let totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountEl.textContent = totalCartItems;
}

// Render Main Product Cards
function getdata(item) {
    $box.innerHTML = "";

    if (item.length === 0) {
        $box.innerHTML = `<div class="empty-products">
            <h2>Mahsulotlar topilmadi</h2>
        </div>`;
        return;
    }

    item.forEach(i => {
        let isFav = favorites.some(fav => fav.id === i.id);
        let inCart = cart.some(c => c.id === i.id);

        let $newDiv = document.createElement("div");
        $newDiv.className = "product-card";
        $newDiv.innerHTML = `
            <div class="card-image-wrap">
                <button class="fav-toggle-btn ${isFav ? 'active' : ''}" onclick="toggleFavorite(${i.id}, event)" title="${isFav ? 'Saralanganlardan o\'chirish' : 'Saralanganlarga qo\'shish'}">
                    <i class="bi ${isFav ? 'bi-heart-fill' : 'bi-heart'}"></i>
                </button>
                <a href="../html/single.html?product-id=${i.id}">
                    <img src="${i.thumbnail}" alt="${i.title}" loading="lazy">
                </a>
            </div>
            <div class="body">
                <a href="../html/single.html?product-id=${i.id}" class="product-title-link">
                    <h1>${i.title}</h1>
                </a>
                <strong>${i.price}</strong>
                <p>${i.description}</p>
                <div class="card-btn-wrap">
                    <button class="cart-add-btn ${inCart ? 'in-cart' : ''}" onclick="addToCart(${i.id})">
                        <i class="bi ${inCart ? 'bi-cart-check-fill' : 'bi-cart-plus'}"></i>
                        ${inCart ? 'Savatda bor' : 'Savatga qo\'shish'}
                    </button>
                </div>
            </div>
        `;

        $box.appendChild($newDiv);
    });
}

// Search and Sort Handler
function searchandSort() {
    let searchWords = $search.value.toLowerCase().trim();
    let sortValue = $sort.value;

    let filtered = allProducts.filter(product => {
        return product.title.toLowerCase().includes(searchWords) ||
               product.description.toLowerCase().includes(searchWords);
    });

    if (sortValue === "new") {
        filtered.sort((a, b) => b.price - a.price);
    } else if (sortValue === "old") {
        filtered.sort((a, b) => a.price - b.price);
    }

    getdata(filtered);
}

// --- WISHLIST / SARALANGANLAR LOGIC ---
window.toggleFavorite = function(id, event) {
    if (event) event.stopPropagation();

    let index = favorites.findIndex(f => f.id === id);
    let product = allProducts.find(p => p.id === id);

    if (index !== -1) {
        favorites.splice(index, 1);
        showToast("Saralanganlardan olib tashlandi!", "info");
    } else if (product) {
        favorites.push(product);
        showToast("Saralanganlarga qo'shildi! ❤️", "success");
    }

    localStorage.setItem("favorites", JSON.stringify(favorites));
    updateBadges();
    searchandSort();

    if (favModal.classList.contains("active")) {
        renderFavModal();
    }
};

function openFavModal() {
    renderFavModal();
    favModal.classList.add("active");
}

function renderFavModal() {
    favListEl.innerHTML = "";

    if (favorites.length === 0) {
        favListEl.innerHTML = `
            <div class="modal-empty-state">
                <i class="bi bi-heartbreak"></i>
                <p>Hali hech qanday mahsulot saralanmagan.</p>
            </div>
        `;
        return;
    }

    favorites.forEach(item => {
        let div = document.createElement("div");
        div.className = "modal-item-row";
        div.innerHTML = `
            <img src="${item.thumbnail}" alt="${item.title}">
            <div class="item-info">
                <h4>${item.title}</h4>
                <p>$${item.price}</p>
            </div>
            <div class="item-row-actions">
                <button class="btn-icon-custom add-fav-to-cart" onclick="addToCart(${item.id})" title="Savatga qo'shish">
                    <i class="bi bi-cart-plus"></i>
                </button>
                <button class="btn-icon-custom remove-fav-btn" onclick="toggleFavorite(${item.id})" title="O'chirish">
                    <i class="bi bi-trash"></i>
                </button>
            </div>
        `;
        favListEl.appendChild(div);
    });
}

// --- CART / SAVAT LOGIC ---
window.addToCart = function(id) {
    let product = allProducts.find(p => p.id === id);
    if (!product) return;

    let existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity += 1;
        showToast(`Savatdagi "${product.title}" soni oshirildi! (${existingItem.quantity} ta)`, "info");
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            thumbnail: product.thumbnail,
            quantity: 1
        });
        showToast(`"${product.title}" savatga qo'shildi! 🛒`, "success");
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    updateBadges();
    searchandSort();

    if (cartModal.classList.contains("active")) {
        renderCartModal();
    }
};

function openCartModal() {
    renderCartModal();
    cartModal.classList.add("active");
}

function renderCartModal() {
    cartListEl.innerHTML = "";

    if (cart.length === 0) {
        cartListEl.innerHTML = `
            <div class="modal-empty-state">
                <i class="bi bi-cart-x"></i>
                <p>Savatingiz bo'sh. Xarid qilishni boshlang!</p>
            </div>
        `;
        cartTotalPriceEl.textContent = "$0.00";
        return;
    }

    let totalPrice = 0;

    cart.forEach(item => {
        let itemTotal = item.price * item.quantity;
        totalPrice += itemTotal;

        let div = document.createElement("div");
        div.className = "modal-item-row";
        div.innerHTML = `
            <img src="${item.thumbnail}" alt="${item.title}">
            <div class="item-info">
                <h4>${item.title}</h4>
                <p>$${item.price} x ${item.quantity} = <strong>$${itemTotal.toFixed(2)}</strong></p>
            </div>
            <div class="quantity-controls">
                <button onclick="changeQuantity(${item.id}, -1)">-</button>
                <span>${item.quantity}</span>
                <button onclick="changeQuantity(${item.id}, 1)">+</button>
            </div>
            <button class="btn-icon-custom remove-fav-btn" onclick="removeFromCart(${item.id})" title="O'chirish">
                <i class="bi bi-trash"></i>
            </button>
        `;
        cartListEl.appendChild(div);
    });

    cartTotalPriceEl.textContent = `$${totalPrice.toFixed(2)}`;
}

window.changeQuantity = function(id, delta) {
    let item = cart.find(c => c.id === id);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
        cart = cart.filter(c => c.id !== id);
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    updateBadges();
    renderCartModal();
    searchandSort();
};

window.removeFromCart = function(id) {
    cart = cart.filter(c => c.id !== id);
    localStorage.setItem("cart", JSON.stringify(cart));
    updateBadges();
    renderCartModal();
    searchandSort();
    showToast("Mahsulot savatdan olib tashlandi", "info");
};

function handleClearCart() {
    if (cart.length === 0) return;
    if (confirm("Rostdan ham savatni tozalamoqchimisiz?")) {
        cart = [];
        localStorage.setItem("cart", JSON.stringify(cart));
        updateBadges();
        renderCartModal();
        searchandSort();
        showToast("Savat tozalandi", "info");
    }
}

// --- CHECKOUT & PAYMENT LOGIC ---
function openCheckoutModal() {
    if (cart.length === 0) {
        showToast("Savatingiz bo'sh! Rasmiylashtirish uchun mahsulot qo'shing.", "error");
        return;
    }

    // Hide Cart Modal
    cartModal.classList.remove("active");

    // Populate order summary
    let totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    let totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    checkoutItemCount.textContent = `${totalItems} ta mahsulot`;
    checkoutTotalAmount.textContent = `$${totalPrice.toFixed(2)}`;
    payBtnAmount.textContent = `$${totalPrice.toFixed(2)}`;

    checkoutSummaryItems.innerHTML = "";
    cart.forEach(item => {
        let row = document.createElement("div");
        row.className = "summary-mini-row";
        row.innerHTML = `
            <span>${item.title} (x${item.quantity})</span>
            <strong>$${(item.price * item.quantity).toFixed(2)}</strong>
        `;
        checkoutSummaryItems.appendChild(row);
    });

    // Reset visual card state or update with current inputs
    updateCardNumberVisual();
    updateCardExpiryVisual();
    updateCardHolderVisual();

    // Show Checkout Modal
    checkoutModal.classList.add("active");
}

// Live Card Number Format & Brand Detection
function updateCardNumberVisual() {
    let raw = payCardNumber.value.replace(/\D/g, ""); // digits only
    if (raw.length > 16) raw = raw.substring(0, 16);

    // Format with space every 4 digits
    let formatted = raw.match(/.{1,4}/g)?.join(" ") || "";
    payCardNumber.value = formatted;

    // Display on visual card
    if (raw.length === 0) {
        cardVisualNumber.textContent = "8600 •••• •••• ••••";
    } else {
        cardVisualNumber.textContent = formatted;
    }

    // Card Brand Detection
    if (raw.startsWith("8600") || raw.startsWith("5614")) {
        cardBrandBadge.textContent = "UZCARD";
        cardVisual.style.background = "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0369a1 100%)";
    } else if (raw.startsWith("9860")) {
        cardBrandBadge.textContent = "HUMO";
        cardVisual.style.background = "linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #047857 100%)";
    } else if (raw.startsWith("4")) {
        cardBrandBadge.textContent = "VISA";
        cardVisual.style.background = "linear-gradient(135deg, #172554 0%, #1e40af 50%, #d97706 100%)";
    } else if (raw.startsWith("51") || raw.startsWith("52") || raw.startsWith("53") || raw.startsWith("54") || raw.startsWith("55") || raw.startsWith("22") || raw.startsWith("27")) {
        cardBrandBadge.textContent = "MASTERCARD";
        cardVisual.style.background = "linear-gradient(135deg, #450a0a 0%, #7f1d1d 50%, #d97706 100%)";
    } else {
        cardBrandBadge.textContent = "UZCARD";
        cardVisual.style.background = "linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #1e1b4b 100%)";
    }
}

// Live Card Expiry Format (MM/YY)
function updateCardExpiryVisual() {
    let raw = payCardExpiry.value.replace(/\D/g, "");
    if (raw.length > 4) raw = raw.substring(0, 4);

    let formatted = raw;
    if (raw.length >= 2) {
        formatted = raw.substring(0, 2) + "/" + raw.substring(2);
    }
    payCardExpiry.value = formatted;

    cardVisualExpiry.textContent = formatted || "MM/YY";
}

// Live Card Holder Name Update
function updateCardHolderVisual() {
    let val = payName.value.trim();
    cardVisualHolder.textContent = val ? val.toUpperCase() : "ISM FAMILIYA";
}

// Handle Payment Submission
function handlePaymentSubmit(e) {
    e.preventDefault();

    let name = payName.value.trim();
    let phone = payPhone.value.trim();
    let address = payAddress.value.trim();
    let cardNum = payCardNumber.value.replace(/\s+/g, "");
    let expiry = payCardExpiry.value.trim();
    let cvc = payCardCvc.value.trim();

    if (!name || !phone || !address) {
        showToast("Iltimos, xaridor ma'lumotlarini to'ldiring!", "error");
        return;
    }

    if (cardNum.length < 16) {
        showToast("Karta raqami 16 xonali bo'lishi kerak!", "error");
        return;
    }

    if (!/^\d{2}\/\d{2}$/.test(expiry)) {
        showToast("Amal qilish muddatini MM/YY formatida kiriting!", "error");
        return;
    }

    if (cvc.length < 3) {
        showToast("CVC/CVV kodini kiriting!", "error");
        return;
    }

    let totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    let cardBrand = cardBrandBadge.textContent;

    // Show loading state
    submitPaymentBtn.disabled = true;
    cancelCheckoutBtn.disabled = true;
    submitPaymentBtn.innerHTML = `<i class="bi bi-arrow-repeat spin"></i> To'lov amalga oshirilmoqda...`;

    setTimeout(() => {
        // Generate random order ID
        let orderId = "#ORD-" + Math.floor(100000 + Math.random() * 900000);

        // Fill receipt
        receiptOrderId.textContent = orderId;
        receiptName.textContent = name;
        receiptAddress.textContent = address;
        receiptCardType.textContent = `Karta (${cardBrand})`;
        receiptAmount.textContent = `$${totalPrice.toFixed(2)}`;

        // Clear cart
        cart = [];
        localStorage.setItem("cart", JSON.stringify(cart));
        updateBadges();
        renderCartModal();
        searchandSort();

        // Close checkout modal, show success modal
        checkoutModal.classList.remove("active");
        successModal.classList.add("active");

        // Restore submit button state
        submitPaymentBtn.disabled = false;
        cancelCheckoutBtn.disabled = false;
        submitPaymentBtn.innerHTML = `<i class="bi bi-shield-check"></i> To'lovni tasdiqlash (${payBtnAmount.textContent})`;

        showToast("Buyurtma muvaffaqiyatli rasmiylashtirildi! 🚀", "success");
    }, 1500);
}

// Toast Notification
function showToast(msg, type = "success") {
    toastText.textContent = msg;
    toast.className = `toast show ${type}`;

    setTimeout(() => {
        toast.className = "toast";
    }, 2800);
}