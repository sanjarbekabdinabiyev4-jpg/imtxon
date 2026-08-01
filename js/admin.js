let savedUser = JSON.parse(localStorage.getItem("admin"));
let coatierContainer = document.querySelector("#coatier");
let productCountEl = document.querySelector("#productCount");
let searchInput = document.querySelector("#searchInput");

// Buttons & Modal Elements
let addProductBtn = document.querySelector("#addProductBtn");
let logoutBtn = document.querySelector("#logoutBtn");
let productModal = document.querySelector("#productModal");
let modalCloseBtn = document.querySelector("#modalCloseBtn");
let modalCancelBtn = document.querySelector("#modalCancelBtn");
let modalTitle = document.querySelector("#modalTitle");
let productForm = document.querySelector("#productForm");

// Form Inputs
let productIdInp = document.querySelector("#productIdInp");
let titleInp = document.querySelector("#titleInp");
let priceInp = document.querySelector("#priceInp");
let descInp = document.querySelector("#descInp");
let imageInp = document.querySelector("#imageInp");

// Toast elements
let toast = document.querySelector("#toast");
let toastMessage = document.querySelector("#toastMessage");

// Global state
let productsList = [];
let defaultProductImage = "https://cdn.dummyjson.com/product-images/1/thumbnail.jpg";

// 1. Auth Guard Check
if (!savedUser) {
    window.location.href = "../html/login.html";
} else {
    initAdminProducts();
}

// 2. Initialize App
function initAdminProducts() {
    let storedProducts = localStorage.getItem("admin_products");
    if (storedProducts) {
        productsList = JSON.parse(storedProducts);
        renderProducts(productsList);
    } else {
        fetch("https://dummyjson.com/products")
            .then(res => res.json())
            .then(data => {
                productsList = data.products.map(p => ({
                    id: p.id,
                    title: p.title,
                    price: p.price,
                    description: p.description,
                    thumbnail: p.thumbnail || defaultProductImage
                }));
                saveProductsToStorage();
                renderProducts(productsList);
            })
            .catch(err => {
                console.error("Mahsulotlarni yuklashda xatolik:", err);
                showToast("Mahsulotlarni yuklashda xatolik yuz berdi", "error");
            });
    }

    // Listeners
    logoutBtn.addEventListener("click", handleLogout);
    addProductBtn.addEventListener("click", () => openModal(false));
    modalCloseBtn.addEventListener("click", closeModal);
    modalCancelBtn.addEventListener("click", closeModal);
    productForm.addEventListener("submit", handleFormSubmit);
    searchInput.addEventListener("input", handleSearch);

    productModal.addEventListener("click", (e) => {
        if (e.target === productModal) closeModal();
    });
}

// 3. Storage helper
function saveProductsToStorage() {
    localStorage.setItem("admin_products", JSON.stringify(productsList));
}

// 4. Render Products Grid
function renderProducts(listToRender) {
    coatierContainer.innerHTML = "";
    productCountEl.textContent = listToRender.length;

    if (listToRender.length === 0) {
        coatierContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📦</div>
                <h3>Mahsulotlar topilmadi</h3>
                <p>Qidiruv shartiga mos mahsulot yo'q yoki ro'yxat bo'sh.</p>
            </div>
        `;
        return;
    }

    listToRender.forEach(p => {
        let card = document.createElement("div");
        card.className = "admin-product-card";

        let imgSrc = p.thumbnail && p.thumbnail.trim() !== "" ? p.thumbnail : defaultProductImage;

        card.innerHTML = `
            <div class="card-img-holder">
                <img src="${imgSrc}" alt="${escapeHtml(p.title)}" onerror="this.src='${defaultProductImage}'">
            </div>
            <div class="body">
                <h3>${escapeHtml(p.title)}</h3>
                <div class="price-badge">$${p.price}</div>
                <p>${escapeHtml(p.description)}</p>
            </div>
            <div class="card-actions">
                <button class="btn btn-sm btn-edit" onclick="handleEditProduct(${p.id})">
                    <i class="bi bi-pencil-square"></i> Tahrirlash
                </button>
                <button class="btn btn-sm btn-delete" onclick="handleDeleteProduct(${p.id})">
                    <i class="bi bi-trash-fill"></i> O'chirish
                </button>
            </div>
        `;
        coatierContainer.appendChild(card);
    });
}

// 5. Search Filter
function handleSearch(e) {
    let term = e.target.value.toLowerCase().trim();
    let filtered = productsList.filter(p =>
        p.title.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term)
    );
    renderProducts(filtered);
}

// 6. Modal Handlers
function openModal(isEdit = false, productData = null) {
    productForm.reset();
    if (isEdit && productData) {
        modalTitle.textContent = "Mahsulotni tahrirlash";
        productIdInp.value = productData.id;
        titleInp.value = productData.title;
        priceInp.value = productData.price;
        descInp.value = productData.description;
        imageInp.value = productData.thumbnail || "";
    } else {
        modalTitle.textContent = "Yangi mahsulot qo'shish";
        productIdInp.value = "";
    }
    productModal.classList.add("active");
    titleInp.focus();
}

function closeModal() {
    productModal.classList.remove("active");
    productForm.reset();
    productIdInp.value = "";
}

// 7. Form Submission (Add / Edit Product)
function handleFormSubmit(e) {
    e.preventDefault();

    let id = productIdInp.value;
    let title = titleInp.value.trim();
    let price = parseFloat(priceInp.value);
    let description = descInp.value.trim();
    let thumbnail = imageInp.value.trim() || defaultProductImage;

    if (!title || isNaN(price) || !description) {
        showToast("Iltimos barcha maydonlarni to'g'ri to'ldiring!", "error");
        return;
    }

    if (id) {
        // Edit mode
        let index = productsList.findIndex(p => p.id == id);
        if (index !== -1) {
            productsList[index] = {
                ...productsList[index],
                title,
                price,
                description,
                thumbnail
            };
            showToast("Mahsulot muvaffaqiyatli tahrirlandi! ✨", "success");
        }
    } else {
        // Add mode
        let newProduct = {
            id: Date.now(),
            title,
            price,
            description,
            thumbnail
        };
        productsList.unshift(newProduct);
        showToast("Yangi mahsulot muvaffaqiyatli qo'shildi! 🎉", "success");
    }

    saveProductsToStorage();
    renderProducts(productsList);
    closeModal();

    if (searchInput.value) {
        searchInput.value = "";
        renderProducts(productsList);
    }
}

// 8. Global Edit Trigger
window.handleEditProduct = function(id) {
    let target = productsList.find(p => p.id == id);
    if (target) {
        openModal(true, target);
    }
};

// 9. Global Delete Trigger
window.handleDeleteProduct = function(id) {
    let target = productsList.find(p => p.id == id);
    if (!target) return;

    if (confirm(`Rostdan ham "${target.title}" mahsulotini o'chirmoqchimisiz?`)) {
        productsList = productsList.filter(p => p.id != id);
        saveProductsToStorage();
        renderProducts(productsList);
        showToast("Mahsulot muvaffaqiyatli o'chirildi! 🗑️", "success");
    }
};

// 10. Logout
function handleLogout() {
    if (confirm("Admin paneldan chiqmoqchimisiz?")) {
        localStorage.removeItem("admin");
        window.location.href = "../html/login.html";
    }
}

// 11. Toast Notifications
function showToast(message, type = "success") {
    toastMessage.textContent = message;
    toast.className = `toast show ${type}`;

    setTimeout(() => {
        toast.className = "toast";
    }, 3200);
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


