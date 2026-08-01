let productId = location.search;
let id = new URLSearchParams(productId).get("product-id");

// Media & Product info elements
let img = document.querySelector(".single_img");
let nomi = document.querySelector(".single_title");
let narxi = document.querySelector(".single_price");
let rating = document.querySelector(".single_text");
let tarifi = document.querySelector(".single_desc");

// Action buttons
let backBtn = document.querySelector("#backBtn");
let singleCartBtn = document.querySelector("#singleCartBtn");
let singleBuyBtn = document.querySelector("#singleBuyBtn");
let singleFavBtn = document.querySelector("#singleFavBtn");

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

// Comments elements
let commentForm = document.querySelector("#commentForm");
let commentAuthorInp = document.querySelector("#commentAuthorInp");
let commentRatingInp = document.querySelector("#commentRatingInp");
let commentTextInp = document.querySelector("#commentTextInp");
let commentsListEl = document.querySelector("#commentsList");
let commentCountBadge = document.querySelector("#commentCountBadge");

// Toast elements
let singleToast = document.querySelector("#singleToast");
let singleToastMsg = document.querySelector("#singleToastMsg");

// State
let currentProduct = null;
let commentsArray = [];
let savedUser = JSON.parse(localStorage.getItem("user"));

// Auto-fill author name if user is logged in
if (savedUser && savedUser.username) {
    let formatted = savedUser.username.charAt(0).toUpperCase() + savedUser.username.slice(1);
    commentAuthorInp.value = formatted;
    if (payName) {
        payName.value = formatted;
        if (cardVisualHolder) cardVisualHolder.textContent = formatted.toUpperCase();
    }
}

// 1. Fetch Product (from localStorage admin_products first, or API)
if (id) {
    let localProducts = JSON.parse(localStorage.getItem("admin_products")) || [];
    let foundLocal = localProducts.find(p => p.id == id);

    if (foundLocal) {
        currentProduct = foundLocal;
        getsingle(foundLocal);
        initComments(foundLocal);
        updateActionButtonsState();
    } else {
        fetch(`https://dummyjson.com/products/${id}`)
            .then(res => res.json())
            .then(data => {
                currentProduct = data;
                getsingle(data);
                initComments(data);
                updateActionButtonsState();
            })
            .catch(err => {
                console.error("Mahsulotni yuklashda xatolik:", err);
            });
    }
} else {
    window.location.href = "../html/index.html";
}

// Render product details
function getsingle(item) {
    img.src = `${item.thumbnail}`;
    img.alt = `${item.title}`;
    nomi.innerHTML = `${item.title}`;
    narxi.innerHTML = `$${item.price}`;
    rating.innerHTML = `${item.rating || '4.5'}`;
    tarifi.innerHTML = `${item.description}`;
}

// 2. Navigation
backBtn.addEventListener("click", () => {
    window.location.href = "../html/index.html";
});

// 3. Cart & Wishlist Single Actions
function updateActionButtonsState() {
    if (!currentProduct) return;

    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

    let inCart = cart.some(c => c.id == id);
    let isFav = favorites.some(f => f.id == id);

    singleCartBtn.innerHTML = `<i class="bi ${inCart ? 'bi-cart-check-fill' : 'bi-cart-plus-fill'}"></i> ${inCart ? 'Savatda bor' : 'Savatga qo\'shish'}`;
    singleCartBtn.className = `single-action-btn cart-btn ${inCart ? 'active' : ''}`;

    singleFavBtn.innerHTML = `<i class="bi ${isFav ? 'bi-heart-fill' : 'bi-heart'}"></i> ${isFav ? 'Saralangan' : 'Saralash'}`;
    singleFavBtn.className = `single-action-btn fav-btn ${isFav ? 'active' : ''}`;
}

singleCartBtn.addEventListener("click", () => {
    if (!currentProduct) return;
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    let index = cart.findIndex(c => c.id == id);

    if (index !== -1) {
        cart[index].quantity += 1;
        showToast(`Savatdagi mahsulot soni oshirildi (${cart[index].quantity} ta)`);
    } else {
        cart.push({
            id: currentProduct.id,
            title: currentProduct.title,
            price: currentProduct.price,
            thumbnail: currentProduct.thumbnail,
            quantity: 1
        });
        showToast("Mahsulot savatga qo'shildi! 🛒");
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    updateActionButtonsState();
});

singleFavBtn.addEventListener("click", () => {
    if (!currentProduct) return;
    let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
    let index = favorites.findIndex(f => f.id == id);

    if (index !== -1) {
        favorites.splice(index, 1);
        showToast("Saralanganlardan olib tashlandi");
    } else {
        favorites.push(currentProduct);
        showToast("Saralanganlarga qo'shildi! ❤️");
    }

    localStorage.setItem("favorites", JSON.stringify(favorites));
    updateActionButtonsState();
});

// Single Buy / Checkout button handler
if (singleBuyBtn) {
    singleBuyBtn.addEventListener("click", () => {
        if (!currentProduct) return;

        // Populate single item checkout summary
        checkoutItemCount.textContent = "1 ta mahsulot";
        checkoutTotalAmount.textContent = `$${currentProduct.price}`;
        payBtnAmount.textContent = `$${currentProduct.price}`;

        checkoutSummaryItems.innerHTML = `
            <div class="summary-mini-row">
                <span>${currentProduct.title} (x1)</span>
                <strong>$${currentProduct.price}</strong>
            </div>
        `;

        updateCardNumberVisual();
        updateCardExpiryVisual();
        updateCardHolderVisual();

        checkoutModal.classList.add("active");
    });
}

// Checkout Modal Listeners
if (closeCheckoutModal) closeCheckoutModal.addEventListener("click", () => checkoutModal.classList.remove("active"));
if (cancelCheckoutBtn) cancelCheckoutBtn.addEventListener("click", () => checkoutModal.classList.remove("active"));
if (checkoutForm) checkoutForm.addEventListener("submit", handlePaymentSubmit);

if (payCardNumber) payCardNumber.addEventListener("input", updateCardNumberVisual);
if (payCardExpiry) payCardExpiry.addEventListener("input", updateCardExpiryVisual);
if (payName) payName.addEventListener("input", updateCardHolderVisual);

if (closeSuccessBtn) {
    closeSuccessBtn.addEventListener("click", () => {
        successModal.classList.remove("active");
        window.location.href = "../html/index.html";
    });
}

if (checkoutModal) {
    checkoutModal.addEventListener("click", (e) => {
        if (e.target === checkoutModal) checkoutModal.classList.remove("active");
    });
}
if (successModal) {
    successModal.addEventListener("click", (e) => {
        if (e.target === successModal) successModal.classList.remove("active");
    });
}

// Live Card Number Format & Brand Detection
function updateCardNumberVisual() {
    if (!payCardNumber) return;
    let raw = payCardNumber.value.replace(/\D/g, "");
    if (raw.length > 16) raw = raw.substring(0, 16);

    let formatted = raw.match(/.{1,4}/g)?.join(" ") || "";
    payCardNumber.value = formatted;

    if (raw.length === 0) {
        cardVisualNumber.textContent = "8600 •••• •••• ••••";
    } else {
        cardVisualNumber.textContent = formatted;
    }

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

function updateCardExpiryVisual() {
    if (!payCardExpiry) return;
    let raw = payCardExpiry.value.replace(/\D/g, "");
    if (raw.length > 4) raw = raw.substring(0, 4);

    let formatted = raw;
    if (raw.length >= 2) {
        formatted = raw.substring(0, 2) + "/" + raw.substring(2);
    }
    payCardExpiry.value = formatted;

    cardVisualExpiry.textContent = formatted || "MM/YY";
}

function updateCardHolderVisual() {
    if (!payName) return;
    let val = payName.value.trim();
    cardVisualHolder.textContent = val ? val.toUpperCase() : "ISM FAMILIYA";
}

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

    let totalPrice = currentProduct ? currentProduct.price : 0;
    let cardBrand = cardBrandBadge.textContent;

    submitPaymentBtn.disabled = true;
    cancelCheckoutBtn.disabled = true;
    submitPaymentBtn.innerHTML = `<i class="bi bi-arrow-repeat spin"></i> To'lov amalga oshirilmoqda...`;

    setTimeout(() => {
        let orderId = "#ORD-" + Math.floor(100000 + Math.random() * 900000);

        receiptOrderId.textContent = orderId;
        receiptName.textContent = name;
        receiptAddress.textContent = address;
        receiptCardType.textContent = `Karta (${cardBrand})`;
        receiptAmount.textContent = `$${totalPrice}`;

        checkoutModal.classList.remove("active");
        successModal.classList.add("active");

        submitPaymentBtn.disabled = false;
        cancelCheckoutBtn.disabled = false;
        submitPaymentBtn.innerHTML = `<i class="bi bi-shield-check"></i> To'lovni tasdiqlash ($${totalPrice})`;

        showToast("Buyurtma muvaffaqiyatli rasmiylashtirildi! 🚀", "success");
    }, 1500);
}

// 4. Comments Section Logic
function initComments(productData) {
    let localKey = `comments_${id}`;
    let storedComments = JSON.parse(localStorage.getItem(localKey));

    if (storedComments) {
        commentsArray = storedComments;
    } else {
        // Build initial comments from API reviews if available, or default reviews
        if (productData.reviews && productData.reviews.length > 0) {
            commentsArray = productData.reviews.map((r, idx) => ({
                id: 'api_' + idx,
                reviewerName: r.reviewerName || 'Mijoz',
                rating: r.rating || 5,
                comment: r.comment,
                date: r.date ? new Date(r.date).toLocaleDateString("uz-UZ") : "Yaqinda"
            }));
        } else {
            commentsArray = [
                {
                    id: 'default_1',
                    reviewerName: "Jasur Bek",
                    rating: 5,
                    comment: "Juda ajoyib mahsulot, sifati kutilganidan ham yaxshi chiqdi! Tavsiya qilaman.",
                    date: "Bugun"
                },
                {
                    id: 'default_2',
                    reviewerName: "Madina Aliyeva",
                    rating: 4,
                    comment: "Yaxshi mahsulot. Yetkazib berish ham tez bo'ldi.",
                    date: "Kechagilari"
                }
            ];
        }
        localStorage.setItem(localKey, JSON.stringify(commentsArray));
    }

    renderComments();
}

function renderComments() {
    commentsListEl.innerHTML = "";
    commentCountBadge.textContent = `${commentsArray.length} izoh`;

    if (commentsArray.length === 0) {
        commentsListEl.innerHTML = `
            <div class="empty-comments">
                <i class="bi bi-chat-square-dots"></i>
                <p>Hali hech kim izoh qoldirmagan. Birinchi bo'lib fikr bildiring!</p>
            </div>
        `;
        return;
    }

    commentsArray.forEach(c => {
        let stars = "⭐".repeat(c.rating || 5);
        let commentCard = document.createElement("div");
        commentCard.className = "comment-card";
        commentCard.innerHTML = `
            <div class="comment-header">
                <div class="comment-user">
                    <div class="user-avatar">${c.reviewerName.charAt(0).toUpperCase()}</div>
                    <div>
                        <span class="user-name">${escapeHtml(c.reviewerName)}</span>
                        <span class="comment-date">${c.date || 'Hozirgina'}</span>
                    </div>
                </div>
                <div class="comment-rating">${stars}</div>
            </div>
            <p class="comment-text">${escapeHtml(c.comment)}</p>
            <button class="delete-comment-btn" onclick="deleteComment('${c.id}')" title="Izohni o'chirish">
                <i class="bi bi-trash"></i> O'chirish
            </button>
        `;
        commentsListEl.appendChild(commentCard);
    });
}

// Add new comment
commentForm.addEventListener("submit", (e) => {
    e.preventDefault();

    let author = commentAuthorInp.value.trim();
    let ratingVal = parseInt(commentRatingInp.value, 10);
    let text = commentTextInp.value.trim();

    if (!author || !text) {
        showToast("Iltimos barcha maydonlarni to'ldiring!", "error");
        return;
    }

    let newComment = {
        id: Date.now().toString(),
        reviewerName: author,
        rating: ratingVal,
        comment: text,
        date: new Date().toLocaleDateString("uz-UZ") + " " + new Date().toLocaleTimeString("uz-UZ", { hour: '2-digit', minute: '2-digit' })
    };

    commentsArray.unshift(newComment);
    localStorage.setItem(`comments_${id}`, JSON.stringify(commentsArray));
    renderComments();

    commentTextInp.value = "";
    showToast("Izohingiz qo'shildi! 💬");
});

// Delete comment handler
window.deleteComment = function(commentId) {
    if (confirm("Ushbu izohni o'chirmoqchimisiz?")) {
        commentsArray = commentsArray.filter(c => c.id !== commentId);
        localStorage.setItem(`comments_${id}`, JSON.stringify(commentsArray));
        renderComments();
        showToast("Izoh o'chirildi");
    }
};

// Toast Notification
function showToast(msg, type = "success") {
    singleToastMsg.textContent = msg;
    singleToast.className = `single-toast show ${type}`;

    setTimeout(() => {
        singleToast.className = "single-toast";
    }, 2800);
}

// Utility HTML escaper
function escapeHtml(str) {
    if (!str) return "";
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}